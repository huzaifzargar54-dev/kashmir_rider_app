import React from "react";
import { StyleSheet, Text, TouchableOpacity } from "react-native";
import { callPhone } from "@repo/utils";

export default function CallButton({ phone }) {
  return (
    <TouchableOpacity
      style={[styles.button, !phone && styles.buttonDisabled]}
      onPress={() => callPhone(phone)}
      activeOpacity={0.8}
      disabled={!phone}
    >
      <Text style={styles.label}>{phone ? "Call" : "No phone"}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 64,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#F97393",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    shadowColor: "#F97393",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 6,
    elevation: 4,
  },
  buttonDisabled: {
    backgroundColor: "#4A2734",
    shadowOpacity: 0,
    elevation: 0,
  },
  label: {
    fontSize: 11,
    color: "#FFF",
    fontWeight: "700",
  },
});
