import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchDrivers, verifyDriver, blockDriver } from "./api";

export const useDrivers = (filters) => {
  return useQuery({
    queryKey: ["drivers", filters],
    queryFn: () => fetchDrivers(filters),
    keepPreviousData: true, // Prevents UI flickering during pagination
  });
};

export const useVerifyDriver = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: verifyDriver,
    onSuccess: () => {
      // Instantly refresh the table when a driver is verified
      queryClient.invalidateQueries({ queryKey: ["drivers"] });
    },
  });
};

export const useBlockDriver = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: blockDriver,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["drivers"] });
    },
  });
};
