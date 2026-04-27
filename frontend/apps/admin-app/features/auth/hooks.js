import { useMutation } from "@tanstack/react-query";
import { loginAdminApi } from "./api";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";

export const useAdminLogin = () => {
  const router = useRouter();

  return useMutation({
    mutationFn: loginAdminApi,
    onSuccess: (response) => {
      // 🕵️ Let's find exactly where your backend hides the token!
      const token =
        response?.data?.token || response?.token || response?.result?.token;

      if (!token) {
        console.error(
          "CRITICAL: Token is missing from backend response!",
          response,
        );
        alert("Login succeeded, but token extraction failed. Check console.");
        return;
      }

      // 🍪 Save the real token, not 'undefined'
      Cookies.set("admin_token", token, { expires: 7 });

      router.push("/drivers");
    },
    onError: (error) => {
      console.error(
        "Login failed:",
        error.response?.data?.message || error.message,
      );
    },
  });
};

export const useAdminLogout = () => {
  const router = useRouter();

  return () => {
    Cookies.remove("admin_token");
    router.push("/login");
  };
};
