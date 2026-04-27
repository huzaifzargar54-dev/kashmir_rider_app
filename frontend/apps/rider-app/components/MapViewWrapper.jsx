import React, { memo, useRef, useEffect } from "react"; // 🚨 ADDED useEffect here!
import { StyleSheet, Text, View } from "react-native";
import Mapbox from "@rnmapbox/maps";
import { ensureMapboxConfigured } from "@repo/utils/mapbox";

const DISTANCE_THRESHOLD = 0.0002;

const hasMeaningfulMovement = (previous, next) => {
  if (!previous) {
    return true;
  }

  return (
    Math.abs(previous.lat - next.lat) > DISTANCE_THRESHOLD ||
    Math.abs(previous.lng - next.lng) > DISTANCE_THRESHOLD
  );
};

const MapViewWrapper = memo(function MapViewWrapper({
  initialLocation,
  onLocationSelect,
  driverLocation,
  isDriverAssigned,
  cameraFocus,
}) {
  const lastSelectionRef = useRef(null);
  const cameraRef = useRef(null);

  ensureMapboxConfigured();

  // 🚨 Programmatically fly the camera when a search is made or driver moves
  useEffect(() => {
    if (!cameraRef.current) return;

    if (driverLocation) {
      cameraRef.current.flyTo([driverLocation.lng, driverLocation.lat], 1000);
    } else if (cameraFocus) {
      cameraRef.current.flyTo([cameraFocus.lng, cameraFocus.lat], 1000);
    }
  }, [driverLocation, cameraFocus]);

  if (!initialLocation) {
    return (
      <View style={[styles.container, styles.placeholder]}>
        <Text style={styles.placeholderText}>Loading your pickup map...</Text>
      </View>
    );
  }

  const handleMapPress = (feature) => {
    if (isDriverAssigned) return; // Don't allow moving if ride started

    const coords = feature?.geometry?.coordinates;
    if (coords && Array.isArray(coords) && coords.length >= 2) {
      const target = { lng: coords[0], lat: coords[1] };

      // Fly the camera smoothly to the tapped location
      cameraRef.current?.flyTo([target.lng, target.lat], 600);

      // Update the backend and text inputs instantly
      lastSelectionRef.current = target;
      onLocationSelect?.(target);
    }
  };

  const handleMapIdle = (event) => {
    if (isDriverAssigned) return;

    // 🚨 Cleaned up the duplicate logic here!
    if (event?.properties?.isUserInteraction) {
      const center = event?.geometry?.coordinates;
      if (!center || !Array.isArray(center) || center.length < 2) return;

      const nextLocation = { lng: center[0], lat: center[1] };

      if (!hasMeaningfulMovement(lastSelectionRef.current, nextLocation)) {
        return;
      }

      lastSelectionRef.current = nextLocation;
      onLocationSelect?.(nextLocation); // Tell home.jsx the map moved!
    }
  };

  return (
    <View style={styles.container}>
      <Mapbox.MapView
        style={styles.map}
        styleURL={Mapbox.StyleURL.Street}
        preferredFramesPerSecond={20}
        logoEnabled={false}
        attributionEnabled={false}
        compassEnabled={false}
        scaleBarEnabled={false}
        pitchEnabled={false}
        rotateEnabled={false}
        regionDidChangeDebounceTime={800}
        onMapIdle={handleMapIdle}
        onPress={handleMapPress}
      >
        <Mapbox.Camera
          ref={cameraRef}
          // 🚨 Use defaultSettings so the map isn't locked in a state loop!
          defaultSettings={{
            centerCoordinate: [initialLocation.lng, initialLocation.lat],
            zoomLevel: 15,
          }}
          animationMode="flyTo"
          animationDuration={1000}
        />

        <Mapbox.UserLocation
          visible={true}
          animated={false}
          showsUserHeadingIndicator={false}
          minDisplacement={10}
        />

        {/* 🚨 THE LIVE DRIVER ICON */}
        {isDriverAssigned && driverLocation && (
          <Mapbox.PointAnnotation
            id="driverMarker"
            coordinate={[driverLocation.lng, driverLocation.lat]}
          >
            <View style={styles.driverCarMarker}>
              <Text style={{ fontSize: 20 }}>🛺</Text>
            </View>
          </Mapbox.PointAnnotation>
        )}
      </Mapbox.MapView>

      {/* Hide the draggable pin if the ride is already locked in! */}
      {!isDriverAssigned && (
        <View style={styles.fixedPinContainer} pointerEvents="none">
          <View style={styles.pinHead}>
            <Text style={styles.pinLabel}>Set Location</Text>
          </View>
          <View style={styles.pinStem} />
          <View style={styles.pinBase} />
        </View>
      )}
    </View>
  );
});

export default MapViewWrapper;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  driverCarMarker: {
    backgroundColor: "white",
    borderRadius: 20,
    padding: 5,
    borderWidth: 2,
    borderColor: "#ff3366",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
  },
  placeholder: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#23151B",
  },
  placeholderText: {
    color: "#FBCFE8",
    fontSize: 15,
    fontWeight: "600",
  },
  fixedPinContainer: {
    position: "absolute",
    top: "50%",
    left: "50%",
    marginTop: -60,
    marginLeft: -38,
    alignItems: "center",
    justifyContent: "center",
    // 🚨 THE FIX: Force Android and iOS to render this ABOVE the Mapbox GL Surface!
    zIndex: 999,
    elevation: 999,
  },
  pinHead: {
    minWidth: 76,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "#F97393",
    alignItems: "center",
  },
  pinLabel: {
    color: "#3B0714",
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  pinStem: {
    width: 4,
    height: 18,
    backgroundColor: "#F97393",
  },
  pinBase: {
    width: 12,
    height: 12,
    backgroundColor: "#120B0E",
    borderRadius: 6,
    borderWidth: 3,
    borderColor: "#FFF7F7",
    marginTop: -1,
  },
});
