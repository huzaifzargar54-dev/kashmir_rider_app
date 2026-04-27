import { View, ActivityIndicator } from "react-native";
import { Redirect } from "expo-router";
import { useAuthStore } from "@repo/stores";

export default function AppIndex() {
  const token = useAuthStore((state) => state.token);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);

  // 1. Show loader while Zustand pulls data from local storage
  if (!hasHydrated) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#000",
        }}
      >
        <ActivityIndicator size="large" color="#ff3366" />
      </View>
    );
  }

  // 2. Declarative Navigation (No useEffect or router.replace needed!)
  if (!token) {
    // If not logged in, silently redirect to the auth group
    return <Redirect href="/(auth)/login" />;
  }

  // If logged in, seamlessly load the home screen
  return <Redirect href="/home" />;
}
