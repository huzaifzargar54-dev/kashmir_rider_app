import { useEffect } from "react";
import { useSocketStore } from "@repo/socket";
import { useRideStore } from "../../stores/rideStore";

const normalizeAssignedDriver = (payload = {}) => ({
  driverName: payload.driverName ?? payload.name ?? "Kashmir Driver",
  phone: payload.phone ?? payload.phoneNumber ?? null,
  vehicleType: payload.vehicleType ?? "E_RICKSHAW",
  vehicleNumber: payload.vehicleNumber ?? "Allocating vehicle",
});

export const useRideRealtime = () => {
  const socket = useSocketStore((state) => state.socket);
  const mergeActiveRide = useRideStore((state) => state.mergeActiveRide);

  useEffect(() => {
    if (!socket) {
      return;
    }

    const handleRideAccepted = (payload) => {
      mergeActiveRide({
        id: payload?.rideId ?? null,
        status: payload?.status ?? "ACCEPTED",
        driverDetails: normalizeAssignedDriver(payload),
        otp: payload?.otp ?? payload?.pin ?? "1234",
        nearbyDrivers: [],
        message: null,
      });
    };

    const handleRideUpdated = (payload) => {
      // 1. Handle Location Pings
      if (payload?.driverLocation) {
        useRideStore.getState().setDriverLocation(payload.driverLocation);
      }

      // 2. Handle Status Changes (like "COMPLETED")
      if (payload?.status) {
        mergeActiveRide({
          id: payload?.rideId ?? null,
          status: payload?.status,
          message: payload?.message ?? null,
          finalPriceRange: payload?.finalPriceRange ?? null,
        });
      }
    };

    const handleRideExpired = (payload) => {
      mergeActiveRide({
        id: payload?.rideId ?? null,
        status: "EXPIRED",
        nearbyDrivers: [],
        message:
          payload?.message ||
          "No drivers accepted your ride. Please try again.",
      });
    };

    const handleRideCancelled = (payload) => {
      mergeActiveRide({
        id: payload?.rideId ?? null,
        status: "EXPIRED", // Push them to the "Book Again" state
        nearbyDrivers: [],
        message: "The driver had to cancel. Please request a new ride.",
      });
    };

    // 🚨 THE FIX: Binding BOTH the uppercase and lowercase event names.
    // This makes your frontend bulletproof regardless of what the backend sends!

    // Accept Events
    socket.on("RIDE_ACCEPTED", handleRideAccepted);
    socket.on("ride:driver-accepted", handleRideAccepted);

    // Update Events
    socket.on("RIDE_UPDATED", handleRideUpdated);
    socket.on("ride:updated", handleRideUpdated);

    // Expiry Events
    socket.on("RIDE_EXPIRED", handleRideExpired);
    socket.on("ride:expired", handleRideExpired);

    // Cancel Events
    socket.on("ride:cancelled", handleRideCancelled);

    return () => {
      socket.off("RIDE_ACCEPTED", handleRideAccepted);
      socket.off("ride:driver-accepted", handleRideAccepted);

      socket.off("RIDE_UPDATED", handleRideUpdated);
      socket.off("ride:updated", handleRideUpdated);

      socket.off("RIDE_EXPIRED", handleRideExpired);
      socket.off("ride:expired", handleRideExpired);

      socket.off("ride:cancelled", handleRideCancelled);
    };
  }, [mergeActiveRide, socket]);
};
