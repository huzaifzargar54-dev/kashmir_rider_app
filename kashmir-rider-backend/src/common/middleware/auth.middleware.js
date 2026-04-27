import { verifyToken } from "../utils/jwt.js";
import prisma from "../../infrastructure/prisma/client.js";
import { AppError } from "./error.middleware.js";
import { logger } from "../../infrastructure/logger/pino.js";

export const protect = async (req, res, next) => {
  try {
    let token;
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      throw new AppError(
        "You are not logged in. Please log in to get access.",
        401,
      );
    }

    const decoded = verifyToken(token);

    const currentUser = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: {
        driver_profile: {
          select: { id: true },
        },
      },
    });

    if (!currentUser) {
      throw new AppError(
        "The user belonging to this token no longer exists.",
        401,
      );
    }

    req.user = {
      id: currentUser.id,
      role: currentUser.role,
      driverId: currentUser.driver_profile?.id || null,
    };
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError") {
      next(new AppError("Invalid token. Please log in again.", 401));
    } else if (error.name === "TokenExpiredError") {
      next(new AppError("Your token has expired. Please log in again.", 401));
    } else {
      next(error);
    }
  }
};

export const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      logger.warn(
        { userId: req.user.id, attemptRole: req.user.role },
        "Unauthorized role access attempt",
      );
      return next(
        new AppError("You do not have permission to perform this action.", 403),
      );
    }
    next();
  };
};
