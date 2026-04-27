import { loginSchema } from "./auth.schema.js";
import { loginService } from "./auth.service.js";
import { sendSuccess } from "../../common/utils/response.js";

export const loginController = async (req, res, next) => {
  try {
    const { phoneNumber, role, vehicleNumber } = req.body;

    console.log("SUCCESSFULLY REACHED CONTROLLER:", phoneNumber, role);
    const result = await loginService({ phoneNumber, role, vehicleNumber });
    sendSuccess(res, result, "Login successful", 200);
  } catch (error) {
    next(error);
  }
};
