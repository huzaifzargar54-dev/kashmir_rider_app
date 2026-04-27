import { Router } from "express";
import { loginController } from "./auth.controller.js";
import { loginSchema } from "./auth.schema.js";
import { validateRequest } from "../../common/middleware/validate.middleware.js";

const router = Router();

/**
 * @route   POST /api/v1/auth/login
 * @desc    Handles both Registration and Login for Riders & Drivers
 * @access  Public
 */
router.post(
  "/login",
  validateRequest(loginSchema), // 🛡️ Step 1: Validate phone/role/vehicle
  loginController, // 🚀 Step 2: Proceed to logic
);

export default router;
