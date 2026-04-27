import { api } from "../../lib/axios";

/**
 * Fetch paginated riders from the backend
 * @param {Object} params - { page, limit }
 */
export const fetchRiders = async (params) => {
  const { data } = await api.get("/admin/riders", { params });
  return data.data; // Standardized response: { riders: [], pagination: {} }
};
