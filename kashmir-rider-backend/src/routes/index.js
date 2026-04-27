import { Router } from "express";

// 1. Import all domain-specific routes
// (Note: These files don't exist yet, but this is how we will wire them up)
import authRoutes from "../modules/auth/auth.routes.js";
import driverRoutes from "../modules/driver/driver.routes.js";
import rideRoutes from "../modules/ride/ride.routes.js";
import subscriptionRoutes from "../modules/subscription/subscription.routes.js";
import userRoutes from "../modules/user/user.routes.js";
import adminRoutes from "../modules/admin/admin.routes.js";

const router = Router();

// 2. Optional: A quick test route specifically for the router
router.get("/ping", (req, res) => {
  res.json({ message: "Kashmir E-Rickshaw API Routing is Active" });
});

// 3. Mount modules with Versioning (v1)
// If we ever overhaul the API (v2), we don't break old mobile app versions.
const v1Router = Router();

v1Router.use("/auth", authRoutes);
v1Router.use("/drivers", driverRoutes);
v1Router.use("/rides", rideRoutes); // Discovery and PostGIS searches
v1Router.use("/subscriptions", subscriptionRoutes); // Razorpay webhooks and status
v1Router.use("/user", userRoutes);
v1Router.use("/admin", adminRoutes);
// Mount the v1 router to the main router
router.use("/v1", v1Router);

export default router;
