import prisma from "../../infrastructure/prisma/client.js";

/**
 * 🔧 Helpers
 */
const parseNumber = (val, defaultVal) => {
  const num = Number(val);
  return isNaN(num) ? defaultVal : num;
};

const parseBoolean = (val) => {
  if (val === "true" || val === true) return true;
  if (val === "false" || val === false) return false;
  return undefined;
};

/**
 * 📝 Create Admin Log
 */
const createAdminLog = async (
  adminId,
  action,
  targetId = null,
  metadata = null,
) => {
  return prisma.adminLog.create({
    data: {
      admin_id: adminId,
      action,
      target_id: targetId,
      metadata,
    },
  });
};

/**
 * 🚗 Get Drivers (Paginated + Safe Filtering)
 */
export const getDriversService = async (query) => {
  const page = parseNumber(query.page, 1);
  const limit = parseNumber(query.limit, 10);

  const vehicleType = query.vehicleType;
  const verified = parseBoolean(query.verified);

  const skip = (page - 1) * limit;

  const where = {};

  if (vehicleType) {
    where.vehicle_type = vehicleType;
  }

  if (verified !== undefined) {
    where.is_verified = verified;
  }

  const [drivers, totalCount] = await Promise.all([
    prisma.driverProfile.findMany({
      where,
      skip,
      take: limit,
      include: {
        user: {
          select: {
            id: true,
            phone_number: true,
            email: true,
            created_at: true,
          },
        },
        subscriptions: {
          orderBy: { created_at: "desc" },
          take: 1,
        },
      },
      orderBy: { created_at: "desc" },
    }),
    prisma.driverProfile.count({ where }),
  ]);

  return {
    drivers,
    pagination: {
      totalItems: totalCount,
      totalPages: Math.ceil(totalCount / limit),
      currentPage: page,
      limit,
    },
  };
};

/**
 * ✅ Verify Driver
 */
export const verifyDriverService = async (adminId, driverId) => {
  const driver = await prisma.driverProfile.update({
    where: { id: driverId },
    data: { is_verified: true },
  });

  await createAdminLog(adminId, "VERIFY_DRIVER", driverId);
  return driver;
};

/**
 * 🚫 Block Driver (Safe)
 */
export const blockDriverService = async (adminId, driverId) => {
  const [driver] = await prisma.$transaction([
    prisma.driverProfile.update({
      where: { id: driverId },
      data: { is_verified: false },
    }),

    prisma.driverState.updateMany({
      where: { driver_id: driverId },
      data: { is_online: false },
    }),
  ]);

  await createAdminLog(adminId, "BLOCK_DRIVER", driverId);
  return driver;
};

/**
 * 📊 Dashboard Stats
 */
export const getDashboardStatsService = async () => {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [riders, drivers, activeDrivers, ridesToday] = await Promise.all([
    prisma.user.count({ where: { role: "RIDER" } }),
    prisma.driverProfile.count(),
    prisma.driverState.count({ where: { is_online: true } }),
    prisma.rideRequest.count({
      where: { created_at: { gte: startOfDay } },
    }),
  ]);

  return { riders, drivers, activeDrivers, ridesToday };
};

/**
 * 👥 Get Riders
 */
export const getRidersService = async (query) => {
  const page = parseNumber(query.page, 1);
  const limit = parseNumber(query.limit, 10);

  const skip = (page - 1) * limit;

  const [riders, totalCount] = await Promise.all([
    prisma.user.findMany({
      where: { role: "RIDER" },
      skip,
      take: limit,
      select: {
        id: true,
        phone_number: true,
        email: true,
        created_at: true,
      },
      orderBy: { created_at: "desc" },
    }),
    prisma.user.count({ where: { role: "RIDER" } }),
  ]);

  return {
    riders,
    pagination: {
      totalItems: totalCount,
      totalPages: Math.ceil(totalCount / limit),
      currentPage: page,
      limit,
    },
  };
};

/**
 * 🚕 Get Rides
 */
export const getRidesService = async (query) => {
  const page = parseNumber(query.page, 1);
  const limit = parseNumber(query.limit, 10);

  const skip = (page - 1) * limit;
  const where = {};

  if (query.status) {
    where.status = query.status;
  }

  const [rides, totalCount] = await Promise.all([
    prisma.rideRequest.findMany({
      where,
      skip,
      take: limit,
      include: {
        rider: {
          select: { phone_number: true },
        },
        assigned_driver: {
          select: {
            user: { select: { phone_number: true } },
          },
        },
      },
      orderBy: { created_at: "desc" },
    }),
    prisma.rideRequest.count({ where }),
  ]);

  return {
    rides,
    pagination: {
      totalItems: totalCount,
      totalPages: Math.ceil(totalCount / limit),
      currentPage: page,
      limit,
    },
  };
};

/**
 * 💳 Get Subscriptions (FIXED RELATION)
 */
export const getSubscriptionsService = async (query) => {
  const page = parseNumber(query.page, 1);
  const limit = parseNumber(query.limit, 10);

  const skip = (page - 1) * limit;

  const [subscriptions, totalCount] = await Promise.all([
    prisma.subscription.findMany({
      skip,
      take: limit,
      include: {
        profile: {
          include: {
            user: { select: { phone_number: true } },
          },
        },
      },
      orderBy: { created_at: "desc" },
    }),
    prisma.subscription.count(),
  ]);

  return {
    subscriptions,
    pagination: {
      totalItems: totalCount,
      totalPages: Math.ceil(totalCount / limit),
      currentPage: page,
      limit,
    },
  };
};

/**
 * 🔄 Update Subscription
 */
export const updateSubscriptionService = async (id, data) => {
  return prisma.subscription.update({
    where: { id },
    data,
  });
};
