import cron from "node-cron";
import prisma from "../infrastructure/prisma/client.js";
import { logger } from "../infrastructure/logger/pino.js";

export const initCronJobs = () => {
  // Runs every 15 minutes (5 minutes is a bit too aggressive for database polling)
  cron.schedule("*/15 * * * *", async () => {
    logger.info("🔄 Running Subscription Expiry Worker...");

    try {
      // 1. Calculate the exact moment the Grace Period dies
      const GRACE_HOURS = 6;
      const graceEndThreshold = new Date();
      graceEndThreshold.setHours(graceEndThreshold.getHours() - GRACE_HOURS);

      // 2. Find subscriptions that are STILL marked ACTIVE, but have passed the grace period
      const expiredSubs = await prisma.subscription.findMany({
        where: {
          status: "ACTIVE",
          valid_to: {
            lte: graceEndThreshold, // Less than or equal to 6 hours ago
          },
        },
        select: { id: true, driver_id: true },
      });

      if (expiredSubs.length === 0) {
        return; // Nothing to do, exit cleanly
      }

      const driverIds = expiredSubs.map((sub) => sub.driver_id);
      const subIds = expiredSubs.map((sub) => sub.id);

      // 3. Execute updates in a massive, optimized batch
      const [updatedSubs, offlineDrivers] = await prisma.$transaction([
        // Mark them as officially EXPIRED
        prisma.subscription.updateMany({
          where: { id: { in: subIds } },
          data: { status: "EXPIRED" },
        }),

        // Force those specific drivers offline so they stop receiving ride requests
        prisma.driverState.updateMany({
          where: {
            driver_id: { in: driverIds },
            is_online: true,
          },
          data: { is_online: false },
        }),
      ]);

      logger.info(
        {
          expiredCount: updatedSubs.count,
          forcedOffline: offlineDrivers.count,
        },
        "✅ Subscription Worker Completed: Cleaned up expired accounts",
      );
    } catch (err) {
      logger.error({ err }, "💥 Cron Worker Failed");
    }
  });
};
