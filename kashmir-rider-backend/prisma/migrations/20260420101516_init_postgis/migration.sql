-- CreateExtension
CREATE EXTENSION IF NOT EXISTS "postgis";

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('RIDER', 'DRIVER', 'ADMIN');

-- CreateEnum
CREATE TYPE "VehicleType" AS ENUM ('E_RICKSHAW', 'E_AUTO', 'AUTO');

-- CreateEnum
CREATE TYPE "SubStatus" AS ENUM ('ACTIVE', 'EXPIRED', 'GRACE');

-- CreateEnum
CREATE TYPE "PlanType" AS ENUM ('MONTHLY', 'DAILY');

-- CreateEnum
CREATE TYPE "RideStatus" AS ENUM ('SEARCHING', 'DRIVER_ASSIGNED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "OfferStatus" AS ENUM ('PENDING', 'ACCEPTED', 'REJECTED', 'EXPIRED');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "phone_number" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'RIDER',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DriverProfile" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "vehicle_number" TEXT NOT NULL,
    "vehicle_type" "VehicleType" NOT NULL,
    "is_verified" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DriverProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DriverState" (
    "driver_id" TEXT NOT NULL,
    "is_online" BOOLEAN NOT NULL DEFAULT false,
    "current_location" geometry(Point, 4326),
    "last_seen_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DriverState_pkey" PRIMARY KEY ("driver_id")
);

-- CreateTable
CREATE TABLE "Subscription" (
    "id" TEXT NOT NULL,
    "driver_id" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "status" "SubStatus" NOT NULL DEFAULT 'ACTIVE',
    "plan_type" "PlanType" NOT NULL DEFAULT 'MONTHLY',
    "valid_from" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "valid_to" TIMESTAMP(3) NOT NULL,
    "payment_id" TEXT,

    CONSTRAINT "Subscription_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RideRequest" (
    "id" TEXT NOT NULL,
    "rider_id" TEXT NOT NULL,
    "pickup_point" geometry(Point, 4326) NOT NULL,
    "dropoff_text" TEXT NOT NULL,
    "seats_required" INTEGER NOT NULL,
    "preferred_vehicle_type" "VehicleType",
    "price_min" INTEGER NOT NULL,
    "price_max" INTEGER NOT NULL,
    "status" "RideStatus" NOT NULL DEFAULT 'SEARCHING',
    "assigned_driver_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RideRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DriverOffer" (
    "id" TEXT NOT NULL,
    "ride_request_id" TEXT NOT NULL,
    "driver_id" TEXT NOT NULL,
    "distance_to_pickup" DOUBLE PRECISION NOT NULL,
    "status" "OfferStatus" NOT NULL DEFAULT 'PENDING',
    "viewed_at" TIMESTAMP(3),
    "responded_at" TIMESTAMP(3),

    CONSTRAINT "DriverOffer_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_phone_number_key" ON "User"("phone_number");

-- CreateIndex
CREATE INDEX "User_phone_number_idx" ON "User"("phone_number");

-- CreateIndex
CREATE UNIQUE INDEX "DriverProfile_user_id_key" ON "DriverProfile"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "DriverProfile_vehicle_number_key" ON "DriverProfile"("vehicle_number");

-- CreateIndex
CREATE INDEX "DriverProfile_is_verified_idx" ON "DriverProfile"("is_verified");

-- CreateIndex
CREATE INDEX "DriverProfile_vehicle_type_idx" ON "DriverProfile"("vehicle_type");

-- CreateIndex
CREATE INDEX "DriverState_is_online_idx" ON "DriverState"("is_online");

-- CreateIndex
CREATE INDEX "DriverState_last_seen_at_idx" ON "DriverState"("last_seen_at");

-- CreateIndex
CREATE INDEX "Subscription_driver_id_idx" ON "Subscription"("driver_id");

-- CreateIndex
CREATE INDEX "Subscription_status_idx" ON "Subscription"("status");

-- CreateIndex
CREATE INDEX "Subscription_valid_to_idx" ON "Subscription"("valid_to");

-- CreateIndex
CREATE INDEX "RideRequest_status_idx" ON "RideRequest"("status");

-- CreateIndex
CREATE INDEX "RideRequest_created_at_idx" ON "RideRequest"("created_at");

-- CreateIndex
CREATE INDEX "RideRequest_preferred_vehicle_type_idx" ON "RideRequest"("preferred_vehicle_type");

-- CreateIndex
CREATE INDEX "DriverOffer_driver_id_idx" ON "DriverOffer"("driver_id");

-- CreateIndex
CREATE INDEX "DriverOffer_status_idx" ON "DriverOffer"("status");

-- CreateIndex
CREATE UNIQUE INDEX "DriverOffer_ride_request_id_driver_id_key" ON "DriverOffer"("ride_request_id", "driver_id");

-- AddForeignKey
ALTER TABLE "DriverProfile" ADD CONSTRAINT "DriverProfile_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DriverState" ADD CONSTRAINT "DriverState_driver_id_fkey" FOREIGN KEY ("driver_id") REFERENCES "DriverProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Subscription" ADD CONSTRAINT "Subscription_driver_id_fkey" FOREIGN KEY ("driver_id") REFERENCES "DriverProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RideRequest" ADD CONSTRAINT "RideRequest_rider_id_fkey" FOREIGN KEY ("rider_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RideRequest" ADD CONSTRAINT "RideRequest_assigned_driver_id_fkey" FOREIGN KEY ("assigned_driver_id") REFERENCES "DriverProfile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DriverOffer" ADD CONSTRAINT "DriverOffer_ride_request_id_fkey" FOREIGN KEY ("ride_request_id") REFERENCES "RideRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DriverOffer" ADD CONSTRAINT "DriverOffer_driver_id_fkey" FOREIGN KEY ("driver_id") REFERENCES "DriverProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
