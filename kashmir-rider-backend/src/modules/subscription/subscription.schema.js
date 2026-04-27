import { z } from "zod";
import { PlanType } from "@prisma/client";

// 1. When the driver clicks "Buy Daily Pass" or "Buy Monthly Pass"
export const createSubscriptionSchema = z.object({
  body: z.object({
    plan_type: z.nativeEnum(PlanType, {
      errorMap: () => ({
        message: "Plan type must be exactly DAILY or MONTHLY",
      }),
    }),
  }),
});

// 2. When Razorpay succeeds, the frontend sends these IDs back to us to verify
export const verifyPaymentSchema = z.object({
  body: z.object({
    razorpay_order_id: z.string({
      required_error: "Razorpay Order ID is required",
    }),
    razorpay_payment_id: z.string({
      required_error: "Razorpay Payment ID is required",
    }),
    razorpay_signature: z.string({
      required_error:
        "Razorpay Signature is required for security verification",
    }),
  }),
});
