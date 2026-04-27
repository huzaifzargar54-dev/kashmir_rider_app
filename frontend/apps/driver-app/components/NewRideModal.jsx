import React, { memo, useEffect, useState, useCallback } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Modal } from "react-native";
import { useAudioPlayer } from "expo-audio";

const NewRideModal = memo(function NewRideModal({
  visible,
  rideData,
  onAccept,
  onDecline,
}) {
  const [timeLeft, setTimeLeft] = useState(15);
  const player = useAudioPlayer(require("./ringtone.mp3"));

  // 🚨 THE FIX: Wrap in useCallback to keep the function reference stable!
  const safeStopAudio = useCallback(() => {
    try {
      if (player) {
        player.pause();
      }
    } catch (error) {
      console.log(error);
      console.log("Audio already released by Expo, skipping pause.");
    }
  }, [player]); // It depends on the 'player' variable

  useEffect(() => {
    let timer;

    if (visible && rideData) {
      setTimeLeft(15);

      try {
        if (player) {
          player.loop = true;
          player.play();
        }
      } catch (error) {
        console.log("Could not play audio:", error);
      }

      timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            safeStopAudio(); // Safely stop audio on timeout
            onDecline();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timer) clearInterval(timer);
      safeStopAudio(); // Safely stop audio on unmount
    };
  }, [visible, rideData, player, onDecline, safeStopAudio]); // 🚨 FIXED: Added safeStopAudio here!

  const handleAccept = () => {
    safeStopAudio(); // Safely stop audio on Accept
    onAccept(rideData.id);
  };

  const handleDecline = () => {
    safeStopAudio(); // Safely stop audio on Decline
    onDecline();
  };

  if (!rideData) return null;

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.container}>
          <View style={styles.headerRow}>
            <Text style={styles.title}>New Ride Request</Text>
            <View style={styles.timerBadge}>
              <Text style={styles.timerText}>{timeLeft}s</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.label}>Pickup:</Text>
            <Text style={styles.value} numberOfLines={2}>
              {rideData.pickupLabel || "Pickup nearby"}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.label}>Drop-off:</Text>
            <Text style={styles.value}>{rideData.dropoffText}</Text>
          </View>

          <View style={styles.priceContainer}>
            <Text style={styles.price}>
              Est. Rs {rideData.estimatedFare || "50"}
            </Text>
            <Text style={styles.distanceText}>
              {rideData.distance
                ? `${rideData.distance} km away`
                : `${Math.round(rideData.distanceMeters || 0)} m away`}
            </Text>
          </View>

          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={styles.declineButton}
              onPress={handleDecline}
            >
              <Text style={styles.declineText}>Ignore</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.acceptButton}
              onPress={handleAccept}
            >
              <Text style={styles.acceptText}>ACCEPT RIDE</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
});

export default NewRideModal;

// ... keeping your exact same styles below ...
const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  container: {
    backgroundColor: "white",
    padding: 25,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  title: { fontSize: 22, fontWeight: "900" },
  timerBadge: {
    backgroundColor: "#FFEBEE",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#EF5350",
  },
  timerText: { color: "#D32F2F", fontWeight: "bold", fontSize: 16 },
  infoRow: { marginBottom: 15 },
  label: { color: "#888", fontSize: 12, textTransform: "uppercase" },
  value: { fontSize: 16, fontWeight: "600", color: "#333" },
  priceContainer: {
    backgroundColor: "#F0F9F0",
    padding: 15,
    borderRadius: 12,
    marginBottom: 25,
    alignItems: "center",
  },
  price: { fontSize: 24, fontWeight: "bold", color: "#2E7D32" },
  distanceText: {
    marginTop: 8,
    fontSize: 12,
    color: "#4B5563",
    fontWeight: "600",
  },
  buttonRow: { flexDirection: "row", gap: 15 },
  declineButton: {
    flex: 1,
    padding: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  acceptButton: {
    flex: 2,
    backgroundColor: "#E80071",
    padding: 18,
    borderRadius: 15,
    alignItems: "center",
  },
  acceptText: { color: "white", fontWeight: "bold", fontSize: 16 },
  declineText: { color: "#666", fontWeight: "600" },
});
