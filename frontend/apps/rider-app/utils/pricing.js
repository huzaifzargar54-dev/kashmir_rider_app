const VEHICLE_RATES = {
  E_RICKSHAW: { base: 12, margin: 20, name: "E-Rickshaw", seats: 4 },
  E_AUTO: { base: 15, margin: 30, name: "E-Auto", seats: 3 },
  AUTO: { base: 18, margin: 40, name: "Auto", seats: 3 },
};

// Same Haversine formula from your backend
export const calculateDistanceKm = (lat1, lon1, lat2, lon2) => {
  if (!lat1 || !lon1 || !lat2 || !lon2) return 0;
  const R = 6371;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c * 1.3; // 1.3 road curve multiplier
};

export const getLiveFareEstimate = (distanceKm, vehicleType) => {
  if (distanceKm === 0) return null;
  const config = VEHICLE_RATES[vehicleType];
  const priceMin = Math.round(distanceKm * config.base);
  const priceMax = priceMin + config.margin;
  return { min: priceMin, max: priceMax };
};

export const VEHICLE_TYPES = Object.keys(VEHICLE_RATES).map((key) => ({
  id: key,
  ...VEHICLE_RATES[key],
}));
