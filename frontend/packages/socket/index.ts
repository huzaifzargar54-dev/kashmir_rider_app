import { create } from "zustand";
import { io, Socket } from "socket.io-client";

// 🚨 1. The Bulletproof URL Normalizer (Converted to TypeScript)
const normalizeSocketUrl = (
  rawSocketUrl?: string,
  rawApiUrl?: string,
): string => {
  const directSocketUrl = rawSocketUrl?.trim();
  if (directSocketUrl) return directSocketUrl.replace(/\/$/, "");

  const apiBaseUrl = rawApiUrl?.trim();
  if (apiBaseUrl) {
    return apiBaseUrl.replace(/\/api(?:\/v1)?\/?$/, "").replace(/\/$/, "");
  }

  return "http://192.168.29.46:5000";
};

const SOCKET_URL = normalizeSocketUrl(
  process.env.EXPO_PUBLIC_SOCKET_URL,
  process.env.EXPO_PUBLIC_API_URL,
);

// 🚨 2. Add the error property to the TypeScript interface
interface SocketStore {
  socket: Socket | null;
  connected: boolean;
  error: string | null;
  connect: (token: string) => void;
  disconnect: () => void;
  clearError: () => void;
}

export const useSocketStore = create<SocketStore>((set, get) => ({
  socket: null,
  connected: false,
  error: null, // Initial error state

  connect: (token: string) => {
    const existingSocket = get().socket;

    if (existingSocket?.connected) {
      return;
    }

    if (existingSocket) {
      existingSocket.auth = { token };
      existingSocket.connect();
      return;
    }

    // 🚨 3. Use the dynamic SOCKET_URL instead of the hardcoded localhost
    const socket = io(SOCKET_URL, {
      auth: { token },
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    socket.on("connect", () => {
      // Clear errors on successful connect
      set({ connected: true, error: null });
      console.log("Socket connected:", socket.id);
    });

    socket.on("disconnect", () => {
      set({ connected: false });
      console.log("Socket disconnected");
    });

    // 🚨 4. Catch the connection failure and save it to Zustand
    socket.on("connect_error", (err: Error) => {
      console.error("Socket connection error:", err.message);
      set({ connected: false, error: err.message });
    });

    socket.on("error", (err: Error) => {
      console.error("Socket error:", err.message);
    });

    set({ socket, connected: socket.connected });
  },

  disconnect: () => {
    const socket = get().socket;
    if (socket) {
      socket.removeAllListeners();
      socket.disconnect();
      // Reset error state on intentional disconnect
      set({ socket: null, connected: false, error: null });
    }
  },

  clearError: () => set({ error: null }),
}));

export default useSocketStore;
