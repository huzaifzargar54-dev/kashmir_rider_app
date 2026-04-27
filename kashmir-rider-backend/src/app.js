import express from "express";
import cors from "cors";
import helmet from "helmet";
import { pinoHttp } from "pino-http"; // Replaces morgan
import rateLimit from "express-rate-limit";

import { env } from "./config/env.js";
import { logger } from "./infrastructure/logger/pino.js";
import routes from "./routes/index.js";
import {
  errorHandler,
  notFoundHandler,
} from "./common/middleware/error.middleware.js";

const app = express();

// 1. Security Headers
app.use(helmet());

// 2. CORS Configuration (Restrict to your apps/admin panel)
// 1. Define allowed Web Origins (Browsers)
const allowedOrigins =
  env.NODE_ENV === "production"
    ? [
        "https://admin.yourkashmirdomain.com", // Production Admin Web
        // "https://www.yourkashmirdomain.com", // Add production web domain here if needed
      ]
    : [
        "http://localhost:3000", // Next.js Admin App
        "http://127.0.0.1:3000",
        "http://localhost:8081", // Expo Web (if you test Rider/Driver in browser)
      ];

// 2. Apply the dynamic CORS policy
app.use(
  cors({
    origin: (origin, callback) => {
      // 🚀 THE MOBILE BYPASS:
      // React Native iOS/Android apps do not send an Origin header.
      // If there is no origin, we automatically allow it (trusting your JWT for security).
      if (!origin) {
        return callback(null, true);
      }

      // 🌐 THE WEB CHECK:
      // If it IS a web browser (like Next.js), check if it is in our allowed list.
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      // If a random website tries to ping your API, block it.
      callback(new Error("Blocked by CORS policy"));
    },
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    credentials: true, //  CRITICAL: Required for the Next.js Admin login cookies to work!
  }),
);

// 3. Body Parsers
app.use(express.json({ limit: "1mb" })); // Prevent huge payload attacks
app.use(express.urlencoded({ extended: true }));

// 4. High-Performance Logging (Hooks HTTP requests into our custom Pino logger)
app.use(
  pinoHttp({
    logger,
    autoLogging:
      env.NODE_ENV === "production"
        ? { ignore: (req) => req.method === "OPTIONS" }
        : true,
    customLogLevel: (req, res, err) => {
      if (res.statusCode >= 500 || err) return "error";
      if (res.statusCode >= 400) return "warn";
      return "info";
    },
  }),
);

// 5. Basic Rate Limiting (Protects against simple DDoS)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    success: false,
    message: "Too many requests, please try again later.",
  },
});
app.use("/api", limiter);

// 6. Health Check (Crucial for Neon / Render / AWS deployments)
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "OK", timestamp: new Date().toISOString() });
});

// 7. Mount Core Routes
app.use("/api", routes);

// 8. Catch-All for 404 Not Found
app.use(notFoundHandler);

// 9. Global Error Handling Middleware (Must be the last app.use)
app.use(errorHandler);

export default app;
