import cron from "node-cron";
import prisma from "../infrastructure/prisma/client.js";
import { logger } from "../infrastructure/logger/pino.js";
import * as socketService from "../infrastructure/socket/socket.service.js";

export const initRideCronJobs = () => {
  // Run this check every 1 minute
  cron.schedule("* * * * *", async () => {
    try {
      // 1. Define the 5-minute expiry threshold
      const expiryThreshold = new Date(Date.now() - 5 * 60 * 1000);

      // 2. We use findMany first so we can potentially get the Rider IDs
      // to notify them via WebSockets that their ride timed out.
      const expiredRides = await prisma.rideRequest.findMany({
        where: {
          status: "SEARCHING",
          created_at: { lt: expiryThreshold },
        },
        select: { id: true, rider_id: true },
      });

      if (expiredRides.length === 0) return;

      const rideIds = expiredRides.map((r) => r.id);

      // 3. Update the database
      const result = await prisma.rideRequest.updateMany({
        where: { id: { in: rideIds } },
        data: { status: "EXPIRED" },
      });

      logger.info(
        { expiredCount: result.count },
        "🧹 Ride Worker: Cleaned up expired ride requests",
      );

      // 4. ⚡ Notify Riders their ride timed out
      expiredRides.forEach((ride) => {
        socketService.notifyRiderOfExpiry(ride.rider_id, ride.id);
      });
    } catch (err) {
      logger.error({ err }, "💥 Ride Cron Worker Failed");
    }
  });
};
