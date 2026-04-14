import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pkg from "pg";
import { env } from "./config.js";
import { logger } from "./logger.js";

const { Pool } = pkg;

const pool = new Pool({ connectionString: env.DATABASE_URL, max: 20 });
const adapter = new PrismaPg(pool);

export const prisma = new PrismaClient({ adapter });

export async function shutdownDb() {
  try {
    await prisma.$disconnect();
  } catch {
    // ignore
  }
  try {
    await pool.end();
  } catch (e) {
    logger.warn({ err: e }, "Error closing pg pool");
  }
}

