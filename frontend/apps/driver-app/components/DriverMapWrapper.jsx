import React, { memo, useEffect, useState } from "react";
import { View, StyleSheet } from "react-native";
import Mapbox from "@rnmapbox/maps";
import { ensureMapboxConfigured } from "@repo/utils/mapbox";

// 🚨 Quick Tip: In Expo, environment variables need EXPO_PUBLIC_ prefix to work on the frontend!
const MAPBOX_TOKEN =
  process.env.EXPO_PUBLIC_MAPBOX_TOKEN || process.env.MAPBOX_TOKEN;

const DriverMapWrapper = memo(function DriverMapWrapper({
  isOnline,
  location,
  activeRide,
}) {
  ensureMapboxConfigured();
  const [routeGeoJSON, setRouteGeoJSON] = useState(null);
  const followUserMode = isOnline ? "course" : "normal";

  useEffect(() => {
    const fetchRoute = async () => {
      if (
        !activeRide ||
        activeRide.status !== "ACCEPTED" ||
        !location ||
        !activeRide.pickupCoordinates
      ) {
        setRouteGeoJSON(null);
        return;
      }

      try {
        const { longitude: startLng, latitude: startLat } = location;

        // 🚨 FIXED: Changed destinationCoordinates to pickupCoordinates!
        const [endLng, endLat] = activeRide.pickupCoordinates;

        const url = `https://api.mapbox.com/directions/v5/mapbox/driving/${startLng},${startLat};${endLng},${endLat}?geometries=geojson&access_token=${MAPBOX_TOKEN}`;

        const response = await fetch(url);
        const data = await response.json();

        if (data.routes && data.routes.length > 0) {
          setRouteGeoJSON({
            type: "Feature",
            properties: {},
            geometry: data.routes[0].geometry,
          });
        }
      } catch (error) {
        console.error("Failed to fetch route:", error);
      }
    };

    fetchRoute();
  }, [activeRide, location]);

  return (
    <View style={styles.container}>
      <Mapbox.MapView
        style={styles.map}
        styleURL={isOnline ? Mapbox.StyleURL.Street : Mapbox.StyleURL.Dark}
        preferredFramesPerSecond={isOnline ? 30 : 20}
        logoEnabled={false}
        attributionEnabled={false}
        compassEnabled={false}
        scaleBarEnabled={false}
        pitchEnabled={false}
        rotateEnabled={false}
        regionDidChangeDebounceTime={750}
      >
        <Mapbox.Camera
          zoomLevel={15}
          centerCoordinate={
            location
              ? [location.longitude, location.latitude]
              : [74.7973, 34.0837] // Default to Srinagar
          }
          followUserLocation={isOnline}
          followUserMode={followUserMode}
          followZoomLevel={15}
          animationMode="flyTo"
          animationDuration={1000}
        />

        <Mapbox.UserLocation
          visible={true}
          animated={false}
          showsUserHeadingIndicator={isOnline}
          minDisplacement={10}
        />

        {routeGeoJSON && (
          <Mapbox.ShapeSource id="routeSource" shape={routeGeoJSON}>
            <Mapbox.LineLayer
              id="routeLine"
              style={{
                lineColor: "#38BDF8",
                lineWidth: 5,
                lineCap: "round",
                lineJoin: "round",
              }}
            />
          </Mapbox.ShapeSource>
        )}
      </Mapbox.MapView>
    </View>
  );
});

export default DriverMapWrapper;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
});
