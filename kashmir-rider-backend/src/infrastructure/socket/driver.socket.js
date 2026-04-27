import prisma from "../prisma/client.js";
import { logger } from "../logger/pino.js";
import { isSubscriptionActive } from "../../modules/subscription/subscription.service.js";

const LOCATION_THROTTLE_MS = 4000;

// In-memory store (per instance) to prevent database spam
const lastLocationUpdate = new Map();

export const registerDriverHandlers = (io, socket) => {
  const { id: userId, driverId } = socket.user;

  if (!driverId) {
    socket.disconnect();
    return;
  }

  // 1. ⚡ THE PRO MOVE: Subscription Gatekeeper
  // Wrap the initialization in an async IIFE so we can check the database before proceeding
  (async () => {
    try {
      const hasActivePlan = await isSubscriptionActive(userId);

      if (!hasActivePlan) {
        logger.warn(
          { driverId },
          "Driver connected but subscription expired. Forcing offline state.",
        );
        // We let them connect to the socket (so the app can show UI updates),
        // but we explicitly ensure they are offline in the database.
        await setDriverOffline(driverId);

        // Optionally tell their mobile app they are locked out
        socket.emit("SUBSCRIPTION_REQUIRED", {
          message: "Please renew your plan to go online.",
        });
        return;
      }

      // 🔹 If they paid, mark driver ONLINE
      await setDriverOnline(driverId);
      logger.info({ driverId }, "🟢 Driver marked ONLINE");
    } catch (err) {
      logger.error(
        { err, driverId },
        "Failed to initialize driver socket state",
      );
    }
  })();

  // 🔹 Handle high-frequency location updates
  socket.on("driver:location", async (payload) => {
    try {
      const now = Date.now();
      const last = lastLocationUpdate.get(driverId) || 0;

      if (now - last < LOCATION_THROTTLE_MS) return; // 🚫 Block spam

      // Validate coordinates strictly
      const { lat, lng } = payload;
      if (
        typeof lat !== "number" ||
        typeof lng !== "number" ||
        lat < -90 ||
        lat > 90 ||
        lng < -180 ||
        lng > 180
      ) {
        return;
      }

      lastLocationUpdate.set(driverId, now);
      await updateDriverLocation(driverId, lat, lng);
    } catch (err) {
      logger.error({ err, driverId }, "Location update error");
    }
  });

  // 🔹 Handle sudden drops (Internet loss, app close)
  socket.on("disconnect", async () => {
    try {
      logger.info(
        { driverId },
        "🔴 Driver socket disconnected. Forcing OFFLINE.",
      );
      lastLocationUpdate.delete(driverId);
      await setDriverOffline(driverId);
    } catch (err) {
      logger.error(
        { err, driverId },
        "Failed to mark disconnected driver offline",
      );
    }
  });
};

/**
 * 🔹 Database Helpers
 */
const setDriverOnline = async (driverId) => {
  await prisma.driverState.upsert({
    where: { driver_id: driverId },
    update: {
      is_online: true,
      last_seen_at: new Date(),
    },
    create: {
      driver_id: driverId,
      is_online: true,
    },
  });
};

const setDriverOffline = async (driverId) => {
  await prisma.driverState.updateMany({
    where: { driver_id: driverId },
    data: { is_online: false },
  });
};

const updateDriverLocation = async (driverId, lat, lng) => {
  // Using native PostGIS math to update their geographic point
  await prisma.$executeRaw`
    UPDATE "DriverState"
    SET 
      current_location = ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326),
      last_seen_at = NOW()
    WHERE driver_id = ${driverId};
  `;
};
