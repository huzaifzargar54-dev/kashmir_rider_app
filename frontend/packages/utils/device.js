import { Linking, Alert } from "react-native";

export const callPhone = async (phoneNumber) => {
  if (!phoneNumber) {
    Alert.alert("Error", "Phone number is not available.");
    return;
  }

  // Sanitize the phone number (remove spaces, dashes)
  const cleanNumber = phoneNumber.replace(/[\s-]/g, "");
  const url = `tel:${cleanNumber}`;

  try {
    // 1. 🛡️ Check if the hardware actually supports making calls
    const supported = await Linking.canOpenURL(url);

    if (supported) {
      // 2. ⚡ Open the native iOS/Android dialer
      await Linking.openURL(url);
    } else {
      Alert.alert(
        "Device Not Supported",
        "This device does not support making phone calls (e.g., Simulator or iPad).",
      );
    }
  } catch (error) {
    console.error("Failed to open dialer:", error);
    Alert.alert("Error", "Could not connect to the phone dialer.");
  }
};
