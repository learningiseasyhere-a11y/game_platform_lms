import { Request, Response, NextFunction } from "express";
import { getRedisClient } from "../cache/redis";

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

/**
 * Cluster-safe sliding/fixed-window rate limiter middleware.
 * Uses Redis when REDIS_URL is configured (shared across PM2 workers)
 * and falls back to an in-memory Map in single-instance / local dev.
 */
export function createRateLimiter(options: {
  windowMs: number;
  maxRequests: number;
  message?: string;
}) {
  const store = new Map<string, RateLimitEntry>();

  // Periodic cleanup every 5 minutes for in-memory fallback
  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of store.entries()) {
      if (now > entry.resetAt) {
        store.delete(key);
      }
    }
  }, 5 * 60 * 1000).unref();

  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const ip = req.ip || req.socket.remoteAddress || "unknown";
    const key = `${ip}:${req.baseUrl}${req.path}`;
    const redis = getRedisClient();

    if (redis) {
      try {
        if (redis.status === "wait") {
          await redis.connect();
        }
        const redisKey = `lms:rl:${key}`;
        const count = await redis.incr(redisKey);
        if (count === 1) {
          await redis.pexpire(redisKey, options.windowMs);
        }
        if (count > options.maxRequests) {
          const ttlMs = await redis.pttl(redisKey);
          const retryAfterSec = Math.max(1, Math.ceil((ttlMs > 0 ? ttlMs : options.windowMs) / 1000));
          res.status(429).json({
            success: false,
            error: {
              code: "RATE_LIMIT_EXCEEDED",
              message:
                options.message ||
                `Too many requests. Please wait ${retryAfterSec} seconds and try again.`,
            },
          });
          return;
        }
        next();
        return;
      } catch {
        // Fall through to in-memory limiter on transient Redis error
      }
    }

    const now = Date.now();
    const current = store.get(key);
    if (!current || now > current.resetAt) {
      store.set(key, { count: 1, resetAt: now + options.windowMs });
      next();
      return;
    }

    if (current.count >= options.maxRequests) {
      const retryAfterSec = Math.ceil((current.resetAt - now) / 1000);
      res.status(429).json({
        success: false,
        error: {
          code: "RATE_LIMIT_EXCEEDED",
          message:
            options.message ||
            `Too many requests. Please wait ${retryAfterSec} seconds and try again.`,
        },
      });
      return;
    }

    current.count += 1;
    next();
  };
}
