import { useMemo } from "react";
import { useRideStore } from "../../stores/rideStore";

export const useDriverList = () => {
  const activeRide = useRideStore((state) => state.activeRide);
  const rawDrivers = activeRide?.nearbyDrivers ?? activeRide?.drivers ?? [];

  const sortedDrivers = useMemo(() => {
    if (rawDrivers.length === 0) {
      return [];
    }

    return [...rawDrivers].sort((a, b) => {
      const distanceA =
        a.distance ?? a.distanceMeters ?? a.distance_meters ?? Number.MAX_VALUE;
      const distanceB =
        b.distance ?? b.distanceMeters ?? b.distance_meters ?? Number.MAX_VALUE;

      return distanceA - distanceB;
    });
  }, [rawDrivers]);

  return {
    drivers: sortedDrivers,
    driverCount: sortedDrivers.length,
    hasDrivers: sortedDrivers.length > 0,
  };
};
