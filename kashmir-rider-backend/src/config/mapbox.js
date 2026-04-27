import { env } from "./env.js";
import { logger } from "../infrastructure/logger/pino.js";

const MAPBOX_API_URL = "https://api.mapbox.com/directions/v5/mapbox/driving";

/**
 * 🔹 Get Route and Distance from Mapbox
 * Uses the Mapbox Directions API for accurate distance calculation
 */
export const getRouteDistance = async (
  pickupLng,
  pickupLat,
  dropoffLng,
  dropoffLat,
) => {
  try {
    if (!env.MAPBOX_ACCESS_TOKEN) {
      logger.warn(
        "MAPBOX_ACCESS_TOKEN not configured, using fallback distance",
      );
      return getFallbackDistance(pickupLat, pickupLng, dropoffLat, dropoffLng);
    }

    const url = `${MAPBOX_API_URL}/${pickupLng},${pickupLat};${dropoffLng},${dropoffLat}?access_token=${env.MAPBOX_ACCESS_TOKEN}&overview=full`;

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Mapbox API error: ${response.statusText}`);
    }

    const data = await response.json();

    if (data.routes && data.routes.length > 0) {
      const distanceMeters = data.routes[0].distance;
      const distanceKm = distanceMeters / 1000;

      logger.debug({ distanceKm }, "Distance calculated from Mapbox API");

      return distanceKm;
    }

    return getFallbackDistance(pickupLat, pickupLng, dropoffLat, dropoffLng);
  } catch (err) {
    logger.error({ err }, "Error fetching route from Mapbox");
    return getFallbackDistance(pickupLat, pickupLng, dropoffLat, dropoffLng);
  }
};

/**
 * 🔹 Fallback Distance Calculation (Haversine)
 * Used when Mapbox is unavailable
 */
const getFallbackDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10; // Round to 1 decimal place
};

export default {
  getRouteDistance,
};
