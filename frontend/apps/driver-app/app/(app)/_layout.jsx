import { useEffect } from "react";
import {
  Stack,
  useRouter,
  useSegments,
  useRootNavigationState,
} from "expo-router";

import { setApiConfig, useProfile } from "@repo/api";
import { useSocketStore } from "@repo/socket";
import { useAuthStore } from "@repo/stores";
import { useDeferredReady } from "@repo/utils";
import StartupScreen from "../../components/StartupScreen";
import { useDriverStore } from "../../stores/driverStore";

// ✅ KEEP THIS (correct place)
setApiConfig(
  () => useAuthStore.getState().token,
  () => useAuthStore.getState().logout(),
);

export default function AppLayout() {
  const router = useRouter();
  const segments = useSegments();
  const rootNavigationState = useRootNavigationState();

  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const logout = useAuthStore((state) => state.logout);

  const connectSocket = useSocketStore((state) => state.connect);
  const disconnectSocket = useSocketStore((state) => state.disconnect);

  const clearDriverSession = useDriverStore((state) => state.clearSession);

  const profileQuery = useProfile(Boolean(token && hasHydrated));
  const profile = profileQuery.data?.data ?? null;
  const resolvedRole = profile?.role ?? user?.role ?? null;

  const sessionIsValid = Boolean(token && resolvedRole === "DRIVER");
  const socketReady = useDeferredReady(sessionIsValid, 350);

  //   const inAuthGroup = segments[0] === "(auth)";

  const isBooting =
    !hasHydrated ||
    (Boolean(token) &&
      (profileQuery.isLoading || profileQuery.isError || !resolvedRole));

  // 🔴 logout on profile error
  useEffect(() => {
    if (!hasHydrated || !token || !profileQuery.isError) return;
    logout();
  }, [hasHydrated, logout, profileQuery.isError, token]);

  // 🔴 wrong role
  useEffect(() => {
    if (!hasHydrated || !token || !resolvedRole || resolvedRole === "DRIVER")
      return;
    logout();
  }, [hasHydrated, logout, resolvedRole, token]);

  // 🔴 socket control
  useEffect(() => {
    if (sessionIsValid && socketReady && token) {
      connectSocket(token);
      return;
    }

    disconnectSocket();
    clearDriverSession();
  }, [
    clearDriverSession,
    connectSocket,
    disconnectSocket,
    sessionIsValid,
    socketReady,
    token,
  ]);

  // 🔴 navigation (SAFE now)
  // 🔴 navigation (SAFE now)
  useEffect(() => {
    if (!rootNavigationState?.key) return;
    if (!hasHydrated || isBooting) return;

    if (!token) {
      // Push navigation to the next JS tick to prevent mount crashes
      setTimeout(() => {
        router.replace("/(auth)/login");
      }, 1);
      return;
    }

    if (resolvedRole !== "DRIVER") return;
  }, [
    hasHydrated,
    isBooting,
    resolvedRole,
    router,
    token,
    rootNavigationState?.key,
  ]);

  if (isBooting) {
    return (
      <StartupScreen
        title="Restoring your driver session"
        message="Checking your profile and reconnecting your account."
      />
    );
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
