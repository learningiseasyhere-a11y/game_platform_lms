"use client";

import React, { useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { getDeviceLabel, getOrCreateDevicePublicKey } from "@/lib/device-binding";
import { EduDoodleBackground } from "@/components/EduDoodleBackground";
import {
  ShieldAlert,
  Lock,
  Mail,
  ArrowRight,
  Laptop,
  Rocket,
  Eye,
  EyeOff,
  ArrowLeft,
} from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDeviceLocked, setIsDeviceLocked] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);
    setIsDeviceLocked(false);

    try {
      const deviceLabel = getDeviceLabel();
      const clientPublicKeySpki = await getOrCreateDevicePublicKey();

      const res = await api.login({
        email,
        password,
        deviceLabel,
        clientPublicKeySpki,
      });

      if (!res.success) {
        if (res.error?.code === "DEVICE_LOCKED") {
          setIsDeviceLocked(true);
          setErrorMessage(res.error.message);
        } else {
          setErrorMessage(res.error?.message || "Login failed. Please check your credentials.");
        }
        setLoading(false);
        return;
      }

      if (res.data?.user.role === "ADMIN") {
        window.location.href = "/admin";
      } else if (res.data?.user.role === "SALES") {
        window.location.href = "/sales";
      } else {
        window.location.href = "/dashboard";
      }
    } catch {
      setErrorMessage("An unexpected error occurred. Please check if backend is running.");
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen flex flex-col justify-center p-4 sm:p-6 lg:p-8 font-body">
      <EduDoodleBackground />

      <div className="relative z-10 max-w-5xl w-full mx-auto">
        {/* Back to Home pill */}
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-light-surface border border-light-outline-variant text-light-on-surface text-xs font-extrabold hover:bg-purple-tint transition-colors shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>

          <Link href="/" className="flex items-center gap-2 lg:hidden">
            <img
              src="/logo.jpeg"
              alt="DMNV Logo"
              className="w-11 h-11 sm:w-18 sm:h-18 rounded-lg object-contain bg-white border border-light-outline-variant p-0.5 shrink-0"
            />
            <span className="font-extrabold text-light-on-surface text-sm">XYZSoftware</span>
          </Link>

          <img
            src="/sub-logo.jpeg"
            alt="Partner Emblem"
            className="hidden lg:block w-9 h-9 rounded-xl object-contain bg-white border border-light-outline-variant p-0.5 shadow-xs"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Hero Column */}
          <div className="hidden lg:flex lg:col-span-6 flex-col items-center text-center space-y-6">
            <div className="w-full bg-light-surface border border-light-outline-variant rounded-3xl p-4 shadow-xl shadow-light-primary/10">
              <div className="rounded-2xl overflow-hidden bg-sky-tint/40">
                <img
                  src="/stitch/login-hero.png"
                  alt="Students learning excitedly with laptops and games"
                  className="w-full h-auto object-cover block"
                />
              </div>
            </div>

            <div className="space-y-2 max-w-md">
              <h2 className="text-3xl font-extrabold text-light-on-surface tracking-tight">
                Welcome Back, Superstar!
              </h2>
              <p className="text-sm font-semibold text-light-on-surface-variant leading-relaxed">
                Pick up right where you left off in your interactive quests and earn new completion badges on your authorized learning device.
              </p>
            </div>
          </div>

          {/* Right Login Card */}
          <div className="lg:col-span-6 w-full max-w-md mx-auto">
            <div className="bg-light-surface border border-light-outline-variant rounded-3xl p-7 sm:p-9 shadow-xl shadow-light-primary/10">
              {/* Header */}
              <div className="text-center mb-6">
                <div className="inline-flex w-14 h-14 items-center justify-center rounded-2xl bg-purple-tint border border-light-primary/20 text-light-primary mb-4 shadow-xs">
                  <Rocket className="w-7 h-7" />
                </div>
                <h1 className="text-2xl font-extrabold text-light-on-surface tracking-tight">
                  Sign In to XYZSoftware
                </h1>
                <p className="text-light-on-surface-variant text-xs sm:text-sm font-semibold mt-1">
                  Access your lessons from your authorized study device
                </p>
              </div>

              {/* Device Verification Status Banner */}
              <div className="mb-5 p-3.5 bg-mint-tint/70 rounded-2xl border border-success/25 flex items-center gap-2.5 text-on-success-container text-xs font-bold">
                <Laptop className="w-4 h-4 text-success shrink-0" />
                <span>Single-device lock active. Current device binding verified.</span>
              </div>

              {/* Device Locked Error Banner */}
              {isDeviceLocked && (
                <div className="mb-5 p-4 bg-light-error-container border-2 border-light-error/30 rounded-2xl text-left">
                  <div className="flex items-start gap-3">
                    <ShieldAlert className="w-5 h-5 text-light-error shrink-0 mt-0.5" />
                    <div>
                      <p className="text-light-on-error-container font-extrabold text-xs sm:text-sm leading-snug">
                        {errorMessage}
                      </p>
                      <p className="text-light-on-error-container/85 text-xs font-semibold mt-1.5 leading-relaxed">
                        This student account is locked to another laptop or browser. Visit the Helpdesk below to request a quick device reset.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* General Error Banner */}
              {!isDeviceLocked && errorMessage && (
                <div className="mb-5 p-4 bg-yellow-tint border border-sunny-yellow/40 rounded-2xl text-light-on-tertiary-container text-xs font-bold flex items-center gap-2.5">
                  <ShieldAlert className="w-4 h-4 shrink-0 text-sunny-yellow" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-extrabold text-light-on-surface mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@example.com"
                      className="w-full pl-10 pr-4 py-3 bg-light-surface border border-light-outline rounded-xl text-light-on-surface placeholder:text-light-on-surface-variant/60 text-sm font-semibold focus:outline-none focus:border-light-primary focus:ring-4 focus:ring-purple-tint transition-all"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-extrabold text-light-on-surface">
                      Password
                    </label>
                    <Link
                      href="/helpdesk"
                      className="text-[11px] font-bold text-light-primary hover:underline"
                    >
                      Contact Admin to reset
                    </Link>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-11 py-3 bg-light-surface border border-light-outline rounded-xl text-light-on-surface placeholder:text-light-on-surface-variant/60 text-sm font-semibold focus:outline-none focus:border-light-primary focus:ring-4 focus:ring-purple-tint transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant hover:text-light-on-surface cursor-pointer p-1 rounded-lg focus:outline-none transition-colors"
                      tabIndex={-1}
                      title={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 py-3.5 px-5 bg-light-primary hover:bg-purple-hover text-white font-extrabold rounded-2xl text-sm border-b-4 border-[#4C1D95] active:translate-y-0.5 active:border-b-2 transition-all shadow-lg shadow-light-primary/20 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {loading ? (
                    <span>Verifying Device &amp; Signing In...</span>
                  ) : (
                    <>
                      <span>Let&apos;s Start Learning!</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Footer */}
              <div className="mt-7 pt-5 border-t border-light-outline-variant text-center space-y-2">
                <p className="text-light-on-surface-variant text-xs font-semibold">
                  New Student?{" "}
                  <Link
                    href="/register"
                    className="text-light-primary hover:underline font-extrabold"
                  >
                    Create your account
                  </Link>
                </p>
                <p className="text-light-on-surface-variant text-xs font-semibold">
                  Need device unlock or login help?{" "}
                  <Link
                    href="/helpdesk"
                    className="text-light-secondary hover:underline font-extrabold"
                  >
                    Contact Admin Helpdesk
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
