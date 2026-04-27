import { create } from "zustand";
import { io } from "socket.io-client";

const normalizeSocketUrl = (rawSocketUrl, rawApiUrl) => {
  const directSocketUrl = rawSocketUrl?.trim();

  if (directSocketUrl) {
    return directSocketUrl.replace(/\/$/, "");
  }

  const apiBaseUrl = rawApiUrl?.trim();

  if (apiBaseUrl) {
    return apiBaseUrl.replace(/\/api(?:\/v1)?\/?$/, "").replace(/\/$/, "");
  }

  // Updated to match your current network IP
  return "http://192.168.29.46:5000";
};

const SOCKET_URL = normalizeSocketUrl(
  process.env.EXPO_PUBLIC_SOCKET_URL,
  process.env.EXPO_PUBLIC_API_URL,
);

export const useSocketStore = create((set, get) => ({
  socket: null,
  isConnected: false,

  // 🚨 1. Add the new error state
  error: null,

  connect: (token) => {
    const existingSocket = get().socket;

    if (!SOCKET_URL) {
      console.warn("Socket URL is not configured.");
      return;
    }

    if (existingSocket?.connected) {
      return;
    }

    if (existingSocket) {
      existingSocket.auth = { token };
      existingSocket.connect();
      return;
    }

    const socket = io(SOCKET_URL, {
      auth: { token },
      transports: ["websocket"],
      timeout: 10000,
      reconnectionAttempts: 5,
      reconnectionDelay: 1500,
      reconnectionDelayMax: 5000,
    });

    socket.on("connect", () => {
      // 🚨 2. Clear any previous errors on successful connection
      set({ isConnected: true, error: null });
    });

    socket.on("disconnect", () => {
      set({ isConnected: false });
    });

    socket.on("connect_error", (err) => {
      console.error("Socket connection error:", err.message);
      // 🚨 3. Save the error to the store so the UI can display it
      set({
        isConnected: false,
        error: err.message,
      });
    });

    set({ socket });
  },

  disconnect: () => {
    const socket = get().socket;

    if (!socket) {
      return;
    }

    socket.removeAllListeners();
    socket.disconnect();
    // 🚨 4. Reset the error state when manually disconnecting
    set({ socket: null, isConnected: false, error: null });
  },

  // 🚨 5. Optional helper so your UI can dismiss the error banner!
  clearError: () => set({ error: null }),
}));
