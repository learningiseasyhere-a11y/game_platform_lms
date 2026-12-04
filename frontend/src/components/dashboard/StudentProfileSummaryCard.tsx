"use client";

import React from "react";
import { ApiUser, ReferralStatsResponse, StudentActivityLanguage } from "@/lib/api";
import {
  BookOpen,
  Crown,
  Edit3,
  Gift,
  Globe,
  Mail,
  MapPin,
  Phone,
  School,
  Sparkles,
} from "lucide-react";

interface StudentProfileSummaryCardProps {
  user: ApiUser | null;
  displayClass: string;
  hasActiveSubscription: boolean;
  isDemoCompleted: boolean;
  referralStats: ReferralStatsResponse | null;
  availableLanguages: StudentActivityLanguage[];
  activeLangCode: string;
  switchingLang: boolean;
  progressPercent: number;
  maxCp: number;
  totalCp: number;
  onLanguageSwitch: (code: string) => void;
  onOpenPaywall: () => void;
  onOpenReferAndEarn: () => void;
  onOpenProfileModal: () => void;
}

export function StudentProfileSummaryCard({
  user,
  displayClass,
  hasActiveSubscription,
  isDemoCompleted,
  referralStats,
  availableLanguages,
  activeLangCode,
  switchingLang,
  progressPercent,
  maxCp,
  totalCp,
  onLanguageSwitch,
  onOpenPaywall,
  onOpenReferAndEarn,
  onOpenProfileModal,
}: StudentProfileSummaryCardProps) {
  const firstName = user?.fullName?.split(" ")[0] || "Student";

  return (
    <div className="bg-light-surface border border-light-outline-variant rounded-3xl p-5 sm:p-6 shadow-md shadow-light-primary/5 relative overflow-hidden">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-4 min-w-0">
          <div className="relative shrink-0 flex items-center justify-center">
            <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl bg-sky-tint p-1 border-2 border-light-primary/25 shadow-sm overflow-hidden">
              <img
                src="/stitch/student-avatar.png"
                alt={user?.fullName || "Student Avatar"}
                className="w-full h-full rounded-xl object-cover select-none"
              />
            </div>
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-extrabold text-light-on-surface tracking-tight truncate leading-tight">
                Hi, {firstName}!
              </h1>
              {user?.fullName && user.fullName !== firstName && (
                <span className="text-xs font-bold text-light-on-surface-variant truncate">
                  ({user.fullName})
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs mt-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-sky-tint border border-light-secondary/25 rounded-xl font-extrabold text-light-on-secondary-container text-[11px]">
                <BookOpen className="w-3 h-3 text-light-secondary" />
                <span>{displayClass}</span>
              </span>

              {hasActiveSubscription ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-mint-tint border border-success/25 rounded-xl font-extrabold text-on-success-container text-[11px]">
                  <Crown className="w-3 h-3 text-success" />
                  <span>Premium Active</span>
                </span>
              ) : (
                <button
                  onClick={onOpenPaywall}
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-yellow-tint hover:bg-sunny-yellow/30 border border-sunny-yellow/40 rounded-xl font-extrabold text-light-on-tertiary-container text-[11px] cursor-pointer transition-colors"
                >
                  <Sparkles className="w-3 h-3 text-sunny-yellow" />
                  <span>{isDemoCompleted ? "Upgrade to Unlock" : "Free Demo"}</span>
                </button>
              )}

              {user?.schoolName && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-light-surface-variant border border-light-outline-variant rounded-xl font-bold text-light-on-surface-variant text-[11px]">
                  <School className="w-3 h-3 text-light-primary" />
                  <span className="truncate max-w-[180px]">{user.schoolName}</span>
                </span>
              )}

              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-light-surface-variant border border-light-outline-variant rounded-xl font-bold text-light-on-surface-variant text-[11px]">
                <Mail className="w-3 h-3 text-light-secondary" />
                <span className="truncate max-w-[190px]">{user?.email}</span>
              </span>

              {user?.mobileNumber && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-light-surface-variant border border-light-outline-variant rounded-xl font-bold text-light-on-surface-variant text-[11px]">
                  <Phone className="w-3 h-3 text-success" />
                  <span>{user.mobileNumber}</span>
                </span>
              )}

              {(user?.city || user?.state) && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-light-surface-variant border border-light-outline-variant rounded-xl font-bold text-light-on-surface-variant text-[11px]">
                  <MapPin className="w-3 h-3 text-coral-orange" />
                  <span>{[user.city, user.state].filter(Boolean).join(", ")}</span>
                </span>
              )}

              {user?.referralCode && (
                <button
                  onClick={onOpenReferAndEarn}
                  title="Open Refer & Earn to invite friends and track referrals!"
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-purple-tint hover:bg-light-primary/15 border border-light-primary/20 rounded-xl font-extrabold text-light-on-primary-container text-[11px] cursor-pointer transition-colors"
                >
                  <Gift className="w-3 h-3 text-light-primary" />
                  <span>
                    Referred: {referralStats?.totalInvited ?? 0}/
                    {referralStats?.settings.maxReferralsPerStudent ?? 5}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right Actions */}
        <div className="shrink-0 flex flex-wrap items-center gap-2.5">
          {availableLanguages.length > 0 && (
            <label
              className="px-3 py-2 bg-light-surface hover:bg-light-surface-variant border border-light-outline rounded-xl shadow-xs flex items-center gap-2 transition-colors"
              title="Change Default Activity Language"
            >
              <Globe className="w-4 h-4 text-light-secondary shrink-0" />
              <div className="leading-tight">
                <span className="block text-[9px] font-extrabold uppercase tracking-wider text-light-on-surface-variant">
                  Language
                </span>
                <select
                  value={activeLangCode}
                  disabled={switchingLang}
                  onChange={(e) => onLanguageSwitch(e.target.value)}
                  className="bg-transparent text-xs font-extrabold text-light-on-surface focus:outline-none cursor-pointer pr-1"
                  aria-label="Change preferred language"
                >
                  {availableLanguages.map((lang) => (
                    <option key={lang.languageCode} value={lang.languageCode}>
                      {lang.languageName}
                    </option>
                  ))}
                </select>
              </div>
            </label>
          )}

          {user?.referralCode && (
            <button
              onClick={onOpenReferAndEarn}
              className="px-3.5 py-2.5 bg-yellow-tint hover:bg-sunny-yellow/35 text-light-on-tertiary-container font-extrabold border border-sunny-yellow/40 border-b-3 border-b-sunny-yellow/70 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Gift className="w-3.5 h-3.5 text-coral-orange" />
              <span>Refer &amp; Earn</span>
              {(referralStats?.rewardWalletBalance ?? 0) > 0 && (
                <span className="px-1.5 py-0.5 rounded-md bg-light-surface text-[10px] font-mono font-bold text-light-on-surface">
                  ₹{referralStats?.rewardWalletBalance}
                </span>
              )}
            </button>
          )}

          <button
            onClick={onOpenProfileModal}
            className="px-3.5 py-2.5 bg-light-surface hover:bg-purple-tint/50 text-light-primary font-extrabold border border-light-outline border-b-3 border-b-light-outline rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5 text-light-primary" />
            <span>My Profile</span>
          </button>
        </div>
      </div>

      {/* Overall Linear Progress Bar */}
      <div className="mt-4 pt-3.5 border-t border-light-outline-variant">
        <div className="flex items-center justify-between text-xs font-extrabold text-light-on-surface mb-1.5">
          <span>Total Progress: {progressPercent}% Complete</span>
          <span className="text-light-primary font-mono">
            {maxCp} / {totalCp} Checkpoints
          </span>
        </div>
        <div className="w-full bg-light-surface-variant h-3 rounded-full overflow-hidden p-0.5 border border-light-outline-variant">
          <div
            className="bg-gradient-to-r from-light-primary via-[#8B5CF6] to-mint-green h-full rounded-full transition-all duration-700"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>
    </div>
  );
}
