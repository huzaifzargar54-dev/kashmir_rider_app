import { api } from "./axios";

/**
 * 🔹 RIDER: Create a new ride request (Triggers PostGIS search)
 * @param {Object} data - { pickupLat, pickupLng, dropoffText, seatsRequired, vehicleType }
 */
export const createRideRequest = async (data) => {
  const res = await api.post("/rides/requests", data);
  return res.data;
};

/**
 * 🔹 DRIVER: Accept an incoming ride request (Race Condition Atomic Lock)
 * @param {string} rideId - The UUID of the ride
 */
export const acceptRide = async (rideId) => {
  const res = await api.post(`/rides/${rideId}/accept`);
  return res.data;
};

/**
 * 🔹 DRIVER: Start the ride by verifying the Rider's PIN
 * @param {string} rideId - The UUID of the ride
 * @param {string} otp - The 4-digit PIN provided by the rider
 */
export const startRide = async (rideId, otp) => {
  const res = await api.post(`/rides/${rideId}/start`, { otp });
  return res.data;
};

/**
 * 🔹 DRIVER: Complete the ride (Zero-Commission drop-off)
 * @param {string} rideId - The UUID of the ride
 */
export const completeRide = async (rideId) => {
  const res = await api.post(`/rides/${rideId}/complete`);
  return res.data;
};
