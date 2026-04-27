import { logger } from "../logger/pino.js";
import * as driverService from "../../modules/driver/driver.service.js";
import prisma from "../../infrastructure/prisma/client.js";
import { notifyRiderOfRideUpdate } from "./socket.service.js";

/**
 * 🔹 Driver Socket Event Handlers
 */

/**
 * Handle driver location update & Relay to Rider
 */
export const handleDriverLocationUpdate = (io, socket) => {
  socket.on("driver:update-location", async (data) => {
    try {
      const { lat, lng } = data;
      const userId = socket.user?.id;
      const driverId = socket.user?.driverId;

      if (!userId || !driverId) {
        logger.warn(
          { socketId: socket.id },
          "Location update: No user or driver ID",
        );
        return;
      }

      // 1. Update location in database
      await driverService.updateLocation(userId, lat, lng);

      // 2. 🚨 THE RELAY: Check if this driver is currently on an active ride
      const activeRide = await prisma.rideRequest.findFirst({
        where: {
          assigned_driver_id: driverId,
          status: { in: ["ACCEPTED", "IN_PROGRESS"] },
        },
        select: { id: true, rider_id: true },
      });

      if (activeRide) {
        // Forward the exact coordinates to the Rider's private socket room!
        notifyRiderOfRideUpdate(activeRide.rider_id, {
          rideId: activeRide.id,
          driverLocation: { lat, lng },
        });
      }

      logger.debug(
        { driverId, lat, lng, isRelayed: !!activeRide },
        "Driver location updated",
      );
    } catch (err) {
      logger.error({ err }, "Error handling location update");
      socket.emit("error", { message: "Failed to update location" });
    }
  });
};

/**
 * Handle driver going online
 */
export const handleDriverGoOnline = (io, socket) => {
  socket.on("driver:go-online", async () => {
    try {
      const userId = socket.user?.id;
      const driverId = socket.user?.driverId;

      if (!userId || !driverId) {
        logger.warn(
          { socketId: socket.id },
          "Go online: No user ID or Driver ID",
        );
        return;
      }

      await driverService.toggleOnlineStatus(userId, true);

      // Join a private socket room using their Driver ID!
      socket.join(`driver_${driverId}`);

      logger.info(
        { driverId },
        "Driver is now online and joined dispatch room",
      );

      // Notify other drivers (Optional, if you want a heatmap later)
      socket.broadcast.emit("driver:online", { driverId });
    } catch (err) {
      logger.error({ err }, "Error handling go online");
      socket.emit("error", { message: "Failed to go online" });
    }
  });
};

/**
 * Handle driver going offline
 */
export const handleDriverGoOffline = (io, socket) => {
  socket.on("driver:go-offline", async () => {
    try {
      const userId = socket.user?.id;

      if (!userId) {
        logger.warn({ socketId: socket.id }, "Go offline: No user ID");
        return;
      }

      await driverService.toggleOnlineStatus(userId, false);

      logger.info({ driverId: socket.user.driverId }, "Driver is now offline");

      socket.broadcast.emit("driver:offline", {
        driverId: socket.user.driverId,
      });
    } catch (err) {
      logger.error({ err }, "Error handling go offline");
      socket.emit("error", { message: "Failed to go offline" });
    }
  });
};

/**
 * Handle ride offer acceptance (Fallback if they don't hit the REST API)
 */
export const handleRideOfferAccepted = (io, socket) => {
  socket.on("ride:offer-accepted", (data) => {
    try {
      const { rideId } = data;

      logger.info(
        { driverId: socket.user.driverId, rideId },
        "Ride offer accepted via socket",
      );

      // Note: Your main acceptance logic happens in the REST API (acceptRideRequest),
      // which already notifies the rider. This listener acts as an optional fallback.
      io.to(`ride_${rideId}`).emit("ride:driver-accepted", {
        driverId: socket.user.driverId,
        rideId,
        timestamp: new Date(),
      });
    } catch (err) {
      logger.error({ err }, "Error handling offer acceptance");
      socket.emit("error", { message: "Failed to accept offer" });
    }
  });
};

/**
 * Register all driver handlers
 */
export const registerDriverHandlers = (io, socket) => {
  handleDriverLocationUpdate(io, socket);
  handleDriverGoOnline(io, socket);
  handleDriverGoOffline(io, socket);
  handleRideOfferAccepted(io, socket);
};
