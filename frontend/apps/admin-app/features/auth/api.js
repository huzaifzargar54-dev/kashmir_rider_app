import { api } from "../../lib/axios";

export const loginAdminApi = async ({ email, password }) => {
  // Hits the unprotected POST /api/v1/admin/login route
  const { data } = await api.post("/admin/login", { email, password });
  return data; // Returns { success: true, data: { token, user }, message: "..." }
};
