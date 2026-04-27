import { useLogin } from "@repo/api/hooks/useAuthHooks";
import { useRouter } from "expo-router";
import { useAuthStore } from "@repo/stores"; // Check this import matches your setup!

const getErrorMessage = (error) => {
  if (error?.response?.data) {
    console.log(
      "🛑 BACKEND REJECTION:",
      JSON.stringify(error.response.data, null, 2),
    );
  }
  if (error?.response?.data?.errors?.length > 0) {
    return `${error.response.data.errors[0].field}: ${error.response.data.errors[0].message}`;
  }
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Unable to sign in right now."
  );
};

const normalizePhone = (value) => value.replace(/[^\d+]/g, "").trim();

export const useAuthFlow = () => {
  const router = useRouter();

  // 🚀 Pull in your Zustand action to save the token
  const setToken = useAuthStore((state) => state.setToken);

  const { mutateAsync, isPending, isError, error } = useLogin();

  const login = async ({ phoneNumber }) => {
    const normalizedPhone = normalizePhone(phoneNumber);

    if (!normalizedPhone) {
      throw new Error("Phone number is required.");
    }

    try {
      // 1. Wait for the backend to say 200 OK
      const response = await mutateAsync({
        phoneNumber: normalizedPhone,
        role: "RIDER",
      });

      console.log("✅ BACKEND SUCCESS RESPONSE:", response.data);

      // 2. Extract the token.
      // (Adjust this depending on how your backend sends it, e.g., response.data.token or response.data.data.token)
      const token = response?.data?.token || response?.data?.data?.token;

      if (token) {
        // 3. Lock it into the global store (which likely saves it to AsyncStorage)
        setToken(token);

        // 4. Force the app to drop the login screen and load the map!
        router.replace("/home");
      } else {
        console.warn(
          "Login succeeded, but no token was found in the response payload!",
        );
      }

      return response;
    } catch (err) {
      // The error is automatically caught and formatted by getErrorMessage
      throw err;
    }
  };

  return {
    login,
    isLoading: isPending,
    isError,
    errorMessage: getErrorMessage(error),
  };
};
