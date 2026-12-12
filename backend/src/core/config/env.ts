import { z } from "zod";
import * as dotenv from "dotenv";

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().default(4000),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  APP_ORIGIN: z.string().default("http://localhost:3000"),
  SANDBOX_ORIGIN: z.string().default("http://localhost:3001"),

  // MySQL Connection
  DB_HOST: z.string().default("127.0.0.1"),
  DB_PORT: z.coerce.number().default(3306),
  DB_USER: z.string().default("root"),
  DB_PASSWORD: z.string().default(""),
  DB_NAME: z.string().default("game_platform_lms"),
  DB_CONNECTION_LIMIT: z.coerce.number().min(5).max(100).default(15),

  // Redis Cache & Cluster Rate Limiting (optional in local dev)
  REDIS_URL: z.string().default("").transform((v) => v.trim()),
  CACHE_TTL_SECONDS: z.coerce.number().min(10).max(3600).default(300),

  // Cloudflare R2 Object Storage (optional: when enabled, File Manager & assets use R2)
  R2_ENABLED: z
    .string()
    .default("false")
    .transform((val) => val === "true"),
  R2_ACCOUNT_ID: z.string().default("").transform((v) => v.trim()),
  R2_ACCESS_KEY_ID: z.string().default("").transform((v) => v.trim()),
  R2_SECRET_ACCESS_KEY: z.string().default("").transform((v) => v.trim()),
  R2_BUCKET_NAME: z.string().default("").transform((v) => v.trim()),
  R2_PUBLIC_BASE_URL: z.string().default("").transform((v) => v.trim().replace(/\/+$/, "")),

  // Security Pepper & Cookies
  SERVER_PEPPER: z
    .string()
    .min(16, "SERVER_PEPPER must be at least 16 characters long"),
  SESSION_COOKIE_NAME: z.string().default("lms_sid"),
  DEVICE_COOKIE_NAME: z.string().default("lms_device_id"),
  COOKIE_SECRET: z.string().default("super_secret_cookie_signing_key_32_chars"),
  COOKIE_SECURE: z
    .string()
    .default("false")
    .transform((val) => val === "true"),

  // Email (SMTP)
  MAIL_HOST: z.string().default("smtp.gmail.com"),
  MAIL_PORT: z.coerce.number().default(587),
  MAIL_USER: z.string().default(""),
  MAIL_PASS: z.string().default(""),
  MAIL_FROM: z.string().default("Education Game Platform <no-reply@example.com>"),

  // Payment Gateway (Razorpay)
  RAZORPAY_KEY_ID: z.string().default("").transform((v) => v.trim()),
  RAZORPAY_KEY_SECRET: z.string().default("").transform((v) => v.trim()),
  RAZORPAY_WEBHOOK_SECRET: z.string().default("").transform((v) => v.trim()),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("❌ Invalid environment variables:", parsed.error.format());
  process.exit(1);
}

export const env = parsed.data;
