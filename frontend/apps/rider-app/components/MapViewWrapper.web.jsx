import React from "react";
import { StyleSheet, Text, View } from "react-native";

export default function MapViewWrapper({ initialLocation }) {
  const coordinates = initialLocation
    ? `${initialLocation.lat.toFixed(5)}, ${initialLocation.lng.toFixed(5)}`
    : "Waiting for location";

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.eyebrow}>Web Preview</Text>
        <Text style={styles.title}>Pickup map is available on native</Text>
        <Text style={styles.message}>
          The recovered rider flow still renders on web, but the live Mapbox map
          is only enabled on Android and iOS.
        </Text>
        <Text style={styles.coordinates}>{coordinates}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#23151B",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  card: {
    width: "100%",
    maxWidth: 420,
    borderRadius: 28,
    padding: 24,
    backgroundColor: "#140B0F",
    borderWidth: 1,
    borderColor: "#3A1F29",
  },
  eyebrow: {
    color: "#F97393",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 10,
  },
  title: {
    color: "#FFF7F7",
    fontSize: 28,
    lineHeight: 32,
    fontWeight: "800",
    marginBottom: 10,
  },
  message: {
    color: "#D8B4B8",
    fontSize: 14,
    lineHeight: 20,
  },
  coordinates: {
    marginTop: 18,
    color: "#FBCFE8",
    fontSize: 13,
    fontWeight: "700",
  },
});
