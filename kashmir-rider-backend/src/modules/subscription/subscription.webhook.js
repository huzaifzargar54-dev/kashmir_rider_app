import crypto from "crypto";
import prisma from "../../infrastructure/prisma/client.js";
import { env } from "../../config/env.js";
import { logger } from "../../infrastructure/logger/pino.js";

export const handleWebhook = async (req, res) => {
  try {
    const secret = env.RAZORPAY_WEBHOOK_SECRET; // Ensure this is in your env.js!
    const signature = req.headers["x-razorpay-signature"];

    // ⚡ PRO MOVE: Razorpay provides a built-in utility for this, but if using crypto,
    // it is highly recommended to use the raw body buffer if possible.
    // Assuming express.json() is used, this is the safest stringify approach:
    const expected = crypto
      .createHmac("sha256", secret)
      .update(JSON.stringify(req.body))
      .digest("hex");

    if (expected !== signature) {
      logger.warn(
        { ip: req.ip },
        "🚨 Invalid Razorpay webhook signature detected",
      );
      return res.status(400).send("Invalid signature");
    }

    const { event, payload } = req.body;

    if (event === "payment.captured") {
      const payment = payload.payment.entity;

      await prisma.subscription.updateMany({
        where: { razorpay_order_id: payment.order_id },
        data: {
          razorpay_payment_id: payment.id,
          status: "ACTIVE",
        },
      });

      logger.info(
        { orderId: payment.order_id },
        "✅ Webhook: Payment Captured & Sub Activated",
      );
    }

    if (event === "payment.failed") {
      const payment = payload.payment.entity;

      await prisma.subscription.updateMany({
        where: { razorpay_order_id: payment.order_id },
        data: { status: "EXPIRED" },
      });

      logger.info({ orderId: payment.order_id }, "❌ Webhook: Payment Failed");
    }

    // Always return 200 OK so Razorpay knows we received it
    return res.status(200).json({ received: true });
  } catch (error) {
    logger.error({ err: error }, "💥 Webhook processing failed");
    // Return 500 so Razorpay knows to retry this event later
    return res.status(500).send("Internal Server Error");
  }
};
