"use client";

import React, { useState } from "react";
import { api } from "@/lib/api";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Images,
  KeyRound,
  Lock,
  Mail,
  MailCheck,
  MailX,
  RefreshCw,
  Settings,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

function PasswordStrengthChecklist({
  password,
  confirmPassword,
}: {
  password: string;
  confirmPassword: string;
}) {
  const checks = [
    { label: "At least 8 characters", ok: password.length >= 8 },
    { label: "1 uppercase letter (A-Z)", ok: /[A-Z]/.test(password) },
    { label: "1 lowercase letter (a-z)", ok: /[a-z]/.test(password) },
    { label: "1 number (0-9)", ok: /[0-9]/.test(password) },
    { label: "1 special character (!@#$...)", ok: /[^A-Za-z0-9]/.test(password) },
    {
      label: "Passwords match",
      ok: password.length > 0 && password === confirmPassword,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 rounded-xl bg-slate-50 border border-slate-200 p-3">
      {checks.map((c) => (
        <div
          key={c.label}
          className={`flex items-center gap-1.5 text-[11px] font-medium ${
            c.ok ? "text-emerald-700" : "text-slate-500"
          }`}
        >
          <CheckCircle2
            className={`w-3.5 h-3.5 shrink-0 ${
              c.ok ? "text-emerald-600" : "text-slate-300"
            }`}
          />
          <span>{c.label}</span>
        </div>
      ))}
    </div>
  );
}

function isStrongPassword(password: string): boolean {
  return (
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
}

interface AdminSettingsTabProps {
  requireEmailVerification: boolean;
  showCarousel: boolean;
  updatedAt: string | null;
  loading: boolean;
  saving: boolean;
  onRefresh: () => void;
  onToggleEmailVerification: (nextValue: boolean) => void;
  onToggleShowCarousel: (nextValue: boolean) => void;
}

export function AdminSettingsTab({
  requireEmailVerification,
  showCarousel,
  updatedAt,
  loading,
  saving,
  onRefresh,
  onToggleEmailVerification,
  onToggleShowCarousel,
}: AdminSettingsTabProps) {
  const [securityMode, setSecurityMode] = useState<"change" | "forgot">("change");
  const [secLoading, setSecLoading] = useState(false);
  const [secError, setSecError] = useState<string | null>(null);
  const [secSuccess, setSecSuccess] = useState<string | null>(null);

  // Change Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [changeNewPassword, setChangeNewPassword] = useState("");
  const [changeConfirmPassword, setChangeConfirmPassword] = useState("");
  const [changeOtp, setChangeOtp] = useState("");
  const [changeOtpSentTo, setChangeOtpSentTo] = useState<string | null>(null);

  // Forgot Password state
  const [forgotOtp, setForgotOtp] = useState("");
  const [forgotNewPassword, setForgotNewPassword] = useState("");
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState("");
  const [forgotOtpSentTo, setForgotOtpSentTo] = useState<string | null>(null);

  const [showPasswords, setShowPasswords] = useState(false);

  async function handleSendChangeOtp(e: React.FormEvent) {
    e.preventDefault();
    setSecError(null);
    setSecSuccess(null);

    if (!currentPassword) {
      setSecError("Please enter your current password.");
      return;
    }
    if (!isStrongPassword(changeNewPassword)) {
      setSecError("New password must meet all strong password requirements.");
      return;
    }
    if (changeNewPassword !== changeConfirmPassword) {
      setSecError("New password and confirm password do not match.");
      return;
    }

    setSecLoading(true);
    const res = await api.adminChangePasswordSendOtp({
      currentPassword,
      newEmail: newEmail.trim() || undefined,
    });
    setSecLoading(false);

    if (!res.success || !res.data) {
      setSecError(res.error?.message || "Failed to send verification OTP.");
      return;
    }
    setChangeOtpSentTo(res.data.sentTo);
    setSecSuccess(`Verification OTP sent to ${res.data.sentTo}. Enter OTP below to confirm.`);
  }

  async function handleConfirmChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setSecError(null);
    setSecSuccess(null);

    if (changeOtp.trim().length !== 6) {
      setSecError("Please enter the 6-digit OTP sent to your email.");
      return;
    }

    setSecLoading(true);
    const res = await api.adminChangePasswordConfirm({
      otp: changeOtp.trim(),
      currentPassword,
      newEmail: newEmail.trim() || undefined,
      newPassword: changeNewPassword,
      confirmPassword: changeConfirmPassword,
    });
    setSecLoading(false);

    if (!res.success) {
      setSecError(res.error?.message || "Failed to update password.");
      return;
    }

    setSecSuccess(
      res.message || "Password updated and new Email ID & Password sent to your email!"
    );
    setCurrentPassword("");
    setNewEmail("");
    setChangeNewPassword("");
    setChangeConfirmPassword("");
    setChangeOtp("");
    setChangeOtpSentTo(null);
  }

  async function handleSendForgotOtp() {
    setSecError(null);
    setSecSuccess(null);
    setSecLoading(true);
    const res = await api.adminForgotPasswordSendOtp();
    setSecLoading(false);

    if (!res.success || !res.data) {
      setSecError(res.error?.message || "Failed to send forgot password OTP.");
      return;
    }
    setForgotOtpSentTo(res.data.sentTo);
    setSecSuccess(`Verification OTP sent to ${res.data.sentTo}.`);
  }

  async function handleResetForgotPassword(e: React.FormEvent) {
    e.preventDefault();
    setSecError(null);
    setSecSuccess(null);

    if (forgotOtp.trim().length !== 6) {
      setSecError("Please enter the 6-digit OTP sent to your email.");
      return;
    }
    if (!isStrongPassword(forgotNewPassword)) {
      setSecError("New password must meet all strong password requirements.");
      return;
    }
    if (forgotNewPassword !== forgotConfirmPassword) {
      setSecError("New password and confirm password do not match.");
      return;
    }

    setSecLoading(true);
    const res = await api.adminForgotPasswordReset({
      otp: forgotOtp.trim(),
      newPassword: forgotNewPassword,
      confirmPassword: forgotConfirmPassword,
    });
    setSecLoading(false);

    if (!res.success) {
      setSecError(res.error?.message || "Failed to reset password.");
      return;
    }

    setSecSuccess(res.message || "Password reset successfully!");
    setForgotOtp("");
    setForgotNewPassword("");
    setForgotConfirmPassword("");
    setForgotOtpSentTo(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Platform Settings
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            Control authentication, registration verification, and system-wide student portal switches.
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading || saving}
          className="p-2 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl text-slate-600 hover:text-indigo-600 transition-colors cursor-pointer shadow-xs disabled:opacity-50"
          title="Refresh Settings"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-indigo-600" : ""}`} />
        </button>
      </div>

      {/* Registration & Feature Controls Card */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/70 flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-600">
            <Settings className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">Platform &amp; Registration Controls</h2>
            <p className="text-[11px] text-slate-500">
              Changes take effect immediately across Landing Page, Registration, and Student Dashboard.
            </p>
          </div>
        </div>

        <div className="p-6 space-y-4">
          {/* Switch 1: Email OTP Verification */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl border border-slate-200 bg-slate-50/50">
            <div className="flex items-start gap-3.5">
              <div
                className={`p-2.5 rounded-xl border shrink-0 ${
                  requireEmailVerification
                    ? "bg-emerald-50 border-emerald-200 text-emerald-600"
                    : "bg-amber-50 border-amber-200 text-amber-600"
                }`}
              >
                {requireEmailVerification ? (
                  <MailCheck className="w-5 h-5" />
                ) : (
                  <MailX className="w-5 h-5" />
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-900">
                    Registration Email Verification (OTP)
                  </h3>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                      requireEmailVerification
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-amber-50 text-amber-800 border-amber-200"
                    }`}
                  >
                    <ShieldCheck className="w-3 h-3" />
                    <span>
                      {requireEmailVerification
                        ? "ON (OTP Required)"
                        : "OFF (Direct Registration)"}
                    </span>
                  </span>
                </div>

                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed max-w-2xl">
                  When turned <strong>ON</strong>, new students must enter a 6-digit OTP sent to
                  their email before their account is created. When turned <strong>OFF</strong>,
                  students register directly without email OTP verification.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
              <span className="text-xs font-semibold text-slate-600">
                {saving ? "Saving..." : requireEmailVerification ? "Enabled" : "Disabled"}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={requireEmailVerification}
                aria-label="Toggle registration email verification"
                disabled={loading || saving}
                onClick={() => onToggleEmailVerification(!requireEmailVerification)}
                className={`relative inline-flex h-7 w-13 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 ${
                  requireEmailVerification ? "bg-indigo-600" : "bg-slate-300"
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                    requireEmailVerification ? "translate-x-6" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Switch 2: Carousel Visibility */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl border border-slate-200 bg-slate-50/50">
            <div className="flex items-start gap-3.5">
              <div
                className={`p-2.5 rounded-xl border shrink-0 ${
                  showCarousel
                    ? "bg-emerald-50 border-emerald-200 text-emerald-600"
                    : "bg-slate-100 border-slate-200 text-slate-500"
                }`}
              >
                <Images className="w-5 h-5" />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-900">
                    Landing &amp; Student Dashboard Carousel
                  </h3>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                      showCarousel
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-slate-100 text-slate-600 border-slate-200"
                    }`}
                  >
                    <span>{showCarousel ? "ON (Visible)" : "OFF (Hidden)"}</span>
                  </span>
                </div>

                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed max-w-2xl">
                  Turn carousel banners <strong>ON</strong> or <strong>OFF</strong> globally on both
                  the Landing Page and the bottom of the Student Dashboard.
                </p>

                {updatedAt && (
                  <p className="text-[11px] text-slate-400 mt-2">
                    Last updated:{" "}
                    {new Date(updatedAt).toLocaleString(undefined, {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
              <span className="text-xs font-semibold text-slate-600">
                {saving ? "Saving..." : showCarousel ? "Enabled" : "Disabled"}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={showCarousel}
                aria-label="Toggle carousel visibility"
                disabled={loading || saving}
                onClick={() => onToggleShowCarousel(!showCarousel)}
                className={`relative inline-flex h-7 w-13 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 ${
                  showCarousel ? "bg-indigo-600" : "bg-slate-300"
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                    showCarousel ? "translate-x-6" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Admin Account Security: Change Password & Forgot Password */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-600">
              <KeyRound className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Admin Account Security</h2>
              <p className="text-[11px] text-slate-500">
                Change or reset your Admin password via Email OTP verification.
              </p>
            </div>
          </div>

          <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => {
                setSecurityMode("change");
                setSecError(null);
                setSecSuccess(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                securityMode === "change"
                  ? "bg-white text-indigo-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Change Password
            </button>
            <button
              type="button"
              onClick={() => {
                setSecurityMode("forgot");
                setSecError(null);
                setSecSuccess(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                securityMode === "forgot"
                  ? "bg-white text-indigo-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Forgot Password
            </button>
          </div>
        </div>

        <div className="p-6 space-y-4">
          {secError && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-semibold text-rose-700 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{secError}</span>
            </div>
          )}

          {secSuccess && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-semibold text-emerald-700 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{secSuccess}</span>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowPasswords((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 cursor-pointer"
            >
              {showPasswords ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{showPasswords ? "Hide Passwords" : "Show Passwords"}</span>
            </button>
          </div>

          {securityMode === "change" ? (
            <form
              onSubmit={changeOtpSentTo ? handleConfirmChangePassword : handleSendChangeOtp}
              className="space-y-4 max-w-2xl"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Current Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPasswords ? "text" : "password"}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      disabled={Boolean(changeOtpSentTo)}
                      required
                      placeholder="Enter current password"
                      className="w-full pl-9 pr-3 py-2.5 text-xs font-semibold border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    New Login Email (Optional)
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      disabled={Boolean(changeOtpSentTo)}
                      placeholder="Leave blank to keep current email"
                      className="w-full pl-9 pr-3 py-2.5 text-xs font-semibold border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    New Strong Password
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPasswords ? "text" : "password"}
                      value={changeNewPassword}
                      onChange={(e) => setChangeNewPassword(e.target.value)}
                      required
                      placeholder="Create strong password"
                      className="w-full pl-9 pr-3 py-2.5 text-xs font-semibold border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPasswords ? "text" : "password"}
                      value={changeConfirmPassword}
                      onChange={(e) => setChangeConfirmPassword(e.target.value)}
                      required
                      placeholder="Re-enter new password"
                      className="w-full pl-9 pr-3 py-2.5 text-xs font-semibold border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>

              <PasswordStrengthChecklist
                password={changeNewPassword}
                confirmPassword={changeConfirmPassword}
              />

              {changeOtpSentTo && (
                <div className="rounded-xl bg-indigo-50/70 border border-indigo-200 p-4 space-y-2.5">
                  <div className="text-xs font-bold text-indigo-900">
                    Enter 6-digit OTP sent to {changeOtpSentTo}
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="text"
                      maxLength={6}
                      value={changeOtp}
                      onChange={(e) => setChangeOtp(e.target.value.replace(/\D/g, ""))}
                      placeholder="6-digit OTP"
                      className="w-full sm:w-44 px-3.5 py-2 text-sm font-mono font-bold tracking-widest border border-indigo-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <button
                      type="button"
                      disabled={secLoading}
                      onClick={() => {
                        setChangeOtpSentTo(null);
                        setChangeOtp("");
                      }}
                      className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      Edit Details
                    </button>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={secLoading}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs disabled:opacity-50 cursor-pointer"
                >
                  {secLoading
                    ? "Processing..."
                    : changeOtpSentTo
                    ? "Verify OTP & Update Password"
                    : "Send Verification OTP"}
                </button>
                <span className="text-[11px] text-slate-500">
                  Email verification ke baad naya Email ID &amp; Password mail par send hoga.
                </span>
              </div>
            </form>
          ) : (
            <form onSubmit={handleResetForgotPassword} className="space-y-4 max-w-2xl">
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-slate-900">
                    Step 1: Verify via Admin Email OTP
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {forgotOtpSentTo
                      ? `OTP dispatched to ${forgotOtpSentTo}`
                      : "Send a 6-digit verification code to your registered admin email."}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={secLoading}
                  onClick={handleSendForgotOtp}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shrink-0 disabled:opacity-50 cursor-pointer"
                >
                  {secLoading ? "Sending..." : forgotOtpSentTo ? "Resend OTP" : "Send Email OTP"}
                </button>
              </div>

              {forgotOtpSentTo && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        6-Digit Email OTP
                      </label>
                      <input
                        type="text"
                        maxLength={6}
                        value={forgotOtp}
                        onChange={(e) => setForgotOtp(e.target.value.replace(/\D/g, ""))}
                        required
                        placeholder="000000"
                        className="w-full px-3.5 py-2.5 text-sm font-mono font-bold tracking-widest border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        New Strong Password
                      </label>
                      <input
                        type={showPasswords ? "text" : "password"}
                        value={forgotNewPassword}
                        onChange={(e) => setForgotNewPassword(e.target.value)}
                        required
                        placeholder="Strong password"
                        className="w-full px-3.5 py-2.5 text-xs font-semibold border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Confirm Password
                      </label>
                      <input
                        type={showPasswords ? "text" : "password"}
                        value={forgotConfirmPassword}
                        onChange={(e) => setForgotConfirmPassword(e.target.value)}
                        required
                        placeholder="Confirm password"
                        className="w-full px-3.5 py-2.5 text-xs font-semibold border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  <PasswordStrengthChecklist
                    password={forgotNewPassword}
                    confirmPassword={forgotConfirmPassword}
                  />

                  <button
                    type="submit"
                    disabled={secLoading}
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs disabled:opacity-50 cursor-pointer"
                  >
                    {secLoading ? "Resetting..." : "Verify OTP & Reset Password"}
                  </button>
                </>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
