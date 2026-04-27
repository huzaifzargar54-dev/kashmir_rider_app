import { api } from "../../lib/axios";

export const fetchSubscriptions = async (params) => {
  const { data } = await api.get("/admin/subscriptions", { params });
  return data.data;
};

export const updateSubscription = async ({ id, status }) => {
  // Hits PATCH /api/v1/admin/subscriptions/:id
  const { data } = await api.patch(`/admin/subscriptions/${id}`, { status });
  return data.data;
};
