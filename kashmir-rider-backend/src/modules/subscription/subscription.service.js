import crypto from "crypto";
import prisma from "../../infrastructure/prisma/client.js";
import { razorpay } from "../../config/razorpay.js";
import { env } from "../../config/env.js";
import { AppError } from "../../common/middleware/error.middleware.js";

// We use Paise (integers) to avoid floating point math errors
const PLAN_PRICING = {
  MONTHLY: 49900, // ₹499.00
  DAILY: 2000, // ₹20.00
};

/**
 * 🔹 Internal Helper: Get Driver ID from User ID
 */
const getDriverId = async (userId) => {
  const profile = await prisma.driverProfile.findUnique({
    where: { user_id: userId },
    select: { id: true },
  });
  if (!profile) throw new AppError("Driver profile not found.", 404);
  return profile.id;
};

/**
 * 🔹 Create Razorpay Order
 */
export const createOrder = async (userId, planType) => {
  const driverId = await getDriverId(userId);
  const amount = PLAN_PRICING[planType];

  const order = await razorpay.orders.create({
    amount,
    currency: "INR",
    receipt: `sub_${driverId}_${Date.now()}`,
  });

  return {
    orderId: order.id,
    amount,
    currency: "INR",
  };
};

/**
 * 🔹 Verify Payment & Activate Plan
 */
export const verifyPayment = async (userId, payload) => {
  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    planType,
  } = payload;
  const driverId = await getDriverId(userId);

  // 1. Cryptographic Security Check
  const body = `${razorpay_order_id}|${razorpay_payment_id}`;
  const expectedSignature = crypto
    .createHmac("sha256", env.RAZORPAY_KEY_SECRET) // Uses our validated env object!
    .update(body)
    .digest("hex");

  if (expectedSignature !== razorpay_signature) {
    throw new AppError("Payment verification failed. Invalid signature.", 400);
  }

  // 2. Calculate Expiry
  const durationDays = planType === "MONTHLY" ? 30 : 1;
  const now = new Date();
  const validTo = new Date();
  validTo.setDate(now.getDate() + durationDays);

  // 3. Database Transaction (Idempotent)
  return await prisma.$transaction(async (tx) => {
    // Check if this payment was already processed (prevents double-crediting)
    const existing = await tx.subscription.findUnique({
      where: { razorpay_payment_id },
    });

    if (existing) return existing;

    // Create the active subscription
    return await tx.subscription.create({
      data: {
        driver_id: driverId,
        amount: PLAN_PRICING[planType] / 100, // Storing in DB as standard float/rupees (optional, up to you)
        plan_type: planType,
        status: "ACTIVE",
        valid_from: now,
        valid_to: validTo,
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
      },
    });
  });
};

/**
 * 🔹 Get Full Subscription Status (The Source of Truth)
 * Handles all the complex time math and grace period logic.
 */
export const getSubscriptionStatus = async (userId) => {
  const driverId = await getDriverId(userId);

  const sub = await prisma.subscription.findFirst({
    where: { driver_id: driverId },
    orderBy: { valid_to: "desc" },
  });

  if (!sub) {
    return {
      status: "NONE",
      isActive: false,
    };
  }

  const now = new Date();
  const GRACE_HOURS = 6; // Centralized here! Change it once, changes everywhere.
  const graceEnd = new Date(sub.valid_to);
  graceEnd.setHours(graceEnd.getHours() + GRACE_HOURS);

  let status = "EXPIRED";
  let isActive = false;

  if (sub.valid_to >= now) {
    status = "ACTIVE";
    isActive = true;
  } else if (graceEnd >= now) {
    status = "GRACE";
    isActive = true;
  }

  const timeLeftMs = sub.valid_to - now;

  return {
    status,
    isActive,
    planType: sub.plan_type,
    validFrom: sub.valid_from,
    validTo: sub.valid_to,
    timeLeftMs: Math.max(0, timeLeftMs),
  };
};

/**
 * 🔹 Check Active Subscription (Used strictly by our Middleware)
 * ⚡ OPTIMIZED: It now just wraps the function above so we never duplicate logic.
 */
export const isSubscriptionActive = async (userId) => {
  const statusObject = await getSubscriptionStatus(userId);
  return statusObject.isActive;
};
