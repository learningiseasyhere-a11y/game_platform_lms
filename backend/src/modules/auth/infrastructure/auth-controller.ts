import { Request, Response, NextFunction } from "express";
import { authUseCases } from "../application/auth-use-cases";
import {
  registerSchema,
  loginSchema,
  adminSetPasswordSchema,
  sendOtpSchema,
  updateProfileSchema,
  adminChangePasswordSendOtpSchema,
  adminChangePasswordConfirmSchema,
  adminForgotPasswordResetSchema,
} from "../domain/user";
import { env } from "../../../core/config/env";

export class AuthController {
  async sendOtp(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validated = sendOtpSchema.parse(req.body);
      const result = await authUseCases.sendRegistrationOtp(validated);
      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (err) {
      next(err);
    }
  }

  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validated = registerSchema.parse(req.body);
      const clientIp = req.ip || req.socket.remoteAddress || "127.0.0.1";
      const userAgent = req.headers["user-agent"] || "unknown";

      const result = await authUseCases.register(validated, clientIp, userAgent);

      // Set session cookie
      res.cookie(env.SESSION_COOKIE_NAME, result.rawSessionToken, {
        httpOnly: true,
        secure: env.COOKIE_SECURE,
        sameSite: env.COOKIE_SECURE ? "none" : "lax",
        path: "/",
        expires: result.expiresAt,
      });

      // Set user-scoped + legacy device binding cookie if newly bound
      if (result.rawDeviceToken) {
        const deviceCookieOpts = {
          httpOnly: true,
          secure: env.COOKIE_SECURE,
          sameSite: "lax" as const,
          path: "/",
          expires: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
        };
        res.cookie(`${env.DEVICE_COOKIE_NAME}_${result.user.id}`, result.rawDeviceToken, deviceCookieOpts);
        res.cookie(env.DEVICE_COOKIE_NAME, result.rawDeviceToken, deviceCookieOpts);
      }

      res.status(201).json({
        success: true,
        data: {
          user: result.user,
          deviceBound: !!result.rawDeviceToken,
        },
      });
    } catch (err) {
      next(err);
    }
  }

  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validated = loginSchema.parse(req.body);
      const rawDeviceCookie = req.cookies[env.DEVICE_COOKIE_NAME];
      const clientIp = req.ip || req.socket.remoteAddress || "127.0.0.1";
      const userAgent = req.headers["user-agent"] || "unknown";

      const result = await authUseCases.login(
        validated,
        rawDeviceCookie,
        clientIp,
        userAgent,
        req.cookies as Record<string, string>
      );

      // Set session cookie
      res.cookie(env.SESSION_COOKIE_NAME, result.rawSessionToken, {
        httpOnly: true,
        secure: env.COOKIE_SECURE,
        sameSite: env.COOKIE_SECURE ? "none" : "lax",
        path: "/",
        expires: result.expiresAt,
      });

      // Set user-scoped + legacy device cookie if bound/re-synced on same browser
      if (result.rawDeviceToken) {
        const deviceCookieOpts = {
          httpOnly: true,
          secure: env.COOKIE_SECURE,
          sameSite: "lax" as const,
          path: "/",
          expires: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        };
        res.cookie(`${env.DEVICE_COOKIE_NAME}_${result.user.id}`, result.rawDeviceToken, deviceCookieOpts);
        res.cookie(env.DEVICE_COOKIE_NAME, result.rawDeviceToken, deviceCookieOpts);
      }

      res.status(200).json({
        success: true,
        data: {
          user: result.user,
          deviceBound: result.user.role === "STUDENT",
        },
      });
    } catch (err) {
      next(err);
    }
  }

  async logout(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const rawSid = req.cookies[env.SESSION_COOKIE_NAME];
      if (rawSid) {
        await authUseCases.logout(rawSid);
      }

      res.clearCookie(env.SESSION_COOKIE_NAME, { path: "/" });

      res.status(200).json({
        success: true,
        message: "Successfully logged out",
      });
    } catch (err) {
      next(err);
    }
  }

  async me(req: Request, res: Response): Promise<void> {
    res.status(200).json({
      success: true,
      data: {
        user: req.user,
      },
    });
  }

  async updateMe(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validated = updateProfileSchema.parse(req.body);
      const userId = req.user!.id;
      const updatedUser = await authUseCases.updateProfile(userId, validated);
      res.status(200).json({
        success: true,
        message: "Profile updated successfully",
        data: { user: updatedUser },
      });
    } catch (err) {
      next(err);
    }
  }

  async adminSetPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validated = adminSetPasswordSchema.parse(req.body);
      const adminUserId = req.user!.id;
      const adminIp = req.ip || req.socket.remoteAddress || "127.0.0.1";

      await authUseCases.adminSetPassword(
        adminUserId,
        validated.targetUserId,
        validated.newPassword,
        adminIp
      );

      res.status(200).json({
        success: true,
        message: "Student password updated successfully. All previous sessions terminated.",
      });
    } catch (err) {
      next(err);
    }
  }

  async adminChangePasswordSendOtp(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validated = adminChangePasswordSendOtpSchema.parse(req.body);
      const result = await authUseCases.adminChangePasswordSendOtp(req.user!.id, validated);
      res.status(200).json({
        success: true,
        message: `Verification OTP sent to ${result.sentTo}`,
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }

  async adminChangePasswordConfirm(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validated = adminChangePasswordConfirmSchema.parse(req.body);
      const adminIp = req.ip || req.socket.remoteAddress || "127.0.0.1";
      const currentSessionToken = req.cookies?.[env.SESSION_COOKIE_NAME];
      const result = await authUseCases.adminChangePasswordConfirm(
        req.user!.id,
        validated,
        adminIp,
        currentSessionToken
      );
      res.status(200).json({
        success: true,
        message: result.emailSent
          ? `Password updated and new credentials sent to ${result.email}`
          : "Password updated successfully.",
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }

  async adminForgotPasswordSendOtp(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await authUseCases.adminForgotPasswordSendOtp(req.user!.id);
      res.status(200).json({
        success: true,
        message: `Verification OTP sent to ${result.sentTo}`,
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }

  async adminForgotPasswordReset(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validated = adminForgotPasswordResetSchema.parse(req.body);
      const adminIp = req.ip || req.socket.remoteAddress || "127.0.0.1";
      const currentSessionToken = req.cookies?.[env.SESSION_COOKIE_NAME];
      const result = await authUseCases.adminForgotPasswordReset(
        req.user!.id,
        validated,
        adminIp,
        currentSessionToken
      );
      res.status(200).json({
        success: true,
        message: result.emailSent
          ? `Password reset successfully and credentials sent to ${result.email}`
          : "Password reset successfully.",
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }
}

export const authController = new AuthController();
