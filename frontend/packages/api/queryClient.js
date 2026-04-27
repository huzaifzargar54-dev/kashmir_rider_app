import { QueryClient, focusManager } from "@tanstack/react-query";
import { AppState } from "react-native";

// Keep queries in sync with app foreground/background state.
focusManager.setEventListener((handleFocus) => {
  const subscription = AppState.addEventListener("change", (state) => {
    handleFocus(state === "active");
  });

  return () => {
    subscription.remove();
  };
});

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30 * 1000,
      retry: 2,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
    },
    mutations: {
      onError: (error) => {
        console.error("Global Mutation Error:", error.message);
      },
    },
  },
});
