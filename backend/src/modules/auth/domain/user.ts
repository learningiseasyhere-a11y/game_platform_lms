import { z } from "zod";

export const sendOtpSchema = z.object({
  email: z.string().email("Invalid email address").max(255),
  fullName: z.string().max(150).optional(),
});

export const registerSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters").max(150),
  email: z.string().email("Invalid email address").max(255),
  mobileNumber: z
    .string()
    .min(10, "Mobile number must be at least 10 digits")
    .max(15, "Mobile number too long"),
  classGrade: z.string().min(1, "Class/grade is required").max(50),
  schoolName: z.string().min(2, "School name is required").max(200),
  city: z.string().min(1, "City is required").max(100),
  state: z.string().min(1, "State is required").max(100),
  preferredLanguage: z.string().min(1).max(32).optional(),
  password: z.string().min(8, "Password must be at least 8 characters").max(100),
  otp: z.string().max(6).optional(),
  referralCode: z.string().max(32).optional(),
  deviceLabel: z.string().max(200).default("Desktop Browser"),
  clientPublicKeySpki: z.string().optional(),
  dbscSessionId: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
  deviceLabel: z.string().max(200).default("Desktop Browser"),
  clientPublicKeySpki: z.string().optional(),
  dbscSessionId: z.string().optional(),
});

export const adminSetPasswordSchema = z.object({
  targetUserId: z.number().positive(),
  newPassword: z.string().min(8, "Password must be at least 8 characters"),
});

export const updateProfileSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters").max(150).optional(),
  mobileNumber: z.string().min(10, "Mobile number must be at least 10 digits").max(15).optional(),
  schoolName: z.string().max(200).optional(),
  city: z.string().max(100).optional(),
  state: z.string().max(100).optional(),
  preferredLanguage: z.string().min(1).max(32).optional(),
  password: z.string().min(8, "Password must be at least 8 characters").max(100).optional(),
});

export const strongPasswordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(100, "Password must be at most 100 characters")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter")
  .regex(/[0-9]/, "Password must contain at least one number")
  .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character");

export const adminChangePasswordSendOtpSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newEmail: z.string().email("Invalid email address").max(255).optional().or(z.literal("")),
});

export const adminChangePasswordConfirmSchema = z
  .object({
    otp: z.string().trim().length(6, "Verification OTP must be 6 digits"),
    currentPassword: z.string().min(1, "Current password is required"),
    newEmail: z.string().email("Invalid email address").max(255).optional().or(z.literal("")),
    newPassword: strongPasswordSchema,
    confirmPassword: z.string().min(1, "Confirm password is required"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "New password and confirm password do not match",
    path: ["confirmPassword"],
  });

export const adminForgotPasswordResetSchema = z
  .object({
    otp: z.string().trim().length(6, "Verification OTP must be 6 digits"),
    newPassword: strongPasswordSchema,
    confirmPassword: z.string().min(1, "Confirm password is required"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "New password and confirm password do not match",
    path: ["confirmPassword"],
  });

export type SendOtpInput = z.infer<typeof sendOtpSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type AdminSetPasswordInput = z.infer<typeof adminSetPasswordSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type AdminChangePasswordSendOtpInput = z.infer<typeof adminChangePasswordSendOtpSchema>;
export type AdminChangePasswordConfirmInput = z.infer<typeof adminChangePasswordConfirmSchema>;
export type AdminForgotPasswordResetInput = z.infer<typeof adminForgotPasswordResetSchema>;
