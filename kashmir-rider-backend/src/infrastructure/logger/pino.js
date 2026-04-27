import pino from "pino";
import { env } from "../../config/env.js"; // Importing the bulletproof env we just made

const isDevelopment = env.NODE_ENV === "development";

export const logger = pino({
  // 1. Dynamic Log Level: 'debug' for dev, 'info' for prod to save disk space
  level: isDevelopment ? "debug" : "info",

  // 2. Security: Auto-redact sensitive data so it never hits your log files
  redact: {
    paths: [
      "password",
      "token",
      "req.headers.authorization",
      "phone_number", // Keep Kashmir driver/rider numbers out of logs
      "payment_id", // Protect Razorpay transaction IDs
    ],
    censor: "[REDACTED]",
  },

  // 3. Conditional Transport: Only use pino-pretty in development
  ...(isDevelopment && {
    transport: {
      target: "pino-pretty",
      options: {
        colorize: true,
        translateTime: "SYS:standard", // Formats timestamp nicely (e.g., 2026-04-20 12:50:17)
        ignore: "pid,hostname", // Removes clutter from your dev console
      },
    },
  }),
});
