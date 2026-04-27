import React, { memo } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { callPhone } from "@repo/utils/device";

const ActiveRideSheet = memo(function ActiveRideSheet({
  activeRide,
  onStart,
  onComplete,
}) {
  // 🚨 FIXED: Removed the OTP state completely!

  if (!activeRide) return null;

  const isWaitingForRider = activeRide.status === "ACCEPTED";
  const isRideInProgress = activeRide.status === "IN_PROGRESS";

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={{ flex: 1, paddingRight: 15 }}>
          <Text style={styles.passengerName} numberOfLines={1}>
            Rider: {activeRide.riderName || "Customer"}
          </Text>
          <Text style={styles.destination} numberOfLines={2}>
            To: {activeRide.dropoffText}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.callButton}
          onPress={() => callPhone(activeRide.riderPhone)}
        >
          <Text style={styles.callIcon}>📞 Call</Text>
        </TouchableOpacity>
      </View>

      {isWaitingForRider && (
        <View style={styles.actionSection}>
          <Text style={styles.instructionText}>
            Wait for the rider to board the vehicle.
          </Text>

          {/* 🚨 FIXED: OTP Input removed. Button triggers instantly! */}
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => onStart(activeRide.id)}
          >
            <Text style={styles.buttonText}>START RIDE</Text>
          </TouchableOpacity>
        </View>
      )}

      {isRideInProgress && (
        <View style={styles.actionSection}>
          <Text style={styles.instructionText}>
            Drive safely to the destination.
          </Text>

          <TouchableOpacity
            style={[styles.primaryButton, styles.completeButton]}
            onPress={() => onComplete(activeRide.id)}
          >
            <Text style={styles.buttonText}>
              COLLECT ₹{activeRide.estimatedFare || "0"} & COMPLETE
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
});

export default ActiveRideSheet;

const styles = StyleSheet.create({
  container: {
    backgroundColor: "white",
    padding: 24,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  passengerName: {
    fontSize: 20,
    fontWeight: "900",
    color: "#333",
    marginBottom: 4,
  },
  destination: {
    color: "#666",
    fontSize: 14,
    fontWeight: "500",
  },
  callButton: {
    backgroundColor: "#F8F8F8",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 50,
    borderWidth: 1,
    borderColor: "#EAEAEA",
  },
  callIcon: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111827",
  },
  actionSection: {
    alignItems: "center",
  },
  instructionText: {
    fontSize: 14,
    color: "#888",
    marginBottom: 16,
    fontWeight: "600",
  },
  // 🚨 FIXED: Removed otpInput and disabledButton styles
  primaryButton: {
    backgroundColor: "#E80071",
    width: "100%",
    padding: 18,
    borderRadius: 16,
    alignItems: "center",
  },
  completeButton: {
    backgroundColor: "#2E7D32",
  },
  buttonText: {
    color: "white",
    fontWeight: "900",
    fontSize: 16,
    letterSpacing: 1,
  },
});
