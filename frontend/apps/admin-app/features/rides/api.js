import { api } from "../../lib/axios";

/**
 * Clean params before sending
 */
const buildQueryParams = (params) => {
  const query = {};

  if (params.page) query.page = params.page;
  if (params.limit) query.limit = params.limit;

  if (params.status && params.status !== "") {
    query.status = params.status;
  }

  return query;
};

export const fetchRides = async (params = {}) => {
  const query = buildQueryParams(params);

  const { data } = await api.get("/admin/rides", {
    params: query,
  });

  return data.data;
};
