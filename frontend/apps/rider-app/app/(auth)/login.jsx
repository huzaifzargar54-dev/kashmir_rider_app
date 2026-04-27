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
import { useAuthFlow } from "../../features/auth/useAuthFlow";

export default function RiderLoginScreen() {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [localError, setLocalError] = useState("");
  const { login, isLoading, errorMessage } = useAuthFlow();

  const message = useMemo(
    () => localError || errorMessage,
    [errorMessage, localError],
  );

  const handleSubmit = async () => {
    try {
      setLocalError("");
      await login({ phoneNumber });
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
            <Text style={styles.eyebrow}>Kashmir Rider</Text>
            <Text style={styles.title}>Book rides without the extra friction</Text>
            <Text style={styles.subtitle}>
              Enter your phone number to restore or create your rider account.
              This recovered flow now matches the current backend contract.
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
              placeholderTextColor="#8B7280"
            />

            {message ? <Text style={styles.errorText}>{message}</Text> : null}

            <TouchableOpacity
              style={[styles.button, isLoading && styles.buttonDisabled]}
              onPress={handleSubmit}
              disabled={isLoading}
            >
              <Text style={styles.buttonText}>
                {isLoading ? "Signing in..." : "Continue as Rider"}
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
    backgroundColor: "#140B0F",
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
    color: "#F97393",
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
    color: "#FFF7F7",
    marginBottom: 10,
  },
  subtitle: {
    color: "#D8B4B8",
    fontSize: 15,
    lineHeight: 22,
  },
  formCard: {
    backgroundColor: "#22131A",
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: "#3A1F29",
  },
  label: {
    color: "#FBCFE8",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#120B0E",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#472733",
    color: "#FFF7F7",
    fontSize: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginBottom: 16,
  },
  errorText: {
    color: "#FDA4AF",
    marginBottom: 14,
    fontSize: 13,
  },
  button: {
    backgroundColor: "#F97393",
    borderRadius: 16,
    alignItems: "center",
    paddingVertical: 16,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: "#3B0714",
    fontSize: 16,
    fontWeight: "800",
  },
});
