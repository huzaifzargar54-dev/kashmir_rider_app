import jwt from "jsonwebtoken";
import prisma from "../prisma/client.js";
import { env } from "../../config/env.js";
import { logger } from "../logger/pino.js";

export const verifySocketAuth = async (socket, next) => {
  try {
    const token =
      socket.handshake.auth?.token ||
      socket.handshake.headers?.authorization?.split(" ")[1];

    if (!token) {
      logger.warn(
        { socketId: socket.id },
        "Socket auth rejected because no token was provided",
      );
      return next(new Error("Unauthorized: No token provided"));
    }

    const decoded = jwt.verify(token, env.JWT_SECRET);

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: {
        driver_profile: true,
      },
    });

    if (!user) {
      logger.warn(
        { targetId: decoded.userId },
        "Socket auth rejected because the user was not found",
      );
      return next(new Error("Unauthorized: User account not found"));
    }

    socket.user = {
      id: user.id,
      role: user.role,
      driverId: user.driver_profile?.id || null,
    };

    next();
  } catch (err) {
    logger.error(
      { err, socketId: socket.id },
      "Socket auth token verification failed",
    );
    next(new Error("Unauthorized: Invalid or expired token"));
  }
};
