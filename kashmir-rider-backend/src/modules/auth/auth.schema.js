import { z } from "zod";
import pkg from "@prisma/client";
const { Role } = pkg;

const phoneRegex = /^(?:(?:\+|0{0,2})91(\s*[\-]\s*)?|[0]?)?[6789]\d{9}$/;

export const loginSchema = z
  .object({
    body: z.object({
      phoneNumber: z
        .string()
        .regex(phoneRegex, "Must be a valid Indian mobile number"),
      role: z.nativeEnum(Role, {
        errorMap: () => ({ message: "Role must be RIDER, DRIVER, or ADMIN" }),
      }),
      vehicleNumber: z.string().min(4).optional(),
    }),
  })
  .refine(
    (data) => {
      // 🚀 We now look inside data.body because of the wrapper!
      if (data.body?.role === Role.DRIVER && !data.body?.vehicleNumber) {
        return false;
      }
      return true;
    },
    {
      message: "Vehicle number is required for drivers",
      path: ["body", "vehicleNumber"], // Updates the path for the error message
    },
  );
