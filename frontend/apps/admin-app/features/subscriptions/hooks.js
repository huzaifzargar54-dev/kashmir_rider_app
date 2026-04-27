import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchSubscriptions, updateSubscription } from "./api";

export const useSubscriptions = (filters) => {
  return useQuery({
    queryKey: ["subscriptions", filters],
    queryFn: () => fetchSubscriptions(filters),
    placeholderData: (prev) => prev,
  });
};

export const useUpdateSubscription = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateSubscription,
    onSuccess: () => {
      // Instantly refresh the table to reflect the new status
      queryClient.invalidateQueries({ queryKey: ["subscriptions"] });
    },
  });
};
