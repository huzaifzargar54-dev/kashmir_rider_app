// src/common/middleware/rateLimit.middleware.js
import rateLimit from "express-rate-limit";

export const adminAuthLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour window
  max: 5, // Limit each IP to 5 failed login attempts per hour
  message: {
    success: false,
    message:
      "Too many login attempts from this IP, please try again after an hour",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

export const adminApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 500, // General admin actions are less restricted than login
  standardHeaders: true,
});
