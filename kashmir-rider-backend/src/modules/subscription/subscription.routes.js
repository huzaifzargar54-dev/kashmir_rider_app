import { Router } from "express";
import * as subscriptionController from "./subscription.controller.js";
import { handleWebhook } from "./subscription.webhook.js";
import {
  protect,
  restrictTo,
} from "../../common/middleware/auth.middleware.js";
import pkg from "@prisma/client";
const { Role } = pkg;

const router = Router();

// 🔓 PUBLIC ROUTE (Razorpay servers call this, no JWT required)
router.post("/webhook", handleWebhook);

// 🛡️ Global Guard: Must be logged in AND must be a DRIVER for the routes below
router.use(protect, restrictTo(Role.DRIVER));
router.get("/status", subscriptionController.getStatus);

// 🔒 PROTECTED ROUTES
router.post("/create-order", subscriptionController.createOrder);
router.post("/verify", subscriptionController.verifyPayment);

export default router;
