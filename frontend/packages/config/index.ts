// 🚨 Import the Single Source of Truth we just built
import { getNormalizedApiUrl } from "../api/axios";

// Environment and configuration constants

// 1. API perfectly syncs with the rest of the app
export const API_BASE_URL = getNormalizedApiUrl();

// 2. SOCKET FIX: Use the specific socket env var if it exists,
// otherwise take the API URL and cleanly chop off the "/api/v1" to get the root server!
export const SOCKET_URL =
  process.env.EXPO_PUBLIC_SOCKET_URL ||
  API_BASE_URL.replace(/\/api\/v1\/?$/, "");

export const VEHICLE_TYPES = {
  E_RICKSHAW: "E_RICKSHAW",
  E_AUTO: "E_AUTO",
  AUTO: "AUTO",
};

export const RIDE_STATUS = {
  SEARCHING: "SEARCHING",
  DRIVER_ASSIGNED: "DRIVER_ASSIGNED",
  EXPIRED: "EXPIRED",
};

export const OFFER_STATUS = {
  PENDING: "PENDING",
  ACCEPTED: "ACCEPTED",
  REJECTED: "REJECTED",
  EXPIRED: "EXPIRED",
};

export const SUBSCRIPTION_STATUS = {
  ACTIVE: "ACTIVE",
  EXPIRED: "EXPIRED",
  GRACE: "GRACE",
};

export const PLAN_TYPES = {
  MONTHLY: "MONTHLY",
  DAILY: "DAILY",
};

export default {
  API_BASE_URL,
  SOCKET_URL,
  VEHICLE_TYPES,
  RIDE_STATUS,
  OFFER_STATUS,
  SUBSCRIPTION_STATUS,
  PLAN_TYPES,
};
