import React, { memo } from "react";
import { View, Text, StyleSheet } from "react-native";

const StatusIndicator = memo(function StatusIndicator({ isOnline }) {
  return (
    <View
      style={[styles.pill, isOnline ? styles.pillOnline : styles.pillOffline]}
    >
      <View
        style={[styles.dot, isOnline ? styles.dotOnline : styles.dotOffline]}
      />

      <Text
        style={[
          styles.statusText,
          isOnline ? styles.textOnline : styles.textOffline,
        ]}
      >
        {isOnline ? "YOU ARE ONLINE" : "YOU ARE OFFLINE"}
      </Text>
    </View>
  );
});

export default StatusIndicator;

const styles = StyleSheet.create({
  pill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 25,
    backgroundColor: "#FFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 5,
  },
  pillOnline: {
    borderColor: "#C8E6C9",
    borderWidth: 1,
  },
  pillOffline: {
    borderColor: "#E0E0E0",
    borderWidth: 1,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 10,
  },
  dotOnline: {
    backgroundColor: "#4CAF50",
  },
  dotOffline: {
    backgroundColor: "#9E9E9E",
  },
  statusText: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  textOnline: {
    color: "#2E7D32",
  },
  textOffline: {
    color: "#616161",
  },
});
