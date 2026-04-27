import prisma from "../../infrastructure/prisma/client.js";
import pkg from "@prisma/client";
const { Role } = pkg;
import { AppError } from "../../common/middleware/error.middleware.js";

export const getMe = async (req, res, next) => {
  try {
    // req.user.id is securely provided by our auth middleware
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        // Only pull the heavy relations if the user is actually a DRIVER
        driver_profile:
          req.user.role === Role.DRIVER
            ? {
                include: {
                  state: true, // Gets their current online/offline status
                  subscriptions: {
                    where: { status: "ACTIVE" },
                    orderBy: { valid_to: "desc" },
                    take: 1, // Only get their current active plan
                  },
                },
              }
            : false, // If they are a RIDER, don't waste DB resources joining tables
      },
    });

    if (!user) {
      throw new AppError("User profile no longer exists.", 404);
    }

    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error); // Funnels to our global error handler
  }
};
