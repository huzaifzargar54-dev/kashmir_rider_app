import { useQuery } from "@tanstack/react-query";
import { fetchRiders } from "./api";

export const useRiders = (filters) => {
  return useQuery({
    queryKey: ["riders", filters],
    queryFn: () => fetchRiders(filters),
    placeholderData: (previousData) => previousData, // Keeps UI stable during page turns
  });
};
