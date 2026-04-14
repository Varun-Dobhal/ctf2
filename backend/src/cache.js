import Redis from "ioredis";
import { LRUCache } from "lru-cache";
import { env } from "./config.js";
import { logger } from "./logger.js";

const memory = new LRUCache({
  max: 5000,
  ttlAutopurge: true
});

let redis = null;
let redisHealthy = false;

export async function initCache() {
  if (!env.REDIS_URL) {
    logger.info("REDIS_URL not set; using in-memory cache");
    return;
  }

  try {
    redis = new Redis(env.REDIS_URL, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      enableReadyCheck: true
    });
    redis.on("error", (e) => {
      redisHealthy = false;
      logger.warn({ err: e }, "Redis error; falling back to in-memory cache");
    });
    await redis.connect();
    await redis.ping();
    redisHealthy = true;
    logger.info("Redis connected");
  } catch (e) {
    redisHealthy = false;
    redis = null;
    logger.warn({ err: e }, "Redis unavailable; using in-memory cache");
  }
}

export async function cacheGet(key) {
  if (redis && redisHealthy) {
    try {
      const v = await redis.get(key);
      if (v !== null) return v;
    } catch {
      // ignore
    }
  }
  return memory.get(key) ?? null;
}

export async function cacheSet(key, value, ttlSeconds) {
  if (redis && redisHealthy) {
    try {
      await redis.set(key, value, "EX", ttlSeconds);
      return;
    } catch {
      // ignore
    }
  }
  memory.set(key, value, { ttl: ttlSeconds * 1000 });
}

export async function cacheDel(key) {
  if (redis && redisHealthy) {
    try {
      await redis.del(key);
    } catch {
      // ignore
    }
  }
  memory.delete(key);
}

export async function cacheSetIfNotExists(key, value, ttlSeconds) {
  if (redis && redisHealthy) {
    try {
      const res = await redis.set(key, value, "EX", ttlSeconds, "NX");
      return res === "OK";
    } catch {
      // ignore
    }
  }

  if (memory.has(key)) return false;
  memory.set(key, value, { ttl: ttlSeconds * 1000 });
  return true;
}

