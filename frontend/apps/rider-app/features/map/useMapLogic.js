import { useEffect } from "react";
import { useLocationStore } from "@repo/stores";
import { useRideStore } from "../../stores/rideStore";

export const useMapLogic = () => {
  const setPickup = useRideStore((state) => state.setPickup);
  const currentLocation = useLocationStore((state) => state.currentLocation);
  const fetchUserLocation = useLocationStore(
    (state) => state.fetchUserLocation,
  );
  const isFetching = useLocationStore((state) => state.isFetching);
  const error = useLocationStore((state) => state.error);

  useEffect(() => {
    const initializeLocation = async () => {
      const loc = await fetchUserLocation();

      if (loc) {
        setPickup(loc);
      }
    };

    initializeLocation();
  }, [fetchUserLocation, setPickup]);

  const selectPickup = (coords) => {
    setPickup(coords);
  };

  return {
    currentLocation,
    selectPickup,
    isFetchingLocation: isFetching,
    locationError: error,
  };
};
