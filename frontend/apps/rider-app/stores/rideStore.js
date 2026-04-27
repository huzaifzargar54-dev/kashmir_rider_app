import { create } from "zustand";

const defaultState = {
  pickupLocation: null,
  pickupText: "Current Location",
  dropoffText: "",
  dropoffLocation: null, // 🚨 NEW: Holds { text, address, coords: { lng, lat } }
  preferredVehicleType: "E_RICKSHAW",
  activeRide: null,
  driverLocation: null,
};

export const useRideStore = create((set) => ({
  ...defaultState,

  setPickup: (loc) => set({ pickupLocation: loc }),
  setPickupText: (text) => set({ pickupText: text }), //
  setDropoffText: (text) => set({ dropoffText: text }),
  setVehicleType: (type) => set({ preferredVehicleType: type }),
  setDriverLocation: (coords) => set({ driverLocation: coords }),
  setDropoffLocation: (locationData) =>
    set({
      dropoffLocation: locationData,
      dropoffText: locationData?.text || "",
    }),

  setActiveRide: (rideData) => set({ activeRide: rideData }),
  mergeActiveRide: (ridePatch) =>
    set((state) => {
      const currentRide = state.activeRide ?? {};

      return {
        activeRide: {
          ...currentRide,
          ...ridePatch,
          driverDetails: ridePatch.driverDetails
            ? {
                ...(currentRide.driverDetails ?? {}),
                ...ridePatch.driverDetails,
              }
            : (currentRide.driverDetails ?? null),
          nearbyDrivers:
            ridePatch.nearbyDrivers ?? currentRide.nearbyDrivers ?? [],
          priceRange: ridePatch.priceRange
            ? {
                ...(currentRide.priceRange ?? {}),
                ...ridePatch.priceRange,
              }
            : (currentRide.priceRange ?? null),
          finalPriceRange:
            ridePatch.finalPriceRange ?? currentRide.finalPriceRange ?? null,
        },
      };
    }),
  updateRideStatus: (status, driverDetails, extras = {}) =>
    set((state) => ({
      activeRide: state.activeRide
        ? {
            ...state.activeRide,
            status,
            ...extras,
            driverDetails: driverDetails
              ? {
                  ...(state.activeRide.driverDetails ?? {}),
                  ...driverDetails,
                }
              : state.activeRide.driverDetails,
          }
        : null,
    })),

  clearActiveRide: () => set({ activeRide: null }),
  resetAll: () => set(defaultState),
}));
