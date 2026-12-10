import Redis from "ioredis";
import { env } from "../config/env";

let redisClient: Redis | null = null;
let loggedRedisWarning = false;

/**
 * Returns a shared ioredis client when REDIS_URL is configured, or null otherwise.
 * Gracefully degrades so local dev works without Redis installed.
 */
export function getRedisClient(): Redis | null {
  if (!env.REDIS_URL) {
    return null;
  }

  if (!redisClient) {
    redisClient = new Redis(env.REDIS_URL, {
      maxRetriesPerRequest: 1,
      enableReadyCheck: true,
      lazyConnect: true,
      retryStrategy(times) {
        if (times > 5) return 5000;
        return Math.min(times * 200, 2000);
      },
    });

    redisClient.on("error", (err) => {
      if (!loggedRedisWarning) {
        loggedRedisWarning = true;
        console.warn("⚠️ Redis connection error (falling back to MySQL/memory):", err.message);
      }
    });

    redisClient.on("ready", () => {
      loggedRedisWarning = false;
    });
  }

  return redisClient;
}

/**
 * Reads JSON value from Redis or populates it using `loader` on cache miss.
 */
export async function cacheGetOrSet<T>(
  key: string,
  loader: () => Promise<T>,
  ttlSeconds: number = env.CACHE_TTL_SECONDS
): Promise<T> {
  const client = getRedisClient();
  if (!client) {
    return loader();
  }

  try {
    if (client.status === "wait") {
      await client.connect();
    }
    const cached = await client.get(key);
    if (cached !== null) {
      return JSON.parse(cached) as T;
    }
  } catch {
    return loader();
  }

  const fresh = await loader();
  try {
    await client.set(key, JSON.stringify(fresh), "EX", ttlSeconds);
  } catch {
    // Ignore cache write errors
  }
  return fresh;
}

/**
 * Deletes one or more cache keys (called after Admin mutations).
 */
export async function cacheInvalidate(...keys: string[]): Promise<void> {
  const client = getRedisClient();
  if (!client || keys.length === 0) return;

  try {
    if (client.status === "wait") {
      await client.connect();
    }
    await client.del(...keys);
  } catch {
    // Ignore cache invalidation errors
  }
}

export const CACHE_KEYS = {
  ACTIVE_CLASSES: "lms:cache:classes:active",
  ACTIVE_LANGUAGES: "lms:cache:languages:active",
  SUBSCRIPTION_PLANS: "lms:cache:payments:plans",
  PUBLIC_SETTINGS: "lms:cache:settings:public",
  PUBLIC_CAROUSEL: "lms:cache:carousel:public",
} as const;
