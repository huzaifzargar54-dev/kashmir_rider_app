import { api } from "../../lib/axios";

export const fetchDashboardStats = async () => {
  const { data } = await api.get("/admin/stats");
  return data.data; // Unwraps the success payload
};
