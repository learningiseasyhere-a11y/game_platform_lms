import { eq } from "drizzle-orm";
import { db } from "../../../core/database/connection";
import { sales_agents } from "../../../core/database/schema/index";
import { authRepository } from "../infrastructure/auth-repository";
import { deviceLockService } from "../../devices/public/device-service";
import { hashPassword, verifyPassword } from "../../../core/security/argon2";
import { generateSecureToken, hashToken } from "../../../core/security/tokens";
import {
  ConflictError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  BadRequestError,
} from "../../../core/errors/app-error";
import {
  RegisterInput,
  LoginInput,
  SendOtpInput,
  UpdateProfileInput,
  AdminChangePasswordSendOtpInput,
  AdminChangePasswordConfirmInput,
  AdminForgotPasswordResetInput,
} from "../domain/user";
import { emailService } from "../../../core/email/email-service";
import { referralsService } from "../../referrals/referrals-service";
import { settingsService } from "../../settings/settings-service";
import { env } from "../../../core/config/env";

export interface AuthSuccessResult {
  user: {
    id: number;
    email: string;
    fullName: string;
    role: "STUDENT" | "ADMIN" | "SALES";
    mobileNumber: string;
    classGrade: string;
    schoolName: string;
    city: string;
    state: string;
    preferredLanguage: string;
  };
  rawSessionToken: string;
  rawDeviceToken: string | null;
  expiresAt: Date;
}

export class AuthUseCases {
  /**
   * Send 6-digit OTP verification code to student email before registration.
   */
  async sendRegistrationOtp(input: SendOtpInput): Promise<{ message: string }> {
    const requireEmailVerification = await settingsService.isEmailVerificationRequired();
    if (!requireEmailVerification) {
      return {
        message: "Email verification is currently disabled by Admin.",
      };
    }

    const normalizedEmail = input.email.toLowerCase().trim();

    // 1. Check if email already registered
    const existing = await authRepository.findByEmail(normalizedEmail);
    if (existing) {
      throw new ConflictError("An account with this email already exists. Please sign in instead.");
    }

    // 2. Rate limit: check if an OTP was sent in the last 45 seconds
    const latest = await authRepository.getLatestEmailVerification(normalizedEmail);
    if (
      latest &&
      !latest.is_verified &&
      Date.now() - new Date(latest.created_at).getTime() < 45 * 1000
    ) {
      throw new BadRequestError("Please wait 45 seconds before requesting another code");
    }

    // 3. Generate secure 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes validity

    // 4. Save OTP record
    await authRepository.createEmailVerification({
      email: normalizedEmail,
      otpCode: otp,
      expiresAt,
    });

    // 5. Send via Email Service
    await emailService.sendOtpEmail(normalizedEmail, otp, input.fullName || "Student");
    console.log(`[OTP Sent] Code ${otp} dispatched to ${normalizedEmail}`);

    await authRepository.logEvent(
      null,
      null,
      "SEND_REGISTRATION_OTP",
      "127.0.0.1",
      { email: normalizedEmail }
    );

    return {
      message: `A 6-digit verification code has been sent to ${normalizedEmail}.`,
    };
  }

  /**
   * Student Self-Registration:
   * Verifies email OTP, hashes password, creates user, binds the registration machine as the single ACTIVE device,
   * and creates the authenticated session.
   */
  async register(
    input: RegisterInput,
    clientIp: string,
    userAgent: string
  ): Promise<AuthSuccessResult> {
    const normalizedEmail = input.email.toLowerCase().trim();

    // 1. Check existing email
    const existing = await authRepository.findByEmail(normalizedEmail);
    if (existing) {
      throw new ConflictError("An account with this email already exists");
    }

    // 2. Verify Email OTP code (if enabled by Admin settings)
    const requireEmailVerification = await settingsService.isEmailVerificationRequired();
    if (requireEmailVerification) {
      const otpCode = (input.otp || "").trim();
      if (otpCode.length !== 6) {
        throw new BadRequestError("Verification code must be 6 digits.");
      }

      const latestOtp = await authRepository.getLatestEmailVerification(normalizedEmail);
      if (!latestOtp || latestOtp.is_verified || latestOtp.otp_code !== otpCode) {
        throw new BadRequestError("Invalid verification code. Please check your email.");
      }

      if (new Date() > new Date(latestOtp.expires_at)) {
        throw new BadRequestError("Verification code has expired. Please request a new code.");
      }

      // Mark OTP as used/verified
      await authRepository.markEmailVerified(latestOtp.id);
    }

    // 3. Hash password with Argon2id + pepper
    const passwordHash = await hashPassword(input.password);

    // 4. Create user in database
    const user = await authRepository.createUser({
      fullName: input.fullName,
      email: normalizedEmail,
      mobileNumber: input.mobileNumber,
      classGrade: input.classGrade,
      schoolName: input.schoolName,
      city: input.city,
      state: input.state,
      preferredLanguage: input.preferredLanguage,
      passwordHash,
      rawPassword: input.password,
      role: "STUDENT",
      referredByCode: input.referralCode,
      emailVerified: requireEmailVerification,
    });

    // 4b. Attribute registration referral (tracks as REGISTERED or REWARDED per admin rules)
    await referralsService.attributeRegistrationReferral(user.id, input.referralCode);

    // 4. Bind the first device (First-login binding)
    const deviceResult = await deviceLockService.verifyOrBind({
      userId: user.id,
      role: "STUDENT",
      clientPublicKeySpki: input.clientPublicKeySpki,
      dbscSessionId: input.dbscSessionId,
      deviceLabel: input.deviceLabel || "Desktop Laptop",
      clientIp,
    });

    // 5. Create 30-day session
    const rawSessionToken = generateSecureToken();
    const sessionTokenHash = hashToken(rawSessionToken);
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    await authRepository.createSession({
      userId: user.id,
      deviceId: deviceResult?.deviceId || null,
      sessionTokenHash,
      ipAddress: clientIp,
      userAgent,
      expiresAt,
    });

    await authRepository.logEvent(user.id, user.id, "REGISTER_AND_BIND_SUCCESS", clientIp);

    return {
      user: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        role: user.role,
        mobileNumber: user.mobile_number,
        classGrade: user.class_grade,
        schoolName: user.school_name,
        city: user.city,
        state: user.state,
        preferredLanguage: user.preferred_language || "en",
      },
      rawSessionToken,
      rawDeviceToken: deviceResult?.rawDeviceToken || null,
      expiresAt,
    };
  }

  /**
   * User Login:
   * Verifies password. If student, executes Single-Device Lock verification.
   * If authorized, creates new stateful session.
   */
  async login(
    input: LoginInput,
    rawDeviceCookieToken: string | undefined,
    clientIp: string,
    userAgent: string,
    allCookies?: Record<string, string>
  ): Promise<AuthSuccessResult> {
    // 1. Find user by email
    const user = await authRepository.findByEmail(input.email);
    if (!user) {
      throw new UnauthorizedError("Invalid email or password");
    }

    if (!user.is_active) {
      throw new ForbiddenError("Account is inactive. Please contact Administrator.");
    }

    // Sales Partners can only log in when association is ACTIVE and portal access is enabled by Admin
    if (user.role === "SALES") {
      const [agent] = await db
        .select()
        .from(sales_agents)
        .where(eq(sales_agents.user_id, user.id))
        .limit(1);

      if (!agent || agent.association_status === "WITHDRAWN") {
        throw new ForbiddenError("Your sales partner association has been withdrawn. Please contact Administrator.");
      }
      if (agent.association_status === "PAUSED") {
        throw new ForbiddenError("Your sales partner account is currently paused. Please contact Administrator.");
      }
      if (!agent.portal_access_enabled) {
        throw new ForbiddenError("Portal access is not enabled for your account yet. Please contact Administrator.");
      }
    }

    // 2. Verify password with Argon2id
    const isPasswordValid = await verifyPassword(user.password_hash, input.password);
    if (!isPasswordValid) {
      await authRepository.logEvent(null, user.id, "LOGIN_FAILED_BAD_PASSWORD", clientIp);
      throw new UnauthorizedError("Invalid email or password");
    }

    // 3. Single-Device Lock Verification (supports per-user cookie for multi-class same-device login)
    const userScopedCookie = allCookies?.[`${env.DEVICE_COOKIE_NAME}_${user.id}`];
    const resolvedDeviceToken = userScopedCookie || rawDeviceCookieToken;

    const deviceResult = await deviceLockService.verifyOrBind({
      userId: user.id,
      role: user.role,
      rawDeviceToken: resolvedDeviceToken,
      clientPublicKeySpki: input.clientPublicKeySpki,
      dbscSessionId: input.dbscSessionId,
      deviceLabel: input.deviceLabel || "Desktop Laptop",
      clientIp,
    });

    // 4. Create new stateful session
    const rawSessionToken = generateSecureToken();
    const sessionTokenHash = hashToken(rawSessionToken);
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    await authRepository.createSession({
      userId: user.id,
      deviceId: deviceResult?.deviceId || null,
      sessionTokenHash,
      ipAddress: clientIp,
      userAgent,
      expiresAt,
    });

    await authRepository.logEvent(user.id, user.id, "LOGIN_SUCCESS", clientIp);

    return {
      user: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        role: user.role,
        mobileNumber: user.mobile_number,
        classGrade: user.class_grade,
        schoolName: user.school_name,
        city: user.city,
        state: user.state,
        preferredLanguage: user.preferred_language || "en",
      },
      rawSessionToken,
      rawDeviceToken: deviceResult?.rawDeviceToken || null,
      expiresAt,
    };
  }

  /**
   * Logout:
   * Revokes the active session token in the database.
   */
  async logout(rawSessionToken: string): Promise<void> {
    const hashed = hashToken(rawSessionToken);
    await authRepository.revokeSession(hashed);
  }

  /**
   * Admin Password Reset:
   * Admin resets or overrides a student's password directly from the Admin console.
   */
  async adminSetPassword(
    adminUserId: number,
    targetUserId: number,
    newPlainPassword: string,
    adminIp: string
  ): Promise<void> {
    const targetUser = await authRepository.findById(targetUserId);
    if (!targetUser) {
      throw new NotFoundError("Student account not found");
    }

    const newHash = await hashPassword(newPlainPassword);
    await authRepository.updateUserPassword(targetUserId, newHash, newPlainPassword);

    await authRepository.logEvent(adminUserId, targetUserId, "ADMIN_PASSWORD_RESET", adminIp);
  }

  /**
   * Student Self-Profile Update:
   * Allows student to update their own name, mobile, school, city, state, or password.
   */
  async updateProfile(userId: number, input: UpdateProfileInput) {
    const user = await authRepository.findById(userId);
    if (!user) {
      throw new NotFoundError("Student account not found");
    }

    let passwordHash: string | undefined;
    if (input.password && input.password.trim().length >= 8) {
      passwordHash = await hashPassword(input.password);
    }

    const updated = await authRepository.updateProfile(userId, {
      fullName: input.fullName,
      mobileNumber: input.mobileNumber,
      schoolName: input.schoolName,
      city: input.city,
      state: input.state,
      preferredLanguage: input.preferredLanguage,
      passwordHash,
      rawPassword: input.password,
    });

    return {
      id: updated.id,
      email: updated.email,
      fullName: updated.full_name,
      role: updated.role,
      mobileNumber: updated.mobile_number,
      classGrade: updated.class_grade,
      schoolName: updated.school_name,
      city: updated.city,
      state: updated.state,
      preferredLanguage: updated.preferred_language || "en",
    };
  }

  private async dispatchAdminSecurityOtp(
    targetEmail: string,
    purpose: "CHANGE_PASSWORD" | "FORGOT_PASSWORD"
  ): Promise<void> {
    const normalizedEmail = targetEmail.toLowerCase().trim();
    const latest = await authRepository.getLatestEmailVerification(normalizedEmail);
    if (
      latest &&
      !latest.is_verified &&
      Date.now() - new Date(latest.created_at).getTime() < 45 * 1000
    ) {
      throw new BadRequestError("Please wait 45 seconds before requesting another verification OTP");
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await authRepository.createEmailVerification({
      email: normalizedEmail,
      otpCode: otp,
      expiresAt,
    });

    const sent = await emailService.sendAdminSecurityOtpEmail(normalizedEmail, otp, purpose);
    if (!sent) {
      throw new BadRequestError(
        "Unable to send verification email. Please verify SMTP mail configuration in backend/.env."
      );
    }
  }

  private async verifyAndConsumeOtp(targetEmail: string, otpCode: string): Promise<void> {
    const normalizedEmail = targetEmail.toLowerCase().trim();
    const latestOtp = await authRepository.getLatestEmailVerification(normalizedEmail);
    if (
      !latestOtp ||
      latestOtp.is_verified ||
      latestOtp.otp_code !== otpCode.trim() ||
      new Date() > new Date(latestOtp.expires_at)
    ) {
      throw new BadRequestError("Invalid or expired verification OTP. Please request a new code.");
    }
    await authRepository.markEmailVerified(latestOtp.id);
  }

  async adminChangePasswordSendOtp(
    adminUserId: number,
    input: AdminChangePasswordSendOtpInput
  ): Promise<{ sentTo: string }> {
    const admin = await authRepository.findById(adminUserId);
    if (!admin || admin.role !== "ADMIN") {
      throw new ForbiddenError("Admin account not found");
    }

    const currentValid = await verifyPassword(admin.password_hash, input.currentPassword);
    if (!currentValid) {
      throw new UnauthorizedError("Current password is incorrect");
    }

    const requestedEmail = input.newEmail?.trim().toLowerCase();
    const targetEmail = requestedEmail || admin.email.toLowerCase().trim();

    if (requestedEmail && requestedEmail !== admin.email.toLowerCase().trim()) {
      const existing = await authRepository.findByEmail(requestedEmail);
      if (existing && existing.id !== admin.id) {
        throw new ConflictError("This email address is already in use by another account.");
      }
    }

    await this.dispatchAdminSecurityOtp(targetEmail, "CHANGE_PASSWORD");
    return { sentTo: targetEmail };
  }

  async adminChangePasswordConfirm(
    adminUserId: number,
    input: AdminChangePasswordConfirmInput,
    adminIp: string,
    currentRawSessionToken?: string
  ): Promise<{ email: string; emailSent: boolean }> {
    const admin = await authRepository.findById(adminUserId);
    if (!admin || admin.role !== "ADMIN") {
      throw new ForbiddenError("Admin account not found");
    }

    const currentValid = await verifyPassword(admin.password_hash, input.currentPassword);
    if (!currentValid) {
      throw new UnauthorizedError("Current password is incorrect");
    }

    const requestedEmail = input.newEmail?.trim().toLowerCase();
    const targetEmail = requestedEmail || admin.email.toLowerCase().trim();

    if (requestedEmail && requestedEmail !== admin.email.toLowerCase().trim()) {
      const existing = await authRepository.findByEmail(requestedEmail);
      if (existing && existing.id !== admin.id) {
        throw new ConflictError("This email address is already in use by another account.");
      }
    }

    await this.verifyAndConsumeOtp(targetEmail, input.otp);

    const newHash = await hashPassword(input.newPassword);
    const keepSessionTokenHash = currentRawSessionToken
      ? hashToken(currentRawSessionToken)
      : undefined;

    await authRepository.updateAdminCredentials({
      userId: admin.id,
      newPasswordHash: newHash,
      newRawPassword: input.newPassword,
      newEmail: targetEmail !== admin.email.toLowerCase().trim() ? targetEmail : undefined,
      keepSessionTokenHash,
    });

    const emailSent = await emailService.sendAdminCredentialsEmail({
      to: targetEmail,
      loginEmail: targetEmail,
      newPassword: input.newPassword,
      actionType: "CHANGED",
    });

    await authRepository.logEvent(admin.id, admin.id, "ADMIN_CHANGE_PASSWORD", adminIp, {
      targetEmail,
      emailChanged: targetEmail !== admin.email.toLowerCase().trim(),
    });

    return { email: targetEmail, emailSent };
  }

  async adminForgotPasswordSendOtp(adminUserId: number): Promise<{ sentTo: string }> {
    const admin = await authRepository.findById(adminUserId);
    if (!admin || admin.role !== "ADMIN") {
      throw new ForbiddenError("Admin account not found");
    }

    const targetEmail = admin.email.toLowerCase().trim();
    await this.dispatchAdminSecurityOtp(targetEmail, "FORGOT_PASSWORD");
    return { sentTo: targetEmail };
  }

  async adminForgotPasswordReset(
    adminUserId: number,
    input: AdminForgotPasswordResetInput,
    adminIp: string,
    currentRawSessionToken?: string
  ): Promise<{ email: string; emailSent: boolean }> {
    const admin = await authRepository.findById(adminUserId);
    if (!admin || admin.role !== "ADMIN") {
      throw new ForbiddenError("Admin account not found");
    }

    const targetEmail = admin.email.toLowerCase().trim();
    await this.verifyAndConsumeOtp(targetEmail, input.otp);

    const newHash = await hashPassword(input.newPassword);
    const keepSessionTokenHash = currentRawSessionToken
      ? hashToken(currentRawSessionToken)
      : undefined;

    await authRepository.updateAdminCredentials({
      userId: admin.id,
      newPasswordHash: newHash,
      newRawPassword: input.newPassword,
      keepSessionTokenHash,
    });

    const emailSent = await emailService.sendAdminCredentialsEmail({
      to: targetEmail,
      loginEmail: targetEmail,
      newPassword: input.newPassword,
      actionType: "RESET",
    });

    await authRepository.logEvent(admin.id, admin.id, "ADMIN_FORGOT_PASSWORD_RESET", adminIp, {
      targetEmail,
    });

    return { email: targetEmail, emailSent };
  }
}

export const authUseCases = new AuthUseCases();
