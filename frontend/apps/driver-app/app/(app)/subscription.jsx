import React from "react";
import { View, StyleSheet, SafeAreaView, Text } from "react-native";
import SubscriptionCard from "../../components/SubscriptionCard";

export default function SubscriptionScreen() {
  // TODO: Replace with a feature hook later! e.g., const { subscription } = useSubscription();
  const mockData = {
    status: "ACTIVE",
    validUntil: "20 Feb, 2026",
  };

  const handleRenew = () => {
    // We will wire this up to Razorpay or your payment gateway later!
    alert("Opening Payment Gateway...");
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.headerTitle}>My Subscription</Text>

        <SubscriptionCard
          status={mockData.status}
          validUntil={mockData.validUntil}
          onRenew={handleRenew}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F9F9F9",
  },
  container: {
    flex: 1,
    padding: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1A1A1A",
    marginBottom: 24,
    marginTop: 10,
  },
});
