import { isSubscriptionActive } from "../../modules/subscription/subscription.service.js";
import { AppError } from "./error.middleware.js";

export const requireActiveSubscription = async (req, res, next) => {
  try {
    // 1. We use the base User ID from the JWT
    const userId = req.user.id;

    // 2. Check subscription status (Service handles finding the DriverProfile)
    const isActive = await isSubscriptionActive(userId);

    // 3. Block access if expired
    if (!isActive) {
      throw new AppError(
        "Your subscription has expired. Please renew to continue accepting rides.",
        403,
      );
    }

    next();
  } catch (err) {
    next(err);
  }
};
