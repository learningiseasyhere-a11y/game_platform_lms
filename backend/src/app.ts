import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";
import { env } from "./core/config/env";
import { desktopOnlyGate } from "./core/middleware/desktop-gate";
import { errorHandler } from "./core/middleware/error-handler";
import { buildApiRouter } from "./composition-root";
import { fileManagerController } from "./modules/file-manager/file-manager-controller";
import { fileManagerService } from "./modules/file-manager/file-manager-service";

export function createApp(): express.Application {
  const app = express();

  // Trust first reverse proxy (Hostinger / CDN) so req.ip and rate limits use the real client IP
  app.set("trust proxy", 1);

  // Basic security headers (allowing cross-origin iframe sandbox embedding)
  app.use(
    helmet({
      frameguard: false,
      crossOriginResourcePolicy: { policy: "cross-origin" },
      contentSecurityPolicy: false,
    })
  );

  // CORS for frontend Next.js application
  const allowedOrigins = [
    env.APP_ORIGIN,
    env.SANDBOX_ORIGIN,
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:3001",
    "http://127.0.0.1:3001",
  ];

  app.use(
    cors((req, callback) => {
      const origin = req.headers.origin;
      // Allow embedded external SCORM/game activities to call the token-scoped state APIs
      if (req.path.startsWith("/api/v1/activities/scorm")) {
        callback(null, {
          origin: origin || true,
          credentials: true,
          methods: ["GET", "POST", "OPTIONS"],
          allowedHeaders: ["Content-Type", "Authorization"],
        });
        return;
      }

      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, {
          origin: true,
          credentials: true,
          methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        });
      } else if (env.NODE_ENV !== "production") {
        callback(null, {
          origin: true,
          credentials: true,
          methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        });
      } else {
        callback(new Error("Origin not allowed by CORS policy"));
      }
    })
  );

  // Parsers (preserve rawBody for Razorpay Webhook HMAC signature verification)
  app.use(
    express.json({
      verify: (req: express.Request & { rawBody?: Buffer }, _res, buf) => {
        req.rawBody = buf;
      },
    })
  );
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser(env.COOKIE_SECRET));

  // Health check
  app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Internal Nginx auth_request endpoint for storage visibility enforcement
  app.get("/api/internal/storage-auth", (req, res) =>
    fileManagerController.checkAccess(req, res)
  );

  const storageAccessGuard: express.RequestHandler = async (req, res, next) => {
    try {
      const sessionCookie = req.cookies?.[env.SESSION_COOKIE_NAME] as string | undefined;
      const storageTokenCookie = req.cookies?.lms_storage_token as string | undefined;
      const refererUrl = typeof req.headers.referer === "string" ? req.headers.referer : undefined;
      const check = await fileManagerService.checkUrlAccess(
        req.originalUrl,
        sessionCookie,
        refererUrl,
        storageTokenCookie
      );
      if (!check.allowed) {
        res.status(403).json({
          success: false,
          error: { code: "FORBIDDEN", message: check.reason || "Private file" },
        });
        return;
      }
      if (check.matchedToken) {
        res.cookie("lms_storage_token", check.matchedToken, {
          path: "/",
          httpOnly: true,
          secure: env.COOKIE_SECURE,
          sameSite: env.COOKIE_SECURE ? "none" : "lax",
          maxAge: 24 * 60 * 60 * 1000,
        });
      }
      next();
    } catch {
      res.status(403).end();
    }
  };

  // Static educational activities storage (bucket style static file serving)
  app.use(
    "/activities-storage",
    storageAccessGuard,
    (_req, res, next) => {
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
      res.removeHeader("X-Frame-Options");
      res.removeHeader("Content-Security-Policy");
      next();
    },
    express.static(path.resolve(__dirname, "../storage/activities"))
  );

  // Static carousel banners storage
  app.use(
    "/carousel-storage",
    storageAccessGuard,
    (_req, res, next) => {
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
      next();
    },
    express.static(path.resolve(__dirname, "../storage/carousel"))
  );

  // General storage files (custom folders created in Admin File Manager)
  app.use(
    "/storage-files",
    storageAccessGuard,
    (_req, res, next) => {
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
      next();
    },
    express.static(path.resolve(__dirname, "../storage"))
  );

  // Desktop-only enforcement applied to all API v1 endpoints
  app.use("/api/v1", desktopOnlyGate, buildApiRouter());

  // Global Error Handler
  app.use(errorHandler);

  return app;
}
