import { useQuery, QueryClient } from "@tanstack/react-query";

// 🚨 1. Import the Single Source of Truth from our newly fixed axios.js!
import { api, setApiConfig, getNormalizedApiUrl } from "./axios";

// Create and export queryClient
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 1000 * 60 * 5, // 5 minutes
    },
  },
});

export const useProfile = (enabled: boolean = true) => {
  return useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      // 🚨 2. FIXED PATH: Changed "/v1/profile" to "/profile"
      // Because our bulletproof normalizer in axios.js already appends "/api/v1",
      // leaving it as "/v1/profile" would accidentally send requests to "/api/v1/v1/profile"!
      const res = await api.get("/profile");
      return res.data;
    },
    enabled,
  });
};

// 🚨 3. Re-export everything cleanly so the rest of your apps can import from "@repo/api"
export { api, setApiConfig, getNormalizedApiUrl };

// Optional: Keep default export for backwards compatibility in your codebase
export default api;
