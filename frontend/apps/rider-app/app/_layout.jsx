import { Stack } from "expo-router";
import { QueryClientProvider } from "@tanstack/react-query";
import { useEffect } from "react";

// Import the configuration tools and your store
import { queryClient, setApiConfig } from "@repo/api";
import { useAuthStore } from "@repo/stores";
import { useSocketStore } from "@repo/socket";

// ⚡ THE BRIDGE: Wire Axios directly to Zustand outside of the React render cycle!
setApiConfig(
  // 1. The Token Getter: Use getState() to grab the token synchronously
  () => useAuthStore.getState().token,

  // 2. The Unauthorized Handler: Log the user out if the token expires
  () => {
    // If we get a 401, clear the token from storage
    useAuthStore.getState().logout();
  },
);

export default function RootLayout() {
  // 🚨 FIXED 1: Actually grab the token from the store so the useEffect can see it!
  const token = useAuthStore((state) => state.token);

  const connectSocket = useSocketStore((state) => state.connect);

  useEffect(() => {
    if (token) {
      // 🚨 FIXED 2: We removed the duplicate setApiConfig here because your
      // Bridge at the top of the file already handles API auth flawlessly.

      // Initialize the Socket connection so we can hear real-time events!
      connectSocket(token);
    }
  }, [token, connectSocket]);

  return (
    <QueryClientProvider client={queryClient}>
      <Stack screenOptions={{ headerShown: false }} />
    </QueryClientProvider>
  );
}
