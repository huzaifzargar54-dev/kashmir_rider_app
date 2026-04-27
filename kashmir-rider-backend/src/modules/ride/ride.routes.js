import { Router } from "express";
import * as rideController from "./ride.controller.js";
import { discoverRidesSchema } from "./ride.schema.js";
import {
  protect,
  restrictTo,
} from "../../common/middleware/auth.middleware.js";
import { validateRequest } from "../../common/middleware/validate.middleware.js";
import pkg from "@prisma/client";
const { Role } = pkg;

const router = Router();

router.post(
  "/requests",
  protect,
  restrictTo(Role.RIDER),
  validateRequest(discoverRidesSchema),
  rideController.createRide,
);

router.post(
  "/:rideId/accept",
  protect,
  restrictTo(Role.DRIVER),
  rideController.acceptRideRequest,
);

router.post(
  "/:rideId/start",
  protect,
  restrictTo(Role.DRIVER),
  rideController.startRideFlow,
);

router.post(
  "/:rideId/complete",
  protect,
  restrictTo(Role.DRIVER),
  rideController.completeRideFlow,
);
router.post(
  "/:rideId/cancel",
  protect,
  restrictTo(Role.RIDER), // 🚨 Only Riders can hit this!
  rideController.cancelRideFlow,
);

export default router;
