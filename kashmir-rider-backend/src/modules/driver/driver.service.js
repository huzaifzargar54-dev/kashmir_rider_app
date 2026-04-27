import prisma from "../../infrastructure/prisma/client.js";
import { AppError } from "../../common/middleware/error.middleware.js";

/**
 * Toggles the driver's online/offline status
 */
export const toggleOnlineStatus = async (userId, isOnline) => {
  // We do standard Prisma queries here since toggling isn't high-frequency
  const profile = await prisma.driverProfile.findUnique({
    where: { user_id: userId },
  });

  if (!profile) {
    throw new AppError(
      "Driver profile not found. Please complete registration.",
      404,
    );
  }

  const driverState = await prisma.driverState.update({
    where: { driver_id: profile.id },
    data: { is_online: isOnline },
  });

  return driverState;
};

/**
 * Updates the driver's current PostGIS location
 * ⚡ OPTIMIZED: Uses a SQL Subquery to avoid a second DB round-trip.
 */
export const updateLocation = async (userId, lat, lng) => {
  // We use raw SQL for PostGIS, and a subquery to find the driver_id via the user_id.
  // This executes in milliseconds and saves node event loop time.
  const affectedRows = await prisma.$executeRaw`
    UPDATE "DriverState"
    SET current_location = ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326),
        last_seen_at = NOW()
    WHERE driver_id = (SELECT id FROM "DriverProfile" WHERE user_id = ${userId})
  `;

  // Prisma $executeRaw returns the number of rows updated
  if (affectedRows === 0) {
    throw new AppError(
      "Driver profile or state not found. Location not updated.",
      404,
    );
  }

  return true;
};
