import dotenv from "dotenv";
import { z } from "zod";

// Load environment variables from .env file
dotenv.config();

// 1. Define the strict schema for your environment variables
const envSchema = z.object({
  PORT: z.string().default("5000"),
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  DATABASE_URL: z.string().url({
    message: "DATABASE_URL must be a valid PostgreSQL connection string",
  }),

  JWT_SECRET: z
    .string()
    .min(10, { message: "JWT Secret must be at least 10 chars" }),
  RAZORPAY_KEY_ID: z.string().min(1),
  RAZORPAY_KEY_SECRET: z.string().min(1),
  RAZORPAY_WEBHOOK_SECRET: z.string().min(1),
  MAPBOX_ACCESS_TOKEN: z.string().min(1),
});

// 2. Parse and validate the process.env object
const _env = envSchema.safeParse(process.env);

// 3. Fail Fast: If validation fails, log the exact missing variables and kill the app
if (!_env.success) {
  console.error("❌ Invalid or missing environment variables:");
  // This will print exactly which variables are missing or formatted wrong
  console.error(JSON.stringify(_env.error.format(), null, 2));
  process.exit(1);
}

// 4. Export the validated object
export const env = _env.data;
