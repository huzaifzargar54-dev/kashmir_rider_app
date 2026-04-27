import { Router } from "express";
import { getMe } from "./user.controller.js";
import { protect } from "../../common/middleware/auth.middleware.js";

const router = Router();

// 1. Global Guard for this module
// Any route defined below this line will automatically require a valid JWT
router.use(protect);

// 2. GET /api/v1/users/me
router.get("/me", getMe);

// Future routes can go here (e.g., router.patch("/update", updateProfile))

export default router;
