import React from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

export default function StartupScreen({ title, message }) {
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.eyebrow}>Kashmir Rider</Text>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.message}>{message}</Text>
        <ActivityIndicator size="small" color="#F97393" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#140B0F",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  card: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: "#22131A",
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: "#3A1F29",
  },
  eyebrow: {
    color: "#F97393",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 10,
    textTransform: "uppercase",
  },
  title: {
    color: "#FFF7F7",
    fontSize: 26,
    fontWeight: "800",
    marginBottom: 10,
  },
  message: {
    color: "#D8B4B8",
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 18,
  },
});
