import * as rideService from "./ride.service.js";
import * as socketService from "../../infrastructure/socket/socket.server.js"; // or .service.js depending on your filename!
import { logger } from "../../infrastructure/logger/pino.js";
import { sendSuccess } from "../../common/utils/response.js";
import { AppError } from "../../common/middleware/error.middleware.js";

export const createRide = async (req, res, next) => {
  try {
    const riderId = req.user.id;

    // 1. Save to DB & Find Drivers via PostGIS
    const result = await rideService.createRideRequest({
      riderId,
      ...req.body,
    });

    // 2. ⚡ THE PRO MOVE: Broadcast to Drivers via WebSockets
    if (result.nearbyDrivers && result.nearbyDrivers.length > 0) {
      socketService
        .notifyDriversOfNewRide(result.rideRequest, result.nearbyDrivers)
        .catch((err) =>
          logger.error({ err }, "Failed to broadcast ride to drivers"),
        );
    }

    // 3. Return success to the Rider
    sendSuccess(res, result, "Ride request created successfully", 201);
  } catch (err) {
    next(err);
  }
};

// POST /api/v1/rides/:rideId/accept
export const acceptRideRequest = async (req, res, next) => {
  try {
    const { rideId } = req.params;
    const driverId = req.user.driverId;

    if (!driverId) {
      throw new AppError("Only verified drivers can accept rides.", 403);
    }

    const acceptedRide = await rideService.acceptRide(rideId, driverId);
    sendSuccess(res, acceptedRide, "Ride accepted successfully", 200);
  } catch (err) {
    next(err);
  }
};

// POST /api/v1/rides/:rideId/start
export const startRideFlow = async (req, res, next) => {
  try {
    // Standardized to rideId to match the route params!
    const { rideId } = req.params;

    // Grab the driver ID from your authentication middleware token
    const driverId = req.user.driverId || req.user.id;

    // 🚨 Notice: We do not pass an OTP here anymore!
    const activeRide = await rideService.startRide(rideId, driverId);

    // Standardized to use your sendSuccess helper
    sendSuccess(res, activeRide, "Ride started successfully!", 200);
  } catch (err) {
    next(err);
  }
};

// POST /api/v1/rides/:rideId/complete
export const completeRideFlow = async (req, res, next) => {
  try {
    const { rideId } = req.params;
    const driverId = req.user.driverId;
    const finishedRide = await rideService.completeRide(rideId, driverId);
    sendSuccess(res, finishedRide, "Ride completed successfully", 200);
  } catch (err) {
    next(err);
  }
};

// POST /api/v1/rides/:rideId/cancel
export const cancelRideFlow = async (req, res, next) => {
  try {
    const { rideId } = req.params;
    const riderId = req.user.id; // Only the Rider can cancel

    const cancelledRide = await rideService.cancelRide(rideId, riderId);
    sendSuccess(res, cancelledRide, "Ride cancelled successfully", 200);
  } catch (err) {
    next(err);
  }
};
