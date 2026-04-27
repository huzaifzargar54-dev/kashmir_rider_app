/**
 * 🔹 Driver Accept Ride (Atomic Safe)
 */
import prisma from "../../infrastructure/prisma/client.js";
import { Prisma } from "@prisma/client";
import * as socketService from "../../infrastructure/socket/socket.service.js";
import { AppError } from "../../common/middleware/error.middleware.js";

/**
 * 🔹 Vehicle Pricing Config
 */
const VEHICLE_RATES = {
  E_RICKSHAW: { base: 12, margin: 20 },
  E_AUTO: { base: 15, margin: 30 },
  AUTO: { base: 18, margin: 40 },
};

/**
 * 🔹 Math: Calculate Straight-Line Distance + 30% Road Wiggle Room
 */
const calculateEstimatedDistance = (lat1, lon1, lat2, lon2) => {
  if (!lat1 || !lon1 || !lat2 || !lon2) return 3; // Fallback to 3km
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const straightLineKm = R * c;

  return straightLineKm * 1.3; // Multiply by 1.3 to estimate actual road curves!
};

/**
 * 🔹 Calculate Price Range (Paise)
 */
export const calculatePriceRange = (distanceKm, vehicleType) => {
  const config = VEHICLE_RATES[vehicleType] || VEHICLE_RATES.E_RICKSHAW;
  const priceMinRupees = Math.round(distanceKm * config.base);
  const priceMaxRupees = priceMinRupees + config.margin;

  return {
    priceMin: priceMinRupees * 100,
    priceMax: priceMaxRupees * 100,
  };
};

/**
 * 🔹 Create Ride Request & Discover Drivers
 */
export const createRideRequest = async ({
  riderId,
  pickupLat,
  pickupLng,
  dropoffLat,
  dropoffLng,
  dropoffText,
  seatsRequired,
  vehicleType,
  radius = 3000,
}) => {
  const estimatedDistanceKm = calculateEstimatedDistance(
    pickupLat,
    pickupLng,
    dropoffLat,
    dropoffLng,
  );

  const { priceMin, priceMax } = calculatePriceRange(
    estimatedDistanceKm,
    vehicleType,
  );

  const pointWKT = `POINT(${parseFloat(pickupLng)} ${parseFloat(pickupLat)})`;

  // 🚨 FIXED: Removed OTP column and value
  const rides = await prisma.$queryRaw(
    Prisma.sql`
  INSERT INTO "RideRequest" (
    id,
    rider_id,
    pickup_point,
    dropoff_text,
    seats_required,
    price_min,
    price_max,
    status,
    created_at,
    updated_at
  )
  VALUES (
    gen_random_uuid()::text,
    ${riderId},
    ST_SetSRID(ST_MakePoint(${pickupLng}::float, ${pickupLat}::float), 4326),
    ${dropoffText},
    ${seatsRequired},
    ${priceMin},
    ${priceMax},
    'SEARCHING',
    NOW(),
    NOW()
  )
  RETURNING *;
`,
  );
  const ride = rides[0];

  const drivers = await prisma.$queryRaw(
    Prisma.sql`
    SELECT 
      dp.id as "driverId",
      u.phone_number as "phoneNumber",
      dp.vehicle_type as "vehicleType",
      ROUND(ST_DistanceSphere(
        ds.current_location,
        ST_SetSRID(ST_MakePoint(${pickupLng}::float, ${pickupLat}::float), 4326)
      )) as distance_meters
    FROM "DriverState" ds
    JOIN "DriverProfile" dp ON dp.id = ds.driver_id
    JOIN "User" u ON u.id = dp.user_id
    WHERE 
      ds.is_online = true
      AND dp.is_verified = true
      AND ST_DWithin(
        ds.current_location::geography,
        ST_SetSRID(ST_MakePoint(${pickupLng}::float, ${pickupLat}::float), 4326)::geography,
        ${radius}
      )
      AND ds.last_seen_at > NOW() - INTERVAL '3 minutes'
      AND NOT EXISTS (
        SELECT 1 FROM "DriverOffer" offr
        WHERE offr.driver_id = dp.id
        AND offr.ride_request_id = ${ride.id}
      )
    ORDER BY distance_meters ASC
    LIMIT 10;
`,
  );

  console.log(`🚕 DRIVERS FOUND: ${drivers.length} for Ride ${ride.id}`);

  if (drivers.length > 0) {
    await prisma.driverOffer.createMany({
      data: drivers.map((d) => ({
        ride_request_id: ride.id,
        driver_id: d.driverId,
        distance_to_pickup: d.distance_meters,
      })),
      skipDuplicates: true,
    });

    const nearestDriver = drivers[0];
    socketService.notifyDriversOfNewRide(ride, [nearestDriver]);

    console.log(`📡 SOCKET SENT: Pinged Driver ${nearestDriver.driverId}`);
  }

  return { rideRequest: ride, nearbyDrivers: drivers };
};

/**
 * 🔹 Driver Accept Ride (Atomic Safe)
 */
export const acceptRide = async (rideId, driverId) => {
  const updatedRide = await prisma.$queryRaw`
    UPDATE "RideRequest"
    SET 
      assigned_driver_id = ${driverId},
      status = 'ACCEPTED',
      updated_at = NOW()
    WHERE id = ${rideId} AND status = 'SEARCHING'
    RETURNING 
      id, rider_id, assigned_driver_id, 
      ST_X(pickup_point::geometry) AS pickup_lng,
      ST_Y(pickup_point::geometry) AS pickup_lat, 
      dropoff_text, price_min, price_max, status;
  `;

  if (!updatedRide || updatedRide.length === 0) {
    throw new AppError("Ride already taken or expired", 409);
  }

  const rideData = updatedRide[0];

  const driverProfile = await prisma.driverProfile.findUnique({
    where: { id: driverId },
    include: { user: { select: { phone_number: true } } },
  });

  if (!driverProfile) throw new AppError("Driver not found", 404);

  // 🚨 FIXED: Removed OTP from the socket payload
  socketService.notifyRiderOfMatch(rideData.rider_id, {
    rideId: rideData.id,
    driverName: "Kashmir Driver",
    vehicleNumber: driverProfile.vehicle_number,
    vehicleType: driverProfile.vehicle_type,
    phone: driverProfile.user.phone_number,
    status: rideData.status,
  });

  return rideData;
};

/**
 * 🔹 Start Ride (No OTP Required for MVP)
 */
export const startRide = async (rideId, driverId) => {
  const ride = await prisma.rideRequest.findUnique({
    where: { id: rideId },
  });

  if (!ride) throw new AppError("Ride not found", 404);
  if (ride.assigned_driver_id !== driverId)
    throw new AppError("Unauthorized", 403);
  if (ride.status !== "ACCEPTED")
    throw new AppError("Ride must be ACCEPTED to start", 400);

  const startedRide = await prisma.rideRequest.update({
    where: { id: rideId },
    data: {
      status: "IN_PROGRESS",
      updated_at: new Date(),
    },
  });

  socketService.notifyRiderOfRideUpdate(ride.rider_id, {
    rideId: ride.id,
    status: "IN_PROGRESS",
    message: "Your driver has picked you up! En route to destination.",
  });

  return startedRide;
};

/**
 * 🔹 Complete Ride (No OTP, No lifecycle complexity)
 */
export const completeRide = async (rideId, driverId) => {
  const ride = await prisma.rideRequest.findUnique({
    where: { id: rideId },
  });

  if (!ride) throw new AppError("Ride not found", 404);
  if (ride.assigned_driver_id !== driverId)
    throw new AppError("Unauthorized", 403);

  const completedRide = await prisma.rideRequest.update({
    where: { id: rideId },
    data: {
      status: "COMPLETED",
      completed_at: new Date(),
    },
  });

  socketService.notifyRiderOfRideUpdate(ride.rider_id, {
    rideId: ride.id,
    status: "COMPLETED",
    message: "Ride completed. Pay driver directly.",
    finalPriceRange: {
      min: ride.price_min,
      max: ride.price_max,
    },
  });

  return completedRide;
};

export const cancelRide = async (rideId, riderId) => {
  const cancelledRide = await prisma.$queryRaw`
    UPDATE "RideRequest"
    SET status = 'CANCELLED', updated_at = NOW()
    WHERE id = ${rideId} AND rider_id = ${riderId}
    RETURNING id, assigned_driver_id;
  `;

  if (!cancelledRide || cancelledRide.length === 0) {
    throw new AppError("Ride not found or cannot be cancelled.", 404);
  }

  const ride = cancelledRide[0];

  if (ride.assigned_driver_id) {
    socketService.notifyDriverOfCancel(ride.assigned_driver_id, {
      rideId: ride.id,
      message: "Rider cancelled the trip.",
    });
  }

  return ride;
};
