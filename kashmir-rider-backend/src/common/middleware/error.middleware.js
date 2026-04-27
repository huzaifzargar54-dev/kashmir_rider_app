import { ZodError } from "zod";
import pkg from "@prisma/client";
import { logger } from "../../infrastructure/logger/pino.js";

/**
 * 1. Standard AppError Class
 * Use this inside your services to throw predictable errors.
 * Example: throw new AppError("Driver not found", 404);
 */
const { Prisma } = pkg;

export class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true; // Tells the error handler this was expected, not a system crash
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * 2. 404 Not Found Handler
 * Placed in app.js right before the global error handler to catch bad routes.
 */
export const notFoundHandler = (req, res, next) => {
  const error = new AppError(
    `Route Not Found: ${req.method} ${req.originalUrl}`,
    404,
  );
  next(error);
};

/**
 * 3. Global Error Handling Middleware
 * MUST be the last middleware in app.js
 */
export const errorHandler = (err, req, res, next) => {
  // Default values
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";
  let errors = null;

  /**
   * ✅ Zod Validation Error
   */
  /**
   * ✅ Zod Validation Error (Bulletproofed)
   */
  if (err instanceof ZodError || err.name === "ZodError") {
    statusCode = 400;
    message = "Validation failed";

    // Safely grab the array, whether Zod called it 'errors' or 'issues', or fallback to empty array
    const zodErrors = err.errors || err.issues || [];

    errors = zodErrors.map((e) => ({
      // Safely join the path if it exists, otherwise default to "input"
      field: e.path ? e.path.join(".") : "input",
      message: e.message || "Invalid value",
    }));
  } else if (err instanceof Prisma.PrismaClientKnownRequestError) {
    /**
     * ✅ Prisma Known Errors
     */
    statusCode = 400;
    // Unique constraint violation
    if (err.code === "P2002") {
      // Prisma targets can sometimes be arrays, so we safely format them
      const target = Array.isArray(err.meta?.target)
        ? err.meta.target.join(", ")
        : err.meta?.target;
      message = `Duplicate value entered for field: ${target}`;
    }
    // Record not found
    else if (err.code === "P2025") {
      statusCode = 404; // 404 is better for "Not Found" than 400
      message = "Requested record was not found in the database";
    }
  } else if (err instanceof Prisma.PrismaClientValidationError) {
    /**
     * ✅ Prisma Validation Error
     */
    statusCode = 400;
    message = "Invalid database query or mismatched data types";
  } else if (err.name === "JsonWebTokenError") {
    /**
     * ✅ JWT Errors
     */
    statusCode = 401;
    message = "Invalid token. Please log in again.";
  } else if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Your token has expired. Please log in again.";
  } else if (err.isOperational) {
    /**
     * ✅ Custom AppError
     */
    statusCode = err.statusCode;
    message = err.message;
  }

  /**
   * 🔐 Production Safety & High-Performance Logging
   */
  if (statusCode >= 500) {
    // Only log actual system crashes as "errors" in Pino.
    // We don't need to log 400 Validation errors as system failures.
    logger.error(
      { err, path: req.originalUrl, method: req.method },
      "💥 UNEXPECTED SERVER ERROR",
    );

    if (process.env.NODE_ENV === "production") {
      message = "Something went wrong on our end. Please try again later.";
    }
  }

  return res.status(statusCode).json({
    success: false,
    message,
    ...(errors && { errors }),
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
};
