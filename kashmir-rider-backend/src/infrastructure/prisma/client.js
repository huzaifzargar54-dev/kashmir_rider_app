import pkg from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { logger } from "../logger/pino.js";
import { env } from "../../config/env.js";

const { PrismaClient } = pkg;
const globalForPrisma = globalThis;
const adapter = new PrismaNeon({
  connectionString: env.DATABASE_URL,
});

const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    adapter,
    log: [
      { emit: "event", level: "query" },
      { emit: "event", level: "error" },
      { emit: "event", level: "warn" },
      { emit: "event", level: "info" },
    ],
  });

if (env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

prisma.$on("query", (e) => {
  if (env.NODE_ENV === "development") {
    logger.debug({ duration: `${e.duration}ms` }, `📦 DB Query: ${e.query}`);
  }
});

prisma.$on("error", (e) => {
  logger.error({ target: e.target }, `💥 Prisma Error: ${e.message}`);
});

prisma.$on("warn", (e) => {
  logger.warn(`⚠️ Prisma Warning: ${e.message}`);
});

prisma.$on("info", (e) => {
  logger.info(`ℹ Prisma Info: ${e.message}`);
});

export default prisma;
