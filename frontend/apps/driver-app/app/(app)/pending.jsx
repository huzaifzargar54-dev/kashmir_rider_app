import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useAuthStore } from "@repo/stores";

export default function PendingScreen() {
  // We MUST give them a way to log out, otherwise they are trapped forever!
  const logout = useAuthStore((state) => state.logout);

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.icon}>⏳</Text>
        <Text style={styles.title}>Account Under Review</Text>
        <Text style={styles.message}>
          Your driver profile has been received. Our Admin team is currently
          reviewing your vehicle and background documents.
        </Text>
        <Text style={styles.subtext}>
          Please check back later or contact Chinar Cabs support.
        </Text>
      </View>

      <TouchableOpacity onPress={logout} style={styles.logoutButton}>
        <Text style={styles.logoutText}>Sign Out</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#111827", // Dark theme
    justifyContent: "center",
    padding: 20,
  },
  card: {
    backgroundColor: "#1F2937",
    padding: 30,
    borderRadius: 16,
    alignItems: "center",
  },
  icon: {
    fontSize: 60,
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginBottom: 10,
    textAlign: "center",
  },
  message: {
    fontSize: 16,
    color: "#9CA3AF",
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 15,
  },
  subtext: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
  },
  logoutButton: {
    marginTop: 40,
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#EF4444",
    alignItems: "center",
  },
  logoutText: {
    color: "#EF4444",
    fontWeight: "600",
    fontSize: 16,
  },
});
