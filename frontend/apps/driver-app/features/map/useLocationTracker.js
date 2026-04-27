import { useEffect, useState } from "react";
import * as Location from "expo-location";
import { useSocketStore } from "@repo/socket";
import { useDriverStore } from "../../stores/driverStore";

export const useLocationTracker = () => {
  // Pull state from Zustand
  const isOnline = useDriverStore((state) => state.isOnline);
  const socket = useSocketStore((state) => state.socket);

  const [location, setLocation] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    let locationSubscription = null;

    const startTracking = async () => {
      // 1. Ask for Foreground GPS Permission
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setErrorMsg("Permission to access location was denied");
        return;
      }

      // 2. Alert the backend that we are officially ONLINE
      if (socket) {
        socket.emit("driver:go-online");
      }

      // 3. Start the GPS Watcher
      // locationSubscription = await Location.watchPositionAsync(
      //   {
      //     accuracy: Location.Accuracy.High,
      //     timeInterval: 5000, // Read GPS every 5 seconds
      //     distanceInterval: 10, // OR if they move 10 meters
      //   },
      //   (newLocation) => {
      //     const { latitude, longitude } = newLocation.coords;
      //     setLocation({ latitude, longitude });

      //     // 🚀 THE HEARTBEAT: Matches your socket.handler.js!
      //     if (socket && isOnline) {
      //       socket.emit("driver:update-location", {
      //         lat: latitude,
      //         lng: longitude,
      //       });
      //     }
      //   },
      // );
      // 3. Start the GPS Watcher
      locationSubscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 5000,
          distanceInterval: 10,
        },
        (newLocation) => {
          // 🚨 TEMPORARY HACK: Override the emulator's fake GPS with Kashmir coordinates
          const latitude = 34.131887; // Hardcoded Kashmir Lat
          const longitude = 74.821545; // Hardcoded Kashmir Lng

          // 🛑 When testing on a REAL phone, delete the two lines above and uncomment this:
          // const { latitude, longitude } = newLocation.coords;

          setLocation({ latitude, longitude });

          if (socket && isOnline) {
            socket.emit("driver:update-location", {
              lat: latitude,
              lng: longitude,
            });
          }
        },
      );
    };

    // 🚦 Traffic Cop: Watch the online toggle
    if (isOnline) {
      startTracking();
    } else {
      // If they toggle OFFLINE, tell the backend and kill the GPS to save battery
      if (socket) {
        socket.emit("driver:go-offline");
      }
      if (locationSubscription) {
        locationSubscription.remove();
      }
    }

    // Cleanup on unmount
    return () => {
      if (locationSubscription) {
        locationSubscription.remove();
      }
    };
  }, [isOnline, socket]);

  return { location, errorMsg };
};
