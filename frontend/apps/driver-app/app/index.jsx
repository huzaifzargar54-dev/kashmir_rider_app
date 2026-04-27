import { View, ActivityIndicator } from "react-native";
import { Redirect } from "expo-router";
import { useAuthStore } from "@repo/stores";

export default function Index() {
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);

  // 1. Wait for Zustand to load the token from AsyncStorage
  if (!hasHydrated) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#38BDF8" />
      </View>
    );
  }

  // 2. Declarative Routing (Safely handles the Root Layout mount)
  if (!token) {
    return <Redirect href="/(auth)/login" />;
  }
  if (user?.is_verified === false) {
    return <Redirect href="/(app)/pending" />;
  }

  return <Redirect href="/(app)/dashboard" />;
}
