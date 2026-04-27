import { create } from "zustand";
import * as Location from "expo-location";

const LOCATION_CACHE_TTL_MS = 30 * 1000;
const LAST_KNOWN_MAX_AGE_MS = 60 * 1000;
const LAST_KNOWN_REQUIRED_ACCURACY_METERS = 150;

export const useLocationStore = create((set, get) => ({
  currentLocation: null,
  isFetching: false,
  error: null,
  lastFetchedAt: 0,

  fetchUserLocation: async ({ forceFresh = false } = {}) => {
    const { currentLocation, isFetching, lastFetchedAt } = get();
    const now = Date.now();

    if (
      !forceFresh &&
      currentLocation &&
      now - lastFetchedAt < LOCATION_CACHE_TTL_MS
    ) {
      return currentLocation;
    }

    if (isFetching) {
      return currentLocation;
    }

    set({ isFetching: true, error: null });

    try {
      let { status } = await Location.getForegroundPermissionsAsync();

      if (status !== "granted") {
        ({ status } = await Location.requestForegroundPermissionsAsync());
      }

      if (status !== "granted") {
        set({ error: "Location permission denied.", isFetching: false });
        return null;
      }

      let location = null;

      if (!forceFresh) {
        location = await Location.getLastKnownPositionAsync({
          maxAge: LAST_KNOWN_MAX_AGE_MS,
          requiredAccuracy: LAST_KNOWN_REQUIRED_ACCURACY_METERS,
        });
      }

      if (!location) {
        location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
          mayShowUserSettingsDialog: true,
        });
      }

      const locData = {
        lat: location.coords.latitude,
        lng: location.coords.longitude,
      };

      set({
        currentLocation: locData,
        isFetching: false,
        error: null,
        lastFetchedAt: Date.now(),
      });
      return locData;
    } catch (err) {
      console.error("Location fetch failed:", err);
      set({ error: "Failed to get GPS signal.", isFetching: false });
      return null;
    }
  },

  setLocation: (loc) =>
    set({
      currentLocation: loc,
      lastFetchedAt: Date.now(),
    }),
}));
