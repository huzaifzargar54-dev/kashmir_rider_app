import { useState, useMemo, useEffect } from "react";
import { useRideStore } from "../../stores/rideStore";
import { calculateDistanceKm, getLiveFareEstimate } from "../../utils/pricing";

export const VEHICLE_OPTIONS = [
  {
    id: "E_RICKSHAW",
    name: "E-Rickshaw",
    seats: 4,
    shortLabel: "ER",
    capacityLabel: "Up to 4 seats",
    tagline: "Eco-friendly and affordable",
  },
  // {
  //   id: "E_AUTO",
  //   name: "E-Auto",
  //   seats: 3,
  //   shortLabel: "EA",
  //   capacityLabel: "Up to 3 seats",
  //   tagline: "Electric ride with quick pickup",
  // },
  // {
  //   id: "AUTO",
  //   name: "Auto",
  //   seats: 3,
  //   shortLabel: "AU",
  //   capacityLabel: "Up to 3 seats",
  //   tagline: "Classic auto for faster availability",
  // },
];

export const useVehicleSelection = () => {
  // Pull the raw string ID from Zustand (e.g., "E_RICKSHAW")
  const preferredVehicleId = useRideStore(
    (state) => state.preferredVehicleType,
  );
  const setVehicleType = useRideStore((state) => state.setVehicleType);

  // Pull locations for math
  const pickupLocation = useRideStore((state) => state.pickupLocation);
  const dropoffLocation = useRideStore((state) => state.dropoffLocation);

  // Local state for the dynamic UI
  const [seatsRequired, setSeatsRequired] = useState(1);
  const [distanceKm, setDistanceKm] = useState(0);

  // 🚨 Map the string ID back to your rich vehicle object for the UI
  const selectedVehicle = useMemo(() => {
    return (
      VEHICLE_OPTIONS.find((v) => v.id === preferredVehicleId) ||
      VEHICLE_OPTIONS[0]
    );
  }, [preferredVehicleId]);

  // Auto-calculate distance whenever the Rider changes their pickup or dropoff
  useEffect(() => {
    if (pickupLocation?.lat && dropoffLocation?.coords?.lat) {
      const dist = calculateDistanceKm(
        pickupLocation.lat,
        pickupLocation.lng,
        dropoffLocation.coords.lat,
        dropoffLocation.coords.lng,
      );
      setDistanceKm(dist);
    } else {
      setDistanceKm(0);
    }
  }, [pickupLocation, dropoffLocation]);

  // Live Fare Estimate for the Request Button
  const currentFareEstimate = useMemo(() => {
    if (distanceKm === 0) return null;
    return getLiveFareEstimate(distanceKm, selectedVehicle.id);
  }, [distanceKm, selectedVehicle.id]);

  // Seat Counter Handlers
  const incrementSeats = () => {
    if (seatsRequired < selectedVehicle.seats) {
      setSeatsRequired((prev) => prev + 1);
    }
  };

  const decrementSeats = () => {
    if (seatsRequired > 1) {
      setSeatsRequired((prev) => prev - 1);
    }
  };

  // Handle vehicle selection (Saves to global Zustand store)
  const handleSelectVehicle = (vehicle) => {
    setVehicleType(vehicle.id);

    // Safety check: If they switch to a vehicle with fewer max seats, cap their selection
    if (seatsRequired > vehicle.seats) {
      setSeatsRequired(vehicle.seats);
    }
  };

  return {
    vehicleList: VEHICLE_OPTIONS,
    selectedVehicle, // Sends the full object (with taglines) back to the UI
    selectVehicle: handleSelectVehicle,
    seatsRequired,
    incrementSeats,
    decrementSeats,
    currentFareEstimate,
    distanceKm,
  };
};
