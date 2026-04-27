import { useCallback, useEffect, useState } from "react";
import { useSocketStore } from "@repo/socket";
import { useDriverStore } from "../../stores/driverStore";
import { acceptRide, startRide, completeRide } from "@repo/api";

const formatFareEstimate = (priceRange) => {
  if (!priceRange?.min && !priceRange?.max) return "50";
  const min = Math.round((priceRange.min ?? 0) / 100);
  const max = Math.round((priceRange.max ?? 0) / 100);
  if (!max || min === max) return `${min || max}`;
  return `${min}-${max}`;
};

const normalizeIncomingRide = (ride = {}) => ({
  id: ride.rideId ?? ride.id ?? null,
  status: ride.status ?? "SEARCHING",
  dropoffText:
    ride.dropoffText ?? ride.dropoff_text ?? "Destination unavailable",
  pickupLabel: ride.pickupText ?? "Current Location",
  estimatedFare:
    ride.estimatedFare ??
    formatFareEstimate(
      ride.priceRange ?? { min: ride.price_min, max: ride.price_max },
    ),
  distance: ride.distanceMeters
    ? (ride.distanceMeters / 1000).toFixed(1)
    : ride.distance_meters
      ? (ride.distance_meters / 1000).toFixed(1)
      : null,
  rawBackendData: ride,
});

const normalizeAcceptedRide = (response, fallbackRide) => {
  const ride = response?.data ?? response ?? {};
  return {
    id: ride.id ?? fallbackRide?.id ?? null,
    status: ride.status ?? "ACCEPTED",
    dropoffText:
      ride.dropoffText ?? ride.dropoff_text ?? fallbackRide?.dropoffText ?? "",
    estimatedFare:
      fallbackRide?.estimatedFare ??
      formatFareEstimate({
        min: ride.price_min,
        max: ride.price_max,
      }),
    riderName: fallbackRide?.riderName ?? "Customer",
    riderPhone: fallbackRide?.riderPhone ?? null,
    pickupCoordinates:
      ride.pickup_lng && ride.pickup_lat
        ? [ride.pickup_lng, ride.pickup_lat]
        : null,
  };
};

export const useDriverDashboard = () => {
  const isOnline = useDriverStore((s) => s.isOnline);
  const goOnline = useDriverStore((s) => s.goOnline);
  const goOffline = useDriverStore((s) => s.goOffline);
  const socket = useSocketStore((s) => s.socket);

  const [incomingRide, setIncomingRide] = useState(null);
  const [activeRide, setActiveRide] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);

  // 🚨 FIXED EFFECT BLOCK: Locked in cleanly! No more GPS spam resetting the listeners.
  useEffect(() => {
    if (!socket || !isOnline) return;

    const handleRideRequested = (data) => {
      console.log("🚨 BINGO! SOCKET RECEIVED NEW RIDE REQUEST:", data); // Terminal proof!
      setIncomingRide(normalizeIncomingRide(data));
    };

    const handleRideExpired = () => setIncomingRide(null);
    const handleRideCancelled = () => {
      setActiveRide(null);
      setIncomingRide(null);
      alert("Ride Cancelled: The rider has cancelled the trip.");
    };

    socket.on("NEW_RIDE_REQUEST", handleRideRequested);
    socket.on("RIDE_EXPIRED", handleRideExpired);
    socket.on("ride:cancelled", handleRideCancelled);

    return () => {
      socket.off("NEW_RIDE_REQUEST", handleRideRequested);
      socket.off("RIDE_EXPIRED", handleRideExpired);
      socket.off("ride:cancelled", handleRideCancelled);
    };
  }, [socket, isOnline]); // 🚨 Removed lastKnownLocation!

  const toggleOnlineStatus = useCallback(async () => {
    if (isOnline) {
      goOffline();
      setIncomingRide(null);
      return;
    }
    await goOnline();
  }, [goOffline, goOnline, isOnline]);

  const handleAcceptRide = useCallback(
    async (rideData) => {
      const rideId = typeof rideData === "string" ? rideData : rideData?.id;
      if (!rideId) return;

      try {
        const response = await acceptRide(rideId);
        socket?.emit("ride:offer-accepted", { rideId });
        setActiveRide(normalizeAcceptedRide(response, incomingRide));
        setIncomingRide(null);
      } catch (error) {
        console.log(error);
        alert("Oops! Another driver already accepted this ride.");
        setIncomingRide(null);
      }
    },
    [incomingRide, socket],
  );

  const handleStartRide = useCallback(async (rideId) => {
    try {
      const response = await startRide(rideId);
      const ride = response?.data ?? response ?? {};
      setActiveRide((currentRide) =>
        currentRide
          ? { ...currentRide, status: ride.status ?? "IN_PROGRESS" }
          : currentRide,
      );
    } catch (error) {
      console.log(error);
      alert("Invalid PIN. Please check with the rider.");
    }
  }, []);

  const handleCompleteRide = useCallback(async (rideId) => {
    try {
      await completeRide(rideId);
      setActiveRide(null);
      setShowSuccess(true);
    } catch (error) {
      console.log(error);
      alert("Network error. Could not complete ride.");
    }
  }, []);

  const dismissSuccess = useCallback(() => setShowSuccess(false), []);
  const declineRide = useCallback(() => setIncomingRide(null), []);

  return {
    isOnline,
    toggleOnlineStatus,
    incomingRide,
    activeRide,
    showSuccess,
    dismissSuccess,
    acceptRide: handleAcceptRide,
    startRide: handleStartRide,
    completeRide: handleCompleteRide,
    declineRide,
  };
};
