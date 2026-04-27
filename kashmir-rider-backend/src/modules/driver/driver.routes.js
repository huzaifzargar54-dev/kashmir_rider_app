import { Router } from "express";
import * as driverController from "./driver.controller.js";
import { updateLocationSchema, toggleStatusSchema } from "./driver.schema.js";
import {
  protect,
  restrictTo,
} from "../../common/middleware/auth.middleware.js";
import { validateRequest } from "../../common/middleware/validate.middleware.js";
import pkg from "@prisma/client";
const { Role } = pkg;

const router = Router();

// 1. Global Guard: Must be logged in AND must be a DRIVER
router.use(protect, restrictTo(Role.DRIVER));

// 2. PATCH /api/v1/drivers/location
router.patch(
  "/location",
  validateRequest(updateLocationSchema),
  driverController.updateLocation,
);

// 3. PATCH /api/v1/drivers/status
router.patch(
  "/status",
  validateRequest(toggleStatusSchema),
  driverController.toggleStatus,
);

export default router;
