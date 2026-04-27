import { useEffect, useState } from "react";

/**
 * Calculate distance between two coordinates using Haversine formula
 */
export const getDistanceMeters = (
  from: { lat: number; lng: number },
  to: { lat: number; lng: number },
) => {
  const R = 6371000; // Earth's radius in meters
  const dLat = ((to.lat - from.lat) * Math.PI) / 180;
  const dLng = ((to.lng - from.lng) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((from.lat * Math.PI) / 180) *
      Math.cos((to.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in meters
};

/**
 * Hook to defer state resolution with a delay
 * Useful for avoiding race conditions and ensuring data is ready
 */
export const useDeferredReady = (isReady: boolean, delayMs: number = 300) => {
  const [deferred, setDeferred] = useState(false);

  useEffect(() => {
    if (!isReady) {
      setDeferred(false);
      return;
    }

    const timer = setTimeout(() => {
      setDeferred(true);
    }, delayMs);

    return () => clearTimeout(timer);
  }, [isReady, delayMs]);

  return deferred;
};

/**
 * Format currency for display
 */
export const formatCurrency = (paise: number, currency = "INR") => {
  const rupees = paise / 100;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: currency,
  }).format(rupees);
};

/**
 * Format distance
 */
export const formatDistance = (meters: number) => {
  if (meters < 1000) {
    return `${Math.round(meters)}m`;
  }
  return `${(meters / 1000).toFixed(1)}km`;
};

/**
 * Format phone number
 */
export const formatPhoneNumber = (phone: string) => {
  const cleaned = phone.replace(/\D/g, "");
  return cleaned.slice(-10); // Last 10 digits for Indian numbers
};

/**
 * Validate coordinates
 */
export const isValidCoordinates = (lat: number, lng: number) => {
  return lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
};

/**
 * Calculate bearing between two points
 */
export const calculateBearing = (
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
) => {
  const dLng = lng2 - lng1;
  const y = Math.sin(dLng) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  return (Math.atan2(y, x) * 180) / Math.PI;
};

export default {
  useDeferredReady,
  formatCurrency,
  formatDistance,
  formatPhoneNumber,
  isValidCoordinates,
  calculateBearing,
};
