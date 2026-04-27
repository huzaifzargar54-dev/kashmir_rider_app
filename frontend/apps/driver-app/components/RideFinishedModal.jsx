import React, { memo } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Modal } from "react-native";

const RideFinishedModal = memo(function RideFinishedModal({
  visible,
  earnings,
  onDismiss,
}) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.check}>Done</Text>
          <Text style={styles.title}>Ride Completed!</Text>

          <View style={styles.earningsBox}>
            <Text style={styles.label}>You Earned</Text>
            <Text style={styles.amount}>Rs {earnings}</Text>
          </View>

          <TouchableOpacity style={styles.button} onPress={onDismiss}>
            <Text style={styles.buttonText}>BACK TO DASHBOARD</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
});

export default RideFinishedModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    backgroundColor: "white",
    width: "80%",
    borderRadius: 20,
    padding: 30,
    alignItems: "center",
  },
  check: { fontSize: 24, fontWeight: "700", marginBottom: 10 },
  title: { fontSize: 22, fontWeight: "bold", color: "#333", marginBottom: 20 },
  earningsBox: { alignItems: "center", marginBottom: 30 },
  label: { color: "#888", fontSize: 14, marginBottom: 5 },
  amount: { fontSize: 36, fontWeight: "900", color: "#2E7D32" },
  button: {
    backgroundColor: "#1A1A1A",
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 12,
  },
  buttonText: { color: "white", fontWeight: "bold" },
});
