import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

export default function SubscriptionCard({ status, validUntil, onRenew }) {
  const isActive = status === "ACTIVE";

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Hyperlocal Pro Plan</Text>
        <View
          style={[
            styles.badge,
            isActive ? styles.badgeActive : styles.badgeExpired,
          ]}
        >
          <Text style={styles.badgeText}>{status}</Text>
        </View>
      </View>

      <View style={styles.detailsRow}>
        <Text style={styles.label}>Valid Until:</Text>
        <Text style={styles.date}>{validUntil}</Text>
      </View>

      <TouchableOpacity
        style={[styles.renewButton, !isActive && styles.renewButtonUrgent]}
        activeOpacity={0.8}
        onPress={onRenew}
      >
        <Text style={styles.renewButtonText}>
          {isActive ? "Extend Plan" : "Renew Now to Get Rides"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 4,
    borderWidth: 1,
    borderColor: "#EAEAEA",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#333",
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeActive: {
    backgroundColor: "#E8F5E9", // Light Green
  },
  badgeExpired: {
    backgroundColor: "#FFEBEE", // Light Red
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#2E7D32", // Dark Green text (Change to Red for expired via logic)
  },
  detailsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  label: {
    fontSize: 15,
    color: "#666",
  },
  date: {
    fontSize: 15,
    fontWeight: "600",
    color: "#333",
  },
  renewButton: {
    backgroundColor: "#1A1A1A", // Sleek dark button
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  renewButtonUrgent: {
    backgroundColor: "#E80071", // Vibrant alert color if expired
  },
  renewButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
  },
});
