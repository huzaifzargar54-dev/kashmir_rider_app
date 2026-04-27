import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";

const formatFinalFare = (priceRange) => {
  if (!priceRange?.min && !priceRange?.max) return "₹0";
  const min = Math.round((priceRange.min ?? 0) / 100);
  const max = Math.round((priceRange.max ?? 0) / 100);
  if (!max || min === max) return `₹${min || max}`;
  return `₹${min} - ₹${max}`;
};

export default function RideCompletedSheet({ activeRide, onDone }) {
  //   const [rating, setRating] = useState(0);

  // Try to use the final price sent by the backend, fallback to the initial estimate
  const fare = formatFinalFare(
    activeRide?.finalPriceRange || activeRide?.priceRange,
  );

  return (
    <View style={styles.sheet}>
      <View style={styles.header}>
        <Text style={styles.icon}>🏁</Text>
        <Text style={styles.title}>You have arrived!</Text>
        <Text style={styles.subtitle}>
          Hope you enjoyed your ride with Beetle Ride.
        </Text>
      </View>

      <View style={styles.fareBox}>
        <Text style={styles.fareLabel}>PLEASE PAY THE DRIVER</Text>
        <Text style={styles.fareAmount}>{fare}</Text>
        <Text style={styles.paymentMethod}>
          Pay via Cash or UPI directly to driver
        </Text>
      </View>

      {/* ⭐ Fake Rating UI for UX Polish */}
      {/* <View style={styles.ratingContainer}>
        <Text style={styles.ratingText}>Rate your driver</Text>
        <View style={styles.stars}>
          {[1, 2, 3, 4, 5].map((star) => (
            <TouchableOpacity key={star} onPress={() => setRating(star)}>
              <Text style={[styles.star, rating >= star && styles.starSelected]}>
                ★
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View> */}

      <TouchableOpacity style={styles.button} onPress={onDone}>
        <Text style={styles.buttonText}>DONE</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    backgroundColor: "#111",
    padding: 24,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#333",
  },
  header: { alignItems: "center", marginBottom: 20 },
  icon: { fontSize: 40, marginBottom: 10 },
  title: { color: "#FFF", fontSize: 24, fontWeight: "900", marginBottom: 4 },
  subtitle: { color: "#AAA", fontSize: 14, textAlign: "center" },

  fareBox: {
    backgroundColor: "#22131A",
    padding: 20,
    borderRadius: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#F97393",
    marginBottom: 20,
  },
  fareLabel: {
    color: "#F97393",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1,
    marginBottom: 5,
  },
  fareAmount: { color: "#FFF", fontSize: 36, fontWeight: "900" },
  paymentMethod: { color: "#D8B4B8", fontSize: 12, marginTop: 5 },

  ratingContainer: { alignItems: "center", marginBottom: 24 },
  ratingText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 10,
  },
  stars: { flexDirection: "row", gap: 10 },
  star: { fontSize: 32, color: "#333" },
  starSelected: { color: "#FFD700" }, // Gold

  button: {
    backgroundColor: "#F97393",
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
  },
  buttonText: {
    color: "#3B0714",
    fontSize: 16,
    fontWeight: "900",
    letterSpacing: 1,
  },
});
