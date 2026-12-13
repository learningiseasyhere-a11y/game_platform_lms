"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { api, ClassItem, LanguageItem } from "@/lib/api";
import { getDeviceLabel, getOrCreateDevicePublicKey } from "@/lib/device-binding";
import { EduDoodleBackground } from "@/components/EduDoodleBackground";
import {
  User,
  Mail,
  Phone,
  BookOpen,
  School,
  MapPin,
  Lock,
  ArrowRight,
  ArrowLeft,
  Rocket,
  ChevronDown,
  Eye,
  EyeOff,
  ShieldCheck,
  X,
  RotateCcw,
  Gift,
  Sparkles,
  Globe,
  Laptop,
  MonitorCheck,
  AlertTriangle,
} from "lucide-react";

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    mobileNumber: "",
    classGrade: "",
    schoolName: "",
    city: "",
    state: "",
    preferredLanguage: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [classesList, setClassesList] = useState<ClassItem[]>([]);
  const [loadingClasses, setLoadingClasses] = useState(true);
  const [languagesList, setLanguagesList] = useState<LanguageItem[]>([]);
  const [loadingLanguages, setLoadingLanguages] = useState(true);
  const [loading, setLoading] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [requireEmailVerification, setRequireEmailVerification] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // OTP Verification Modal state
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [showDeviceNoticeModal, setShowDeviceNoticeModal] = useState(true);
  const [isSmallScreen, setIsSmallScreen] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [otpCountdown, setOtpCountdown] = useState(0);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [otpSuccessMsg, setOtpSuccessMsg] = useState<string | null>(null);

  // Shareable Referral Link (?ref=CODE) state
  const [referralCode, setReferralCode] = useState("");
  const [referralInfo, setReferralInfo] = useState<{
    valid: boolean;
    referrerName?: string;
    discountType?: "FLAT" | "PERCENT";
    discountValue?: number;
    reason?: string;
  } | null>(null);

  useEffect(() => {
    setIsSmallScreen(window.innerWidth < 1024);
    const params = new URLSearchParams(window.location.search);
    const refParam = params.get("ref");
    if (refParam && refParam.trim()) {
      const clean = refParam.trim().toUpperCase();
      setReferralCode(clean);
      api.getPublicReferralInfo(clean).then((res) => {
        if (res.success && res.data) {
          setReferralInfo(res.data);
        }
      });
    }
  }, []);

  useEffect(() => {
    async function loadDropdowns() {
      try {
        const [clsRes, langRes, settingsRes] = await Promise.all([
          api.getActiveClasses(),
          api.getActiveLanguages(),
          api.getPublicPlatformSettings(),
        ]);
        if (settingsRes.success && settingsRes.data) {
          setRequireEmailVerification(Boolean(settingsRes.data.requireEmailVerification));
        }
        if (clsRes.success && clsRes.data?.classes) {
          setClassesList(clsRes.data.classes);
        }
        if (langRes.success && langRes.data?.languages) {
          setLanguagesList(langRes.data.languages);
          const firstLang = langRes.data.languages[0];
          if (firstLang) {
            setFormData((prev) => ({
              ...prev,
              preferredLanguage: prev.preferredLanguage || firstLang.code,
            }));
          }
        }
      } catch (err) {
        console.error("Failed to load registration dropdowns:", err);
      } finally {
        setLoadingClasses(false);
        setLoadingLanguages(false);
      }
    }
    loadDropdowns();
  }, []);

  // Timer for OTP countdown
  useEffect(() => {
    if (otpCountdown <= 0) return;
    const interval = setInterval(() => {
      setOtpCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [otpCountdown]);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  }

  // Step 1: Validate form and send OTP code to email
  async function handleInitialSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage(null);

    if (!formData.classGrade) {
      setErrorMessage("Please select your class");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setErrorMessage("Passwords do not match");
      return;
    }

    if (formData.password.length < 8) {
      setErrorMessage("Password must be at least 8 characters");
      return;
    }

    if (!requireEmailVerification) {
      setLoading(true);
      try {
        const deviceLabel = getDeviceLabel();
        const clientPublicKeySpki = await getOrCreateDevicePublicKey();

        const res = await api.register({
          fullName: formData.fullName,
          mobileNumber: formData.mobileNumber,
          classGrade: formData.classGrade,
          schoolName: formData.schoolName,
          city: formData.city,
          state: formData.state,
          preferredLanguage: formData.preferredLanguage || languagesList[0]?.code || "en",
          email: formData.email,
          password: formData.password,
          referralCode: referralCode.trim() || undefined,
          deviceLabel,
          clientPublicKeySpki,
        });

        if (!res.success) {
          setErrorMessage(res.error?.message || "Registration failed. Please check your details.");
          setLoading(false);
          return;
        }

        window.location.href = "/dashboard";
      } catch {
        setErrorMessage("An unexpected error occurred. Please ensure backend is running.");
        setLoading(false);
      }
      return;
    }

    setSendingOtp(true);

    try {
      const otpRes = await api.sendRegistrationOtp({
        email: formData.email,
        fullName: formData.fullName,
      });

      if (!otpRes.success) {
        setErrorMessage(otpRes.error?.message || "Failed to send verification code");
        setSendingOtp(false);
        return;
      }

      setOtpCode("");
      setOtpError(null);
      setOtpSuccessMsg(`Verification code sent to ${formData.email}`);
      setOtpCountdown(45);
      setShowOtpModal(true);
    } catch {
      setErrorMessage("Unable to send verification code. Please check your internet connection.");
    } finally {
      setSendingOtp(false);
    }
  }

  // Resend OTP code
  async function handleResendOtp() {
    if (otpCountdown > 0 || sendingOtp) return;
    if (!requireEmailVerification) {
      setLoading(true);
      try {
        const deviceLabel = getDeviceLabel();
        const clientPublicKeySpki = await getOrCreateDevicePublicKey();

        const res = await api.register({
          fullName: formData.fullName,
          mobileNumber: formData.mobileNumber,
          classGrade: formData.classGrade,
          schoolName: formData.schoolName,
          city: formData.city,
          state: formData.state,
          preferredLanguage: formData.preferredLanguage || languagesList[0]?.code || "en",
          email: formData.email,
          password: formData.password,
          referralCode: referralCode.trim() || undefined,
          deviceLabel,
          clientPublicKeySpki,
        });

        if (!res.success) {
          setErrorMessage(res.error?.message || "Registration failed. Please check your details.");
          setLoading(false);
          return;
        }

        window.location.href = "/dashboard";
      } catch {
        setErrorMessage("An unexpected error occurred. Please ensure backend is running.");
        setLoading(false);
      }
      return;
    }

    setSendingOtp(true);
    setOtpError(null);

    try {
      const res = await api.sendRegistrationOtp({
        email: formData.email,
        fullName: formData.fullName,
      });

      if (res.success) {
        setOtpSuccessMsg(`A new code was sent to ${formData.email}`);
        setOtpCountdown(45);
      } else {
        setOtpError(res.error?.message || "Failed to resend code");
      }
    } catch {
      setOtpError("Network error. Please try again.");
    } finally {
      setSendingOtp(false);
    }
  }

  // Step 2: Submit Registration with OTP
  async function handleFinalRegister(e: React.FormEvent) {
    e.preventDefault();
    setOtpError(null);

    if (otpCode.trim().length !== 6) {
      setOtpError("Please enter the complete 6-digit code");
      return;
    }

    setLoading(true);

    try {
      const deviceLabel = getDeviceLabel();
      const clientPublicKeySpki = await getOrCreateDevicePublicKey();

      const res = await api.register({
        fullName: formData.fullName,
        mobileNumber: formData.mobileNumber,
        classGrade: formData.classGrade,
        schoolName: formData.schoolName,
        city: formData.city,
        state: formData.state,
        preferredLanguage: formData.preferredLanguage || languagesList[0]?.code || "en",
        email: formData.email,
        password: formData.password,
        otp: otpCode.trim(),
        referralCode: referralCode.trim() || undefined,
        deviceLabel,
        clientPublicKeySpki,
      });

      if (!res.success) {
        setOtpError(res.error?.message || "Registration failed. Please check your code.");
        setLoading(false);
        return;
      }

      window.location.href = "/dashboard";
    } catch {
      setOtpError("An unexpected error occurred. Please ensure backend is running.");
      setLoading(false);
    }
  }

  const inputClassName =
    "w-full pl-10 pr-4 py-2.5 bg-light-surface border border-light-outline rounded-xl text-light-on-surface placeholder:text-light-on-surface-variant/60 text-sm font-semibold focus:outline-none focus:border-light-primary focus:ring-4 focus:ring-purple-tint transition-all";

  return (
    <div className="relative min-h-screen flex flex-col justify-center py-8 px-4 sm:px-6 lg:px-8 font-body">
      <EduDoodleBackground />

      {/* Attractive Desktop/Laptop & Device-Lock Recommendation Dialog */}
      {showDeviceNoticeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-lg rounded-3xl bg-white border border-purple-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-fuchsia-600 px-6 py-5 text-white">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
                    <Laptop className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <span className="inline-block text-[10px] font-extrabold uppercase tracking-widest bg-white/20 px-2.5 py-0.5 rounded-full mb-1">
                      Important Before Registration
                    </span>
                    <h2 className="text-lg sm:text-xl font-extrabold leading-tight">
                      Use Laptop or Desktop for Best Experience
                    </h2>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-4 text-slate-700">
              {isSmallScreen && (
                <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 flex items-start gap-2.5 text-xs font-semibold text-amber-900">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    You appear to be on a mobile or tablet screen. We strongly recommend switching to your{" "}
                    <strong>Laptop or Desktop</strong> before registering!
                  </span>
                </div>
              )}

              <div className="rounded-2xl bg-indigo-50/70 border border-indigo-100 p-4 flex items-start gap-3">
                <MonitorCheck className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm leading-relaxed">
                  <div className="font-bold text-slate-900">Better Learning &amp; Gameplay</div>
                  <p className="text-slate-600 mt-0.5">
                    Interactive games, lessons, and activities are designed for{" "}
                    <strong>Laptop / Desktop</strong> screens for smooth controls and full clarity.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-rose-50/70 border border-rose-200 p-4 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm leading-relaxed">
                  <div className="font-bold text-slate-900">Single-Device Lock Restriction</div>
                  <p className="text-slate-600 mt-0.5">
                    Once your account is registered, it gets <strong>locked to that device</strong>.
                    After device lock, switching to another device may be restricted and require admin approval.
                  </p>
                </div>
              </div>

              <div className="pt-1 flex flex-col sm:flex-row items-center justify-end gap-2.5">
                <Link
                  href="/"
                  className="w-full sm:w-auto text-center px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Back to Home
                </Link>
                <button
                  type="button"
                  onClick={() => setShowDeviceNoticeModal(false)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-xs sm:text-sm font-bold shadow-md transition-all cursor-pointer"
                >
                  <span>I Understand, Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="relative z-10 max-w-6xl w-full mx-auto">
        {/* Top bar */}
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-light-surface border border-light-outline-variant text-light-on-surface text-xs font-extrabold hover:bg-purple-tint transition-colors shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>

          <Link href="/" className="flex items-center gap-2.5">
            <img
              src="/logo.jpeg"
              alt="DMNV Logo"
              className="w-11 h-11 sm:w-18 sm:h-18 rounded-lg object-contain bg-white border border-light-outline-variant p-0.5 shrink-0"
            />
            <span className="font-extrabold text-light-on-surface text-sm">XYZSoftware</span>
            <img
              src="/sub-logo.jpeg"
              alt="Partner Emblem"
              className="w-8 h-8 rounded-lg object-contain bg-white border border-light-outline-variant p-0.5"
            />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Sticky Adventure Panel */}
          <div className="hidden lg:flex lg:col-span-5 lg:sticky lg:top-8 flex-col space-y-5">
            <div className="bg-light-surface border border-light-outline-variant rounded-3xl p-4 shadow-xl shadow-light-primary/10">
              <div className="rounded-2xl overflow-hidden bg-purple-tint/35">
                <img
                  src="/stitch/register-hero.png"
                  alt="Students starting their interactive learning quest"
                  className="w-full h-auto object-cover block"
                />
              </div>
              <div className="px-2 pt-4 pb-2 space-y-1.5">
                <h2 className="text-2xl font-extrabold text-light-on-surface tracking-tight">
                  Your Learning Adventure Starts Here!
                </h2>
                <p className="text-xs sm:text-sm font-semibold text-light-on-surface-variant leading-relaxed">
                  Join thousands of school learners playing interactive stages in Math, English, and Logic—complete with instant progress checkpoints.
                </p>
              </div>
            </div>

            {/* Safe Single Device Banner */}
            <div className="p-4 bg-mint-tint/85 border border-success/25 rounded-2xl flex items-start gap-3 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-success text-white flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-on-success-container">
                  One Safe Learning Device
                </h3>
                <p className="text-xs font-semibold text-on-success-container/85 mt-0.5 leading-relaxed">
                  For your child&apos;s security, each student account binds cleanly to this study laptop or tablet to keep progress protected.
                </p>
              </div>
            </div>
          </div>

          {/* Right Form Card with modern top-to-middle glare */}
          <div className="lg:col-span-7 relative overflow-hidden bg-gradient-to-b from-[#ECE6FF] via-[#F6F8FF] via-50% to-white border border-light-outline-variant rounded-3xl p-6 sm:p-8 shadow-xl shadow-light-primary/10">
            {/* Soft Glass / Ambient Glare Layer (top to middle) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-80 z-0"
            >
              <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[120%] h-64 rounded-[100%] bg-gradient-to-b from-white/95 via-sky-tint/45 to-transparent blur-2xl" />
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent" />
            </div>

            <div className="relative z-10">
            {/* Card Header */}
            <div className="flex items-center gap-4 mb-6 pb-5 border-b border-light-outline-variant/80">
              <div className="w-12 h-12 rounded-2xl bg-white/90 border border-light-primary/20 text-light-primary flex items-center justify-center shrink-0 shadow-xs">
                <Rocket className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-extrabold text-light-on-surface tracking-tight">
                  Student Registration
                </h1>
                <p className="text-light-on-surface-variant text-xs sm:text-sm font-semibold">
                  {requireEmailVerification
                    ? "Create your XYZSoftware account and verify via email"
                    : "Create your XYZSoftware account and bind this study device"}
                </p>
              </div>
            </div>

            {/* Referral Invite Banner */}
            {referralInfo?.valid && (
              <div className="mb-5 p-4 bg-mint-tint/80 border border-success/25 rounded-2xl flex items-start gap-3">
                <div className="p-2 rounded-xl bg-success text-white shrink-0">
                  <Gift className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-extrabold text-on-success-container flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Invited by {referralInfo.referrerName}!</span>
                  </div>
                  <p className="text-xs font-semibold text-on-success-container/90 mt-0.5">
                    {referralInfo.discountValue && referralInfo.discountValue > 0 ? (
                      <>
                        Complete registration to unlock{" "}
                        <strong>
                          {referralInfo.discountType === "PERCENT"
                            ? `${referralInfo.discountValue}% OFF`
                            : `₹${referralInfo.discountValue} OFF`}
                        </strong>{" "}
                        on your class plan! (Code:{" "}
                        <span className="font-mono font-bold">{referralCode}</span>)
                      </>
                    ) : (
                      <>
                        Registering through partner link (Code:{" "}
                        <span className="font-mono font-bold">{referralCode}</span>)
                      </>
                    )}
                  </p>
                </div>
              </div>
            )}

            {referralInfo && !referralInfo.valid && referralInfo.reason && (
              <div className="mb-5 p-3.5 bg-yellow-tint border border-sunny-yellow/40 rounded-2xl text-light-on-tertiary-container text-xs font-bold">
                {referralInfo.reason}
              </div>
            )}

            {/* Error Alert */}
            {errorMessage && (
              <div className="mb-5 p-4 bg-light-error-container border border-light-error/25 rounded-2xl text-light-on-error-container text-xs font-bold">
                {errorMessage}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleInitialSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="md:col-span-12">
                <label className="block text-xs font-extrabold text-light-on-surface mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    name="fullName"
                    required
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="Rohan Sharma"
                    className={inputClassName}
                  />
                </div>
              </div>

              <div className="md:col-span-6">
                <label className="block text-xs font-extrabold text-light-on-surface mb-1.5">
                  Mobile Number
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    name="mobileNumber"
                    required
                    value={formData.mobileNumber}
                    onChange={handleChange}
                    placeholder="9876543210"
                    className={inputClassName}
                  />
                </div>
              </div>

              <div className="md:col-span-6">
                <label className="block text-xs font-extrabold text-light-on-surface mb-1.5">
                  Class / Grade
                </label>
                <div className="relative">
                  <BookOpen className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    name="classGrade"
                    required
                    value={formData.classGrade}
                    onChange={handleChange}
                    disabled={loadingClasses}
                    className={`w-full pl-10 pr-9 py-2.5 bg-light-surface border border-light-outline rounded-xl text-sm font-semibold focus:outline-none focus:border-light-primary focus:ring-4 focus:ring-purple-tint transition-all appearance-none cursor-pointer ${
                      formData.classGrade
                        ? "text-light-on-surface"
                        : "text-light-on-surface-variant/60"
                    }`}
                  >
                    <option value="" disabled>
                      {loadingClasses ? "Loading classes..." : "-- Select Class / Grade --"}
                    </option>
                    {classesList.map((c) => (
                      <option key={c.id} value={c.name} className="text-light-on-surface">
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-light-on-surface-variant absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div className="md:col-span-12">
                <label className="block text-xs font-extrabold text-light-on-surface mb-1.5">
                  School Name
                </label>
                <div className="relative">
                  <School className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    name="schoolName"
                    required
                    value={formData.schoolName}
                    onChange={handleChange}
                    placeholder="Delhi Public School"
                    className={inputClassName}
                  />
                </div>
              </div>

              <div className="md:col-span-12">
                <label className="block text-xs font-extrabold text-light-on-surface mb-1.5">
                  Default Activity Language
                </label>
                <div className="relative">
                  <Globe className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    name="preferredLanguage"
                    required
                    value={formData.preferredLanguage}
                    onChange={handleChange}
                    disabled={loadingLanguages}
                    className={`w-full pl-10 pr-9 py-2.5 bg-light-surface border border-light-outline rounded-xl text-sm font-semibold focus:outline-none focus:border-light-primary focus:ring-4 focus:ring-purple-tint transition-all appearance-none cursor-pointer ${
                      formData.preferredLanguage
                        ? "text-light-on-surface"
                        : "text-light-on-surface-variant/60"
                    }`}
                  >
                    <option value="" disabled>
                      {loadingLanguages
                        ? "Loading languages..."
                        : "-- Select Default Language --"}
                    </option>
                    {languagesList.map((lang) => (
                      <option key={lang.id} value={lang.code} className="text-light-on-surface">
                        {lang.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-light-on-surface-variant absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div className="md:col-span-6">
                <label className="block text-xs font-extrabold text-light-on-surface mb-1.5">
                  City
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    name="city"
                    required
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="New Delhi"
                    className={inputClassName}
                  />
                </div>
              </div>

              <div className="md:col-span-6">
                <label className="block text-xs font-extrabold text-light-on-surface mb-1.5">
                  State
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    name="state"
                    required
                    value={formData.state}
                    onChange={handleChange}
                    placeholder="Delhi"
                    className={inputClassName}
                  />
                </div>
              </div>

              <div className="md:col-span-12">
                <label className="block text-xs font-extrabold text-light-on-surface mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="student@example.com"
                    className={inputClassName}
                  />
                </div>
              </div>

              <div className="md:col-span-6">
                <label className="block text-xs font-extrabold text-light-on-surface mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Min 8 chars"
                    className="w-full pl-10 pr-10 py-2.5 bg-light-surface border border-light-outline rounded-xl text-light-on-surface placeholder:text-light-on-surface-variant/60 text-sm font-semibold focus:outline-none focus:border-light-primary focus:ring-4 focus:ring-purple-tint transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant hover:text-light-on-surface cursor-pointer p-0.5 rounded-md focus:outline-none transition-colors"
                    tabIndex={-1}
                    title={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="md:col-span-6">
                <label className="block text-xs font-extrabold text-light-on-surface mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    required
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Repeat password"
                    className="w-full pl-10 pr-10 py-2.5 bg-light-surface border border-light-outline rounded-xl text-light-on-surface placeholder:text-light-on-surface-variant/60 text-sm font-semibold focus:outline-none focus:border-light-primary focus:ring-4 focus:ring-purple-tint transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant hover:text-light-on-surface cursor-pointer p-0.5 rounded-md focus:outline-none transition-colors"
                    tabIndex={-1}
                    title={showConfirmPassword ? "Hide password" : "Show password"}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="md:col-span-12 pt-2">
                <button
                  type="submit"
                  disabled={sendingOtp || loading}
                  className="w-full py-3.5 px-5 bg-light-primary hover:bg-purple-hover text-white font-extrabold rounded-2xl text-sm border-b-4 border-[#4C1D95] active:translate-y-0.5 active:border-b-2 transition-all shadow-lg shadow-light-primary/20 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {sendingOtp ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Sending Verification Code to Email...</span>
                    </>
                  ) : (
                    <>
                      <span>Create Account &amp; Bind Device</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Footer Links */}
            <div className="mt-6 pt-5 border-t border-light-outline-variant text-center space-y-2">
              <p className="text-light-on-surface-variant text-xs font-semibold">
                Already registered?{" "}
                <Link href="/login" className="text-light-primary hover:underline font-extrabold">
                  Sign In here
                </Link>
              </p>
              <p className="text-light-on-surface-variant text-xs font-semibold">
                Having OTP or registration issues?{" "}
                <Link href="/helpdesk" className="text-light-secondary hover:underline font-extrabold">
                  Contact Admin Helpdesk
                </Link>
              </p>
            </div>
            </div>
          </div>
        </div>
      </div>

      {/* Email OTP Verification Modal */}
      {showOtpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-light-on-surface/55 backdrop-blur-xs p-4">
          <div className="bg-light-surface border border-light-outline-variant rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setShowOtpModal(false)}
              className="absolute top-5 right-5 p-1.5 rounded-xl text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-variant transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center mb-5">
              <div className="w-14 h-14 rounded-2xl bg-purple-tint border border-light-primary/20 text-light-primary flex items-center justify-center mx-auto mb-3.5 shadow-xs">
                <Mail className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-extrabold text-light-on-surface tracking-tight">
                Verify Your Email
              </h3>
              <p className="text-xs sm:text-sm font-semibold text-light-on-surface-variant mt-1.5 leading-relaxed">
                We sent a 6-digit verification code to <br />
                <strong className="text-light-on-surface font-extrabold">{formData.email}</strong>.
                Enter the code below to activate your account.
              </p>
            </div>

            {otpError && (
              <div className="mb-4 p-3 bg-light-error-container border border-light-error/25 rounded-xl text-light-on-error-container text-xs text-center font-bold">
                {otpError}
              </div>
            )}

            {otpSuccessMsg && !otpError && (
              <div className="mb-4 p-3 bg-mint-tint border border-success/25 rounded-xl text-on-success-container text-xs text-center font-bold">
                {otpSuccessMsg}
              </div>
            )}

            <form onSubmit={handleFinalRegister} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-light-on-surface text-center mb-2">
                  Enter 6-Digit Code
                </label>
                <input
                  type="text"
                  maxLength={6}
                  required
                  autoFocus
                  value={otpCode}
                  onChange={(e) => {
                    const cleaned = e.target.value.replace(/\D/g, "");
                    setOtpCode(cleaned);
                    if (otpError) setOtpError(null);
                  }}
                  placeholder="123456"
                  className="w-full text-center font-mono text-3xl font-bold tracking-[0.4em] py-3 bg-light-surface-variant border border-light-outline rounded-2xl text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-4 focus:ring-purple-tint placeholder:text-light-on-surface-variant/40 placeholder:tracking-normal placeholder:font-normal placeholder:text-xl"
                />
              </div>

              <div className="text-center text-xs font-semibold text-light-on-surface-variant py-1">
                {otpCountdown > 0 ? (
                  <span>
                    Resend code in{" "}
                    <strong className="text-light-primary font-mono">{otpCountdown}s</strong>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={sendingOtp}
                    className="text-light-primary hover:underline font-extrabold cursor-pointer flex items-center justify-center gap-1.5 mx-auto disabled:opacity-50"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{sendingOtp ? "Sending code..." : "Resend Verification Code"}</span>
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={loading || otpCode.length !== 6}
                className="w-full py-3.5 px-5 bg-light-primary hover:bg-purple-hover text-white font-extrabold rounded-2xl text-sm border-b-4 border-[#4C1D95] active:translate-y-0.5 transition-all shadow-lg shadow-light-primary/20 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Verifying &amp; Activating...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Verify &amp; Activate Account</span>
                  </>
                )}
              </button>

              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => setShowOtpModal(false)}
                  className="text-xs font-bold text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
                >
                  Change Email Address / Edit Details
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
