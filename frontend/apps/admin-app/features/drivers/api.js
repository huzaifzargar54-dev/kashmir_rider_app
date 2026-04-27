import { api } from "../../lib/axios";

/**
 * 🔧 Clean query params before sending to backend
 */
const buildQueryParams = (params) => {
  const query = {};

  if (params.page) query.page = params.page;
  if (params.limit) query.limit = params.limit;

  if (params.vehicleType) {
    query.vehicleType = params.vehicleType;
  }

  // Important: allow false explicitly
  if (params.verified === true || params.verified === false) {
    query.verified = params.verified;
  }

  return query;
};

/**
 * 🚗 Fetch Drivers
 */
export const fetchDrivers = async (params = {}) => {
  const query = buildQueryParams(params);

  const { data } = await api.get("/admin/drivers", {
    params: query,
  });

  return data.data;
};

/**
 * ✅ Verify Driver
 */
export const verifyDriver = async (driverId) => {
  const { data } = await api.patch(`/admin/drivers/${driverId}/verify`);
  return data.data;
};

/**
 * 🚫 Block Driver
 */
export const blockDriver = async (driverId) => {
  const { data } = await api.patch(`/admin/drivers/${driverId}/block`);
  return data.data;
};
