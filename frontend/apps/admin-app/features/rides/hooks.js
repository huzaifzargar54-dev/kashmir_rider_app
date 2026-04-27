import { useQuery } from "@tanstack/react-query";
import { fetchRides } from "./api";

export const useRides = (filters) => {
  return useQuery({
    queryKey: ["rides", filters],
    queryFn: () => fetchRides(filters),
    placeholderData: (prev) => prev,
  });
};
