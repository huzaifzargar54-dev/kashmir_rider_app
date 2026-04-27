import * as subscriptionService from "./subscription.service.js";
import { sendSuccess } from "../../common/utils/response.js";

// POST /api/v1/subscription/create-order
export const createOrder = async (req, res, next) => {
  try {
    const { plan_type } = req.body;
    const userId = req.user.id;
    const data = await subscriptionService.createOrder(userId, plan_type);
    sendSuccess(res, data, "Order created successfully", 201);
  } catch (err) {
    next(err);
  }
};

// POST /api/v1/subscription/verify
export const verifyPayment = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const subscription = await subscriptionService.verifyPayment(
      userId,
      req.body,
    );
    sendSuccess(res, subscription, "Payment verified", 200);
  } catch (err) {
    next(err);
  }
};

// GET /api/v1/subscription/status
export const getStatus = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const data = await subscriptionService.getSubscriptionStatus(userId);
    sendSuccess(res, data, "Subscription status retrieved", 200);
  } catch (err) {
    next(err);
  }
};
