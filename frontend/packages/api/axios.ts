import axios from "axios";

// 🚨 Added explicit TypeScript types here
let getToken: () => string | null = () => null;
let handleUnauthorized: () => void = () => {
  console.warn("No unauthorized handler set");
};

// 🚨 EXPORT THIS: This is now the Single Source of Truth for the whole monorepo!
export const getNormalizedApiUrl = (): string => {
  // Fallback uses the IP from your working backend logs
  let url = process.env.EXPO_PUBLIC_API_URL || "http://192.168.29.46:5000";

  // 1. Strip any accidental trailing slashes
  url = url.trim().replace(/\/+$/, "");

  // 2. If it's already perfectly formatted, return it
  if (url.endsWith("/api/v1")) return url;

  // 3. If it only has /api, append the version
  if (url.endsWith("/api")) return `${url}/v1`;

  // 4. If it has /v1 but missing /api (rare, but good to catch)
  if (url.endsWith("/v1") && !url.includes("/api"))
    return url.replace("/v1", "/api/v1");

  // 5. Otherwise, assume it's just the host IP and append the full path
  return `${url}/api/v1`;
};

// 🚨 Added parameter types here
export const setApiConfig = (
  tokenGetter: () => string | null,
  unauthorizedCallback: () => void,
): void => {
  getToken = tokenGetter;
  handleUnauthorized = unauthorizedCallback;
};

export const api = axios.create({
  baseURL: getNormalizedApiUrl(),
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      console.warn("Token expired. Triggering injected logout...");
      handleUnauthorized();
    }
    return Promise.reject(error);
  },
);
