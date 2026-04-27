import {
  getDriversService,
  verifyDriverService,
  blockDriverService,
  getDashboardStatsService,
  getRidersService,
  getRidesService,
  getSubscriptionsService,
  updateSubscriptionService,
} from "./admin.service.js";

import { sendSuccess } from "../../common/utils/response.js";
import { adminLogin as adminLoginService } from "./adminAuth.service.js";

/**
 * 🔧 Helpers (Controller-level sanitization)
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
 * 🔐 Admin Login
 */
export const loginAdmin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const result = await adminLoginService(email, password);

    sendSuccess(res, result, "Admin logged in successfully", 200);
  } catch (err) {
    next(err);
  }
};

/**
 * 🚗 Get Drivers (FIXED: sanitize query)
 */
export const getDrivers = async (req, res, next) => {
  try {
    const query = {
      page: parseNumber(req.query.page, 1),
      limit: parseNumber(req.query.limit, 10),
      vehicleType: req.query.vehicleType || undefined,
      verified: parseBoolean(req.query.verified),
    };

    const result = await getDriversService(query);

    sendSuccess(res, result, "Drivers retrieved successfully", 200);
  } catch (err) {
    next(err);
  }
};

/**
 * ✅ Verify Driver
 */
export const verifyDriver = async (req, res, next) => {
  try {
    const driver = await verifyDriverService(req.user.id, req.params.id);

    sendSuccess(res, driver, "Driver verified successfully", 200);
  } catch (err) {
    next(err);
  }
};

/**
 * 🚫 Block Driver
 */
export const blockDriver = async (req, res, next) => {
  try {
    const driver = await blockDriverService(req.user.id, req.params.id);

    sendSuccess(res, driver, "Driver blocked and forced offline", 200);
  } catch (err) {
    next(err);
  }
};

/**
 * 📊 Dashboard Stats
 */
export const getDashboardStats = async (req, res, next) => {
  try {
    const stats = await getDashboardStatsService();

    sendSuccess(res, stats, "Dashboard stats retrieved successfully", 200);
  } catch (err) {
    next(err);
  }
};

/**
 * 👥 Get Riders (FIXED: sanitize pagination)
 */
export const getRiders = async (req, res, next) => {
  try {
    const query = {
      page: parseNumber(req.query.page, 1),
      limit: parseNumber(req.query.limit, 10),
    };

    const result = await getRidersService(query);

    sendSuccess(res, result, "Riders retrieved successfully", 200);
  } catch (err) {
    next(err);
  }
};

/**
 * 🚕 Get Rides (FIXED: sanitize query)
 */
export const getRides = async (req, res, next) => {
  try {
    const query = {
      page: parseNumber(req.query.page, 1),
      limit: parseNumber(req.query.limit, 10),
      status: req.query.status || undefined,
    };

    const result = await getRidesService(query);

    sendSuccess(res, result, "Rides retrieved successfully", 200);
  } catch (err) {
    next(err);
  }
};

/**
 * 💳 Get Subscriptions (FIXED: sanitize pagination)
 */
export const getSubscriptions = async (req, res, next) => {
  try {
    const query = {
      page: parseNumber(req.query.page, 1),
      limit: parseNumber(req.query.limit, 10),
    };

    const result = await getSubscriptionsService(query);

    sendSuccess(res, result, "Subscriptions retrieved successfully", 200);
  } catch (err) {
    next(err);
  }
};

/**
 * 🔄 Update Subscription
 */
export const updateSubscription = async (req, res, next) => {
  try {
    const result = await updateSubscriptionService(req.params.id, req.body);

    sendSuccess(res, result, "Subscription updated", 200);
  } catch (err) {
    next(err);
  }
};
