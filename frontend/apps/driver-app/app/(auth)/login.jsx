import React, { useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useDriverAuthFlow } from "../../features/auth/useDriverAuthFlow";

export default function DriverLoginScreen() {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [localError, setLocalError] = useState("");
  const { login, isLoading, errorMessage } = useDriverAuthFlow();

  const message = useMemo(
    () => localError || errorMessage,
    [errorMessage, localError],
  );

  const handleSubmit = async () => {
    try {
      setLocalError("");
      await login({ phoneNumber, vehicleNumber });
    } catch (error) {
      setLocalError(error.message || "Unable to continue.");
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.hero}>
            <Text style={styles.eyebrow}>Kashmir Driver</Text>
            <Text style={styles.title}>Sign in to start driving</Text>
            <Text style={styles.subtitle}>
              Use your phone number and vehicle number to restore or create your
              driver account.
            </Text>
          </View>

          <View style={styles.formCard}>
            <Text style={styles.label}>Phone number</Text>
            <TextInput
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              placeholder="e.g. 9797123456"
              keyboardType="phone-pad"
              autoCapitalize="none"
              style={styles.input}
              placeholderTextColor="#64748B"
            />

            <Text style={styles.label}>Vehicle number</Text>
            <TextInput
              value={vehicleNumber}
              onChangeText={setVehicleNumber}
              placeholder="e.g. JK01AB1234"
              autoCapitalize="characters"
              style={styles.input}
              placeholderTextColor="#64748B"
            />

            {message ? <Text style={styles.errorText}>{message}</Text> : null}

            <TouchableOpacity
              style={[styles.button, isLoading && styles.buttonDisabled]}
              onPress={handleSubmit}
              disabled={isLoading}
            >
              <Text style={styles.buttonText}>
                {isLoading ? "Signing in..." : "Continue as Driver"}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#0F172A",
  },
  keyboard: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
  },
  hero: {
    marginBottom: 28,
  },
  eyebrow: {
    color: "#38BDF8",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 10,
    textTransform: "uppercase",
  },
  title: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: "800",
    color: "#FFFFFF",
    marginBottom: 10,
  },
  subtitle: {
    color: "#94A3B8",
    fontSize: 15,
    lineHeight: 22,
  },
  formCard: {
    backgroundColor: "#111827",
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: "#1F2937",
  },
  label: {
    color: "#CBD5E1",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#0B1220",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#1E293B",
    color: "#FFFFFF",
    fontSize: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginBottom: 16,
  },
  errorText: {
    color: "#FCA5A5",
    marginBottom: 14,
    fontSize: 13,
  },
  button: {
    backgroundColor: "#38BDF8",
    borderRadius: 16,
    alignItems: "center",
    paddingVertical: 16,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: "#082F49",
    fontSize: 16,
    fontWeight: "800",
  },
});
