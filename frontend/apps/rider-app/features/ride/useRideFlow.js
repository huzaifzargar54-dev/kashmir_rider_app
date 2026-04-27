import { api } from "@repo/api/axios";
import { useRideStore } from "../../stores/rideStore";
import { useCreateRide } from "@repo/api/hooks/useRideMutations";

const getErrorMessage = (error) => {
  // 🚨 FIXED: If there is no error, return null so the UI doesn't show a banner!
  if (!error) return null;

  console.error("🚨 BACKEND REJECTION:", error?.response?.data || error);

  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    "Unable to request a ride right now."
  );
};

const normalizeNearbyDriver = (driver = {}) => ({
  id: driver.driverId ?? driver.id ?? null,
  name: driver.name ?? "Nearby driver",
  phoneNumber: driver.phoneNumber ?? driver.phone ?? null,
  vehicleType: driver.vehicleType ?? "E_RICKSHAW",
  distance:
    driver.distance_meters ??
    driver.distanceMeters ??
    driver.distance_to_pickup ??
    driver.distance ??
    null,
});

const normalizeSearchingRide = (response) => {
  // 🚨 FIXED: Aggressively drill down into Axios wrappers to find the payload
  const payload = response?.data?.data || response?.data || response || {};
  const rideRequest = payload.rideRequest || payload;

  return {
    id: rideRequest.id || null,
    status: rideRequest.status || "SEARCHING",
    dropoffText: rideRequest.dropoff_text || rideRequest.dropoffText || "",
    priceRange: {
      min: rideRequest.price_min || rideRequest.priceMin || null,
      max: rideRequest.price_max || rideRequest.priceMax || null,
    },
    nearbyDrivers: (payload.nearbyDrivers || payload.drivers || []).map(
      normalizeNearbyDriver,
    ),
    driverDetails: null,
    message: null,
  };
};

export const useRideFlow = () => {
  const pickupLocation = useRideStore((state) => state.pickupLocation);
  const dropoffText = useRideStore((state) => state.dropoffText);
  const dropoffLocation = useRideStore((state) => state.dropoffLocation);
  const preferredVehicleType = useRideStore(
    (state) => state.preferredVehicleType,
  );
  const setActiveRide = useRideStore((state) => state.setActiveRide);
  const activeRide = useRideStore((state) => state.activeRide);
  const resetAll = useRideStore((state) => state.resetAll);

  const { mutate, isPending, isError, error } = useCreateRide({
    onSuccess: (response) => {
      // It was successful! Save it to Zustand.
      setActiveRide(normalizeSearchingRide(response));
    },
  });

  const requestRide = (seatsRequired = 1) => {
    if (!pickupLocation || !pickupLocation.lat) {
      alert("Please wait for your GPS location to load.");
      return;
    }

    if (!dropoffLocation || !dropoffLocation.coords) {
      alert("Please select a valid drop-off destination from the search list.");
      return;
    }

    mutate({
      pickupLat: pickupLocation.lat,
      pickupLng: pickupLocation.lng,
      dropoffLat: dropoffLocation.coords.lat,
      dropoffLng: dropoffLocation.coords.lng,
      dropoffText: dropoffLocation.address || dropoffText.trim(),
      seatsRequired,
      vehicleType: preferredVehicleType,
    });
  };

  const cancelRideRequest = async () => {
    if (!activeRide?.id) {
      resetAll();
      return;
    }

    try {
      await api.post(`/rides/${activeRide.id}/cancel`);
    } catch (err) {
      console.error("Failed to cancel on backend", err);
    } finally {
      resetAll();
    }
  };

  return {
    requestRide,
    isPending,
    cancelRideRequest,
    isError,
    errorMessage: getErrorMessage(error), // 👈 Now safely returns null by default!
  };
};
