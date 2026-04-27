import { z } from "zod";

// Add this to admin.schema.js
export const adminLoginSchema = z.object({
  body: z.object({
    email: z.string().email({ message: "Invalid email address" }),
    password: z
      .string()
      .min(6, { message: "Password must be at least 6 characters" }),
  }),
});

// 1. Validates the URL parameters (e.g., /api/v1/admin/drivers/:id/verify)
export const driverIdParamSchema = z.object({
  params: z.object({
    id: z.string().cuid({ message: "Invalid Driver ID format" }),
  }),
});

// 2. Validates and coerces the query string (e.g., ?page=1&limit=10&vehicleType=AUTO)
export const driverQuerySchema = z.object({
  query: z.object({
    // Transforms the string "true"/"false" into a native boolean for Prisma
    verified: z
      .enum(["true", "false"])
      .optional()
      .transform((val) => val === "true"),

    // 🚀 NEW: Ensure only valid vehicle types can be searched
    vehicleType: z
      .enum(["E_RICKSHAW", "E_AUTO", "AUTO"]) // Update these to match your exact Prisma Enums
      .optional(),

    // Coerces string numbers to integers and sets safe pagination defaults
    page: z.coerce.number().min(1).default(1),
    limit: z.coerce.number().min(1).max(100).default(10),
  }),
});
// Generic Pagination Schema (Can be used for Riders and Subscriptions)
export const paginationQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().min(1).default(1),
    limit: z.coerce.number().min(1).max(100).default(10),
  }),
});

// Rides Query Schema (Includes Status Filter)
export const rideQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().min(1).default(1),
    limit: z.coerce.number().min(1).max(100).default(10),
    status: z
      .enum(["SEARCHING", "ACCEPTED", "IN_PROGRESS", "COMPLETED", "CANCELLED"])
      .optional(),
  }),
});

// Update Subscription Body Schema
export const updateSubscriptionSchema = z.object({
  params: z.object({ id: z.string().cuid() }),
  body: z.object({
    status: z.enum(["ACTIVE", "EXPIRED", "CANCELLED"]),
    // Add other editable fields here if necessary
  }),
});
