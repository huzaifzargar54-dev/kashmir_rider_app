import { Router } from "express";
import {
  getDrivers,
  verifyDriver,
  blockDriver,
  loginAdmin,
  getDashboardStats,
  getRiders,
  getRides,
  getSubscriptions,
  updateSubscription,
} from "./admin.controller.js";
import {
  protect,
  restrictTo,
} from "../../common/middleware/auth.middleware.js";
import { validateRequest } from "../../common/middleware/validate.middleware.js";
import {
  driverQuerySchema,
  driverIdParamSchema,
  adminLoginSchema,
  paginationQuerySchema,
  rideQuerySchema,
  updateSubscriptionSchema,
} from "./admin.schema.js";
import pkg from "@prisma/client";
const { Role } = pkg;

const router = Router();

// ==========================================
// 🔓 UNPROTECTED ROUTES (Anyone can access)
// ==========================================

// 🚦 POST /api/v1/admin/login
router.post("/login", validateRequest(adminLoginSchema), loginAdmin);

// ==========================================
// 🛡️ GLOBAL GUARD: Firewall Drop
// Every route below this line requires an ADMIN token!
// ==========================================
router.use(protect, restrictTo(Role.ADMIN));

// 🚦 GET /api/v1/admin/drivers?verified=true&page=1
router.get("/drivers", validateRequest(driverQuerySchema), getDrivers);

// 📊 Dashboard Analytics
router.get("/stats", getDashboardStats);

// 👥 Riders
router.get("/riders", validateRequest(paginationQuerySchema), getRiders);

// 🚗 Rides
router.get("/rides", validateRequest(rideQuerySchema), getRides);

// 💳 Subscriptions
router.get(
  "/subscriptions",
  validateRequest(paginationQuerySchema),
  getSubscriptions,
);
router.patch(
  "/subscriptions/:id",
  validateRequest(updateSubscriptionSchema),
  updateSubscription,
);

// 🚦 PATCH /api/v1/admin/drivers/:id/verify
router.patch(
  "/drivers/:id/verify",
  validateRequest(driverIdParamSchema),
  verifyDriver,
);

// 🚦 PATCH /api/v1/admin/drivers/:id/block
router.patch(
  "/drivers/:id/block",
  validateRequest(driverIdParamSchema),
  blockDriver,
);

export default router;
