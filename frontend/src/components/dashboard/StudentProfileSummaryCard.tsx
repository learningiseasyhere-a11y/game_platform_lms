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
  return (
    <div className="bg-white/90 backdrop-blur-xl border border-white/80 rounded-2xl sm:rounded-3xl p-4 sm:p-5 shadow-sm relative overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className="relative shrink-0 flex items-center justify-center">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-tr from-sky-400 via-indigo-500 to-pink-500 p-[2.5px] shadow-md shadow-indigo-500/20">
              <div className="w-full h-full rounded-full bg-white p-0.5 overflow-hidden">
                <img
                  src="/default_profile.jpeg"
                  alt={user?.fullName || "Student Profile"}
                  className="w-full h-full rounded-full object-cover select-none"
                />
              </div>
            </div>
          </div>

          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight truncate leading-tight">
              {user?.fullName || "Student"}
            </h1>

            <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-600 mt-1">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-indigo-50 border border-indigo-200/80 rounded-lg font-bold text-indigo-900 text-[11px] shadow-xs">
                <BookOpen className="w-3 h-3 text-indigo-600" />
                <span>{displayClass}</span>
              </span>

              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-white/95 border border-slate-200/90 rounded-lg font-medium text-slate-700 text-[11px] shadow-xs">
                <Mail className="w-3 h-3 text-blue-600" />
                <span className="truncate max-w-[200px]">{user?.email}</span>
              </span>

              {user?.schoolName && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-white/95 border border-slate-200/90 rounded-lg font-medium text-slate-700 text-[11px] shadow-xs">
                  <School className="w-3 h-3 text-purple-600" />
                  <span className="truncate max-w-[180px]">{user.schoolName}</span>
                </span>
              )}

              {user?.mobileNumber && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-white/95 border border-slate-200/90 rounded-lg font-medium text-slate-700 text-[11px] shadow-xs">
                  <Phone className="w-3 h-3 text-emerald-600" />
                  <span>{user.mobileNumber}</span>
                </span>
              )}

              {(user?.city || user?.state) && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-white/95 border border-slate-200/90 rounded-lg font-medium text-slate-700 text-[11px] shadow-xs">
                  <MapPin className="w-3 h-3 text-rose-500" />
                  <span>{[user.city, user.state].filter(Boolean).join(", ")}</span>
                </span>
              )}

              {hasActiveSubscription ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-50 border border-emerald-200 rounded-lg font-bold text-emerald-700 text-[11px] shadow-xs">
                  <Crown className="w-3 h-3 text-emerald-600" />
                  <span>Premium Active</span>
                </span>
              ) : (
                <button
                  onClick={onOpenPaywall}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg font-bold text-amber-800 text-[11px] shadow-xs cursor-pointer transition-colors"
                >
                  <Sparkles className="w-3 h-3 text-amber-600" />
                  <span>{isDemoCompleted ? "Upgrade to Unlock" : "Free Demo"}</span>
                </button>
              )}

              {user?.referralCode && (
                <button
                  onClick={onOpenReferAndEarn}
                  title="Open Refer & Earn to invite friends and track referrals!"
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-lg font-bold text-purple-800 text-[11px] shadow-xs cursor-pointer transition-colors"
                >
                  <Gift className="w-3 h-3 text-purple-600" />
                  <span>
                    Referred: {referralStats?.totalInvited ?? 0}/
                    {referralStats?.settings.maxReferralsPerStudent ?? 5}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="shrink-0 flex flex-wrap items-center gap-2.5">
          {availableLanguages.length > 0 && (
            <label
              className="px-3 py-2 bg-white hover:bg-indigo-50/50 border border-slate-200 hover:border-indigo-300 rounded-xl shadow-xs flex items-center gap-2 transition-colors"
              title="Change Default Activity Language"
            >
              <Globe className="w-4 h-4 text-indigo-600 shrink-0" />
              <div className="leading-tight">
                <span className="block text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  Language
                </span>
                <select
                  value={activeLangCode}
                  disabled={switchingLang}
                  onChange={(e) => onLanguageSwitch(e.target.value)}
                  className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none cursor-pointer pr-1"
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
              className="px-3.5 py-2 sm:px-4 sm:py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold rounded-xl text-xs transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Gift className="w-3.5 h-3.5 text-amber-300" />
              <span>Refer &amp; Earn</span>
              {(referralStats?.rewardWalletBalance ?? 0) > 0 && (
                <span className="px-1.5 py-0.5 rounded-md bg-white/20 text-[10px] font-extrabold">
                  ₹{referralStats?.rewardWalletBalance}
                </span>
              )}
            </button>
          )}

          <button
            onClick={onOpenProfileModal}
            className="px-3.5 py-2 sm:px-4 sm:py-2.5 bg-white hover:bg-slate-50 text-indigo-700 font-bold border border-indigo-200 hover:border-indigo-300 rounded-xl text-xs transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer hover:shadow-sm"
          >
            <Edit3 className="w-3.5 h-3.5 text-indigo-600" />
            <span>Update Profile</span>
          </button>
        </div>
      </div>

      <div className="mt-3.5 pt-3 border-t border-slate-100">
        <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 mb-1.5">
          <span>Total Progress: {progressPercent}% Complete</span>
          <span className="text-indigo-600 font-semibold">
            {maxCp} / {totalCp} Checkpoints
          </span>
        </div>
        <div className="w-full bg-slate-100 h-2 sm:h-2.5 rounded-full overflow-hidden p-0.5 shadow-inner border border-slate-200/80">
          <div
            className="bg-indigo-600 h-full rounded-full transition-all duration-700 shadow-sm"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>
    </div>
  );
}
