import { registerDriverHandlers } from "./socket.handlers.js";
import { verifySocketAuth } from "./socket.middleware.js";
import { logger } from "../logger/pino.js";
import { Server } from "socket.io";

let io;

export const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
    transports: ["websocket", "polling"],
  });

  io.use(verifySocketAuth);

  io.on("connection", (socket) => {
    const { user } = socket;

    logger.info(
      { socketId: socket.id, userId: user.id, role: user.role },
      "Socket connected",
    );

    if (user.role === "DRIVER" && user.driverId) {
      socket.join(`driver_${user.driverId}`);
      logger.info({ driverId: user.driverId }, "Driver joined private room");
      registerDriverHandlers(io, socket);
    }

    if (user.role === "RIDER") {
      socket.join(`rider_${user.id}`);
      logger.info({ riderId: user.id }, "Rider joined private room");
    }

    socket.on("disconnect", () => {
      logger.info({ socketId: socket.id }, "Socket disconnected");
    });

    socket.on("error", (err) => {
      logger.error({ socketId: socket.id, err }, "Socket error");
    });
  });

  logger.info("Socket.io server initialized");
  return io;
};

export const getIO = () => io;

export const notifyDriversOfNewRide = async (rideRequest, nearbyDrivers) => {
  if (!io) {
    logger.error("Socket.io is not initialized");
    return;
  }

  nearbyDrivers.forEach((driver) => {
    io.to(`driver_${driver.driverId}`).emit("NEW_RIDE_REQUEST", {
      rideId: rideRequest.id,
      pickupPoint: rideRequest.pickup_point,
      dropoffText: rideRequest.dropoff_text,
      priceRange: {
        min: rideRequest.price_min,
        max: rideRequest.price_max,
      },
      distanceMeters: driver.distance_meters,
      status: rideRequest.status,
    });
  });

  logger.info(
    { rideId: rideRequest.id, count: nearbyDrivers.length },
    "Broadcasted NEW_RIDE_REQUEST to nearby drivers",
  );
};

export const notifyRiderOfExpiry = (riderId, rideId) => {
  if (!io) return;

  io.to(`rider_${riderId}`).emit("RIDE_EXPIRED", {
    rideId,
    message: "No drivers accepted your ride. Please try again.",
  });
};

export const notifyRiderOfMatch = (riderId, matchData) => {
  if (!io) return;

  io.to(`rider_${riderId}`).emit("RIDE_ACCEPTED", matchData);
};

export const notifyRiderOfRideUpdate = (riderId, updateData) => {
  if (!io) return;

  io.to(`rider_${riderId}`).emit("RIDE_UPDATED", updateData);
};

export const notifyDriverOfCancel = (driverId, payload) => {
  if (!io) return;
  io.to(`driver_${driverId}`).emit("ride:cancelled", payload);
};

export default {
  initSocket,
  getIO,
  notifyDriversOfNewRide,
  notifyRiderOfExpiry,
  notifyRiderOfMatch,
  notifyRiderOfRideUpdate,
  notifyDriverOfCancel,
};
