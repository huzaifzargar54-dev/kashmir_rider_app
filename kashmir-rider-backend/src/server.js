import http from "http";
import app from "./app.js";
import { env } from "./config/env.js";
import { logger } from "./infrastructure/logger/pino.js";
import prisma from "./infrastructure/prisma/client.js";
import { initSocket } from "./infrastructure/socket/socket.server.js";
import { initCronJobs } from "./jobs/subscription.cron.js";
import { initRideCronJobs } from "./jobs/ride.cron.js";

// 1. Create the raw HTTP server using the Express app
const server = http.createServer(app);

// 2. Attach Socket.io to the server
initSocket(server);

// 3. Main bootstrap function
const startServer = async () => {
  try {
    // Check Database Connection BEFORE starting the server
    await prisma.$connect();
    logger.info("✅ Database connected successfully");

    // Start listening to traffic
    server.listen(env.PORT, () => {
      logger.info(
        `🚀 Server running in ${env.NODE_ENV} mode on port ${env.PORT}`,
      );
    });
  } catch (error) {
    logger.error(error, "❌ Failed to start server");
    process.exit(1);
  }
  // 🕒 Start the background workers!
  initCronJobs();
  initRideCronJobs();
};

startServer();

// --- PRODUCTION SAFETY: Graceful Shutdown ---
// When the host (AWS/Render) tries to shut down the container, close things cleanly.
const gracefulShutdown = async (signal) => {
  logger.info(`\n🛑 Received ${signal}. Shutting down gracefully...`);

  server.close(async () => {
    logger.info("HTTP & Socket server closed.");
    await prisma.$disconnect();
    logger.info("Database connection closed.");
    process.exit(0);
  });

  // Force close if it takes too long (e.g., 10 seconds)
  setTimeout(() => {
    logger.error("Forcing shutdown after timeout");
    process.exit(1);
  }, 10000);
};

process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT")); // Handles Ctrl+C in terminal

// Catch unhandled promises so they don't silently crash the app
process.on("unhandledRejection", (err) => {
  logger.error(err, "💥 UNHANDLED REJECTION! Shutting down...");
  gracefulShutdown("UNHANDLED_REJECTION");
});
