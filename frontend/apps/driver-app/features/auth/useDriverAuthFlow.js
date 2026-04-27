import { useLogin } from "@repo/api/hooks/useAuthHooks";
import { useRouter } from "expo-router";
import { useAuthStore } from "@repo/stores";

const getErrorMessage = (error) => {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    "Unable to sign in right now."
  );
};

const normalizePhone = (value) => value.replace(/[^\d+]/g, "").trim();
const normalizeVehicle = (value) => value.trim().toUpperCase();

export const useDriverAuthFlow = () => {
  // 1. Hook into your router and global store
  const router = useRouter();
  const setToken = useAuthStore((state) => state.setToken);
  const setUser = useAuthStore((state) => state.setUser);

  const { mutateAsync, isPending, isError, error } = useLogin();

  const login = async ({ phoneNumber, vehicleNumber }) => {
    const normalizedPhone = normalizePhone(phoneNumber);
    const normalizedVehicle = normalizeVehicle(vehicleNumber);

    if (!normalizedPhone) {
      throw new Error("Phone number is required.");
    }

    if (!normalizedVehicle) {
      throw new Error("Vehicle number is required for drivers.");
    }

    try {
      // 2. Await the mutation to get the backend response
      const response = await mutateAsync({
        phoneNumber: normalizedPhone,
        role: "DRIVER",
        vehicleNumber: normalizedVehicle,
      });

      // 3. Extract the token and user data safely
      const token = response?.data?.token || response?.token;
      const user = response?.data?.user || response?.user;

      if (!token) {
        throw new Error("Token missing from backend response.");
      }

      // 4. Save to Zustand (This triggers your layout files to react!)
      setToken(token);
      setUser(user);

      // 5. Force the navigation to the dashboard
      if (user?.is_verified === false) {
        router.replace("/pending");
      } else {
        router.replace("/dashboard");
      }

      return response;
    } catch (err) {
      console.error("Login flow error:", err);
      throw err; // Re-throw so the UI can catch it if needed
    }
  };

  return {
    login,
    isLoading: isPending,
    isError,
    errorMessage: getErrorMessage(error),
  };
};
