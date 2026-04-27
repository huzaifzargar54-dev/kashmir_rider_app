import { useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { loginUser, registerUser, getMe } from "../src/auth.api.js";
import { useAuthStore } from "../../stores/authStore.js";

export const useLogin = () => {
  const login = useAuthStore((state) => state.login);

  return useMutation({
    mutationFn: loginUser,
    onSuccess: (response) => {
      login(response.data.token, response.data.user);
    },
  });
};

export const useRegister = () => {
  const login = useAuthStore((state) => state.login);

  return useMutation({
    mutationFn: registerUser,
    onSuccess: (response) => {
      // Auto-login the user after they successfully register
      login(response.data.token, response.data.user);
    },
  });
};

export const useProfile = (enabled = true) => {
  const setUser = useAuthStore((state) => state.setUser);

  const query = useQuery({
    queryKey: ["authUserProfile"],
    queryFn: getMe,
    enabled,
    staleTime: 1000 * 60 * 5,
  });

  useEffect(() => {
    if (query.data?.data) {
      setUser(query.data.data);
    }
  }, [query.data, setUser]);

  return query;
};
