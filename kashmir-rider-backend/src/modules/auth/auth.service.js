import prisma from "../../infrastructure/prisma/client.js";
import { signToken } from "../../common/utils/jwt.js";
import pkg from "@prisma/client";
import { AppError } from "../../common/middleware/error.middleware.js";

const { Role, VehicleType } = pkg;

export const loginService = async (data) => {
  // Mobile app MUST pass the role (e.g., from the Driver App vs Rider App)
  const { phoneNumber, role, vehicleNumber } = data;

  let user = await prisma.user.findUnique({
    where: { phone_number: phoneNumber },
    include: { driver_profile: true }, // Pull the profile if it exists
  });

  // 1. Cross-App Login Prevention
  if (user && user.role !== role) {
    throw new AppError(
      `This number is already registered as a ${user.role}.`,
      403,
    );
  }

  // 2. Create User (and Profile if Driver)
  if (!user) {
    if (role === Role.DRIVER) {
      // ⚠️ DRIVER REGISTRATION: We must use a Transaction
      // If profile creation fails, the user isn't created either.

      if (!vehicleNumber) {
        throw new AppError(
          "Vehicle number is required for driver registration",
          400,
        );
      }

      user = await prisma.$transaction(async (tx) => {
        // A. Create the base User
        const newUser = await tx.user.create({
          data: { phone_number: phoneNumber, role: Role.DRIVER },
        });

        // B. Create the Driver Profile
        const profile = await tx.driverProfile.create({
          data: {
            user_id: newUser.id,
            vehicle_number: vehicleNumber,
            vehicle_type: VehicleType.E_RICKSHAW, // Default for MVP
          },
        });

        // C. Initialize the Driver State (Crucial for PostGIS later!)
        await tx.driverState.create({
          data: { driver_id: profile.id },
        });

        return newUser;
      });
    } else {
      // 🟢 RIDER REGISTRATION: Simple create
      user = await prisma.user.create({
        data: {
          phone_number: phoneNumber,
          role: Role.RIDER,
        },
      });
    }
  }

  // 3. Generate Token
  const token = signToken({
    userId: user.id,
    role: user.role,
  });

  return { user, token };
};
