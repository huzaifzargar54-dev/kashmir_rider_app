import * as driverService from "./driver.service.js";
import { sendSuccess } from "../../common/utils/response.js";

export const updateLocation = async (req, res, next) => {
  try {
    const { lat, lng } = req.body;
    const userId = req.user.id;
    await driverService.updateLocation(userId, lat, lng);
    sendSuccess(res, { lat, lng }, "Location updated successfully", 200);
  } catch (error) {
    next(error);
  }
};

export const toggleStatus = async (req, res, next) => {
  try {
    const { isOnline } = req.body;
    const userId = req.user.id;
    const state = await driverService.toggleOnlineStatus(userId, isOnline);
    sendSuccess(res, { isOnline: state.is_online }, "Status updated", 200);
  } catch (error) {
    next(error);
  }
};
