import { create } from "zustand";
import * as Location from "expo-location";
import { useSocketStore } from "@repo/socket";
import { getDistanceMeters } from "@repo/utils";

const DRIVER_LOCATION_INTERVAL_MS = 6000;
const DRIVER_LOCATION_DISTANCE_METERS = 15;
const LAST_KNOWN_LOCATION_MAX_AGE_MS = 60 * 1000;

const emitDriverLocation = (socket, location) => {
  if (!socket?.connected || !location) {
    return;
  }

  socket.emit("driver:update-location", location);
};

export const useDriverStore = create((set, get) => ({
  isOnline: false,
  locationSubscription: null,
  lastEmittedLocation: null,
  lastLocationSentAt: 0,
  lastKnownLocation: null,

  goOnline: async () => {
    const socket = useSocketStore.getState().socket;
    const existingSubscription = get().locationSubscription;

    if (!socket?.connected) {
      console.warn("Cannot go online: Socket not connected");
      return false;
    }

    if (existingSubscription) {
      socket.emit("driver:go-online");
      set({ isOnline: true });
      emitDriverLocation(
        socket,
        get().lastKnownLocation ?? get().lastEmittedLocation,
      );
      return true;
    }

    let { status } = await Location.getForegroundPermissionsAsync();

    if (status !== "granted") {
      ({ status } = await Location.requestForegroundPermissionsAsync());
    }

    if (status !== "granted") {
      alert("Please allow location access in your settings to receive rides.");
      return false;
    }

    set({
      isOnline: true,
      lastEmittedLocation: null,
      lastLocationSentAt: 0,
      lastKnownLocation: null,
    });

    socket.emit("driver:go-online");

    const cachedLocation = await Location.getLastKnownPositionAsync({
      maxAge: LAST_KNOWN_LOCATION_MAX_AGE_MS,
      requiredAccuracy: 150,
    });

    if (cachedLocation) {
      const initialLocation = {
        lat: cachedLocation.coords.latitude,
        lng: cachedLocation.coords.longitude,
      };

      emitDriverLocation(socket, initialLocation);
      set({
        lastEmittedLocation: initialLocation,
        lastKnownLocation: initialLocation,
        lastLocationSentAt: Date.now(),
      });
    }

    const subscription = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.Balanced,
        mayShowUserSettingsDialog: true,
        timeInterval: DRIVER_LOCATION_INTERVAL_MS,
        distanceInterval: DRIVER_LOCATION_DISTANCE_METERS,
      },
      (location) => {
        const activeSocket = useSocketStore.getState().socket;

        if (!get().isOnline || !activeSocket?.connected) {
          return;
        }

        const nextLocation = {
          lat: location.coords.latitude,
          lng: location.coords.longitude,
        };
        const { lastEmittedLocation, lastLocationSentAt } = get();
        const now = Date.now();
        const movedEnough =
          !lastEmittedLocation ||
          getDistanceMeters(lastEmittedLocation, nextLocation) >=
            DRIVER_LOCATION_DISTANCE_METERS;
        const waitedEnough =
          now - lastLocationSentAt >= DRIVER_LOCATION_INTERVAL_MS;

        if (!movedEnough && !waitedEnough) {
          return;
        }

        emitDriverLocation(activeSocket, nextLocation);
        set({
          lastEmittedLocation: nextLocation,
          lastKnownLocation: nextLocation,
          lastLocationSentAt: now,
        });
      },
    );

    set({ locationSubscription: subscription });
    return true;
  },

  goOffline: () => {
    const sub = get().locationSubscription;
    sub?.remove();

    const socket = useSocketStore.getState().socket;
    if (socket?.connected) {
      socket.emit("driver:go-offline");
    }

    set({
      isOnline: false,
      locationSubscription: null,
      lastEmittedLocation: null,
      lastLocationSentAt: 0,
      lastKnownLocation: null,
    });
  },

  clearSession: () => {
    const sub = get().locationSubscription;
    sub?.remove();

    set({
      isOnline: false,
      locationSubscription: null,
      lastEmittedLocation: null,
      lastLocationSentAt: 0,
      lastKnownLocation: null,
    });
  },
}));
