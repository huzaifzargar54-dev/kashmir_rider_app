import React, { memo } from "react";
import { TouchableOpacity, Text, StyleSheet, View } from "react-native";

const OnlineToggle = memo(function OnlineToggle({ isOnline, onToggle }) {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={onToggle}
        style={[
          styles.button,
          isOnline ? styles.buttonOffline : styles.buttonOnline,
        ]}
      >
        <View style={styles.content}>
          <View
            style={[
              styles.dot,
              isOnline ? styles.dotOffline : styles.dotOnline,
            ]}
          />

          <Text style={styles.buttonText}>
            {isOnline ? "GO OFFLINE" : "GO ONLINE"}
          </Text>
        </View>
      </TouchableOpacity>

      <Text style={styles.hintText}>
        {isOnline
          ? "You are visible to riders nearby."
          : "Go online to start receiving ride requests."}
      </Text>
    </View>
  );
});

export default OnlineToggle;

const styles = StyleSheet.create({
  container: {
    width: "100%",
    alignItems: "center",
  },
  button: {
    width: "100%",
    height: 65,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 8,
  },
  buttonOnline: {
    backgroundColor: "#2E7D32",
  },
  buttonOffline: {
    backgroundColor: "#1A1A1A",
    borderWidth: 1,
    borderColor: "#333",
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "900",
    letterSpacing: 1.5,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 12,
  },
  dotOnline: {
    backgroundColor: "#66BB6A",
  },
  dotOffline: {
    backgroundColor: "#FF5252",
  },
  hintText: {
    marginTop: 12,
    fontSize: 13,
    color: "#999",
    fontWeight: "500",
  },
});
