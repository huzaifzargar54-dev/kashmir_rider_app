import { useQuery } from "@tanstack/react-query";
import { fetchDashboardStats } from "./api";

export const useDashboardStats = () => {
  return useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: fetchDashboardStats,
    refetchInterval: 30000, // Automatically refresh stats every 30 seconds
  });
};
