"use client";

import React from "react";
import { ApiUser, StudentActivityLanguage } from "@/lib/api";
import { Crown, Edit3, Globe, School } from "lucide-react";

interface StudentProfileSummaryCardProps {
  user: ApiUser | null;
  displayClass: string;
  hasActiveSubscription: boolean;
  isDemoCompleted: boolean;
  availableLanguages: StudentActivityLanguage[];
  activeLangCode: string;
  switchingLang: boolean;
  onLanguageSwitch: (code: string) => void;
  onOpenPaywall: () => void;
  onOpenProfileModal: () => void;
}

export function StudentProfileSummaryCard({
  user,
  displayClass,
  hasActiveSubscription,
  isDemoCompleted,
  availableLanguages,
  activeLangCode,
  switchingLang,
  onLanguageSwitch,
  onOpenPaywall,
  onOpenProfileModal,
}: StudentProfileSummaryCardProps) {
  return (
    <section
      aria-label="Student overview"
      className="bg-light-surface rounded-3xl border border-light-outline-variant p-5 sm:p-6 shadow-md flex flex-col gap-5"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        {/* Student Identity */}
        <div className="flex items-center gap-4 min-w-0">
          <img
            src="/stitch/student-avatar.png"
            alt={user?.fullName || "Student Avatar"}
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-purple-tint shrink-0 bg-sky-tint"
          />

          <div className="flex flex-col gap-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-extrabold text-light-on-surface tracking-tight truncate">
                Hi, {user?.fullName || "Student"}!
              </h1>
              <span className="px-2.5 py-1 rounded-lg bg-sky-tint text-light-secondary font-bold text-xs whitespace-nowrap">
                {displayClass}
              </span>
              {hasActiveSubscription ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-mint-tint text-on-success-container font-bold text-xs whitespace-nowrap">
                  <Crown className="w-3.5 h-3.5 text-success" />
                  <span>Full Plan</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={onOpenPaywall}
                  className="px-2.5 py-1 rounded-lg bg-yellow-tint hover:bg-sunny-yellow/40 text-light-on-tertiary-container font-bold text-xs whitespace-nowrap cursor-pointer transition-colors"
                >
                  {isDemoCompleted ? "Demo Completed • Upgrade" : "Free Demo"}
                </button>
              )}
            </div>

            {user?.schoolName && (
              <div className="flex items-center gap-2 text-light-on-surface-variant min-w-0">
                <School className="w-4 h-4 text-light-primary shrink-0" />
                <span className="text-sm font-semibold truncate">{user.schoolName}</span>
              </div>
            )}
          </div>
        </div>

        {/* Quick Controls: Language + My Profile */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {availableLanguages.length > 0 && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-light-background border border-light-outline-variant">
              <Globe className="w-4 h-4 text-light-primary shrink-0" />
              <label htmlFor="language-select" className="sr-only">
                Game language
              </label>
              <select
                id="language-select"
                value={activeLangCode}
                disabled={switchingLang}
                onChange={(e) => onLanguageSwitch(e.target.value)}
                className="bg-transparent border-0 p-0 pr-2 text-xs sm:text-sm font-bold text-light-on-surface focus:outline-none cursor-pointer"
              >
                {availableLanguages.map((lang) => (
                  <option key={lang.languageCode} value={lang.languageCode}>
                    {lang.languageName}
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
            type="button"
            onClick={onOpenProfileModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-light-surface border border-light-outline-variant text-light-on-surface hover:bg-purple-tint transition-colors text-xs sm:text-sm font-bold cursor-pointer"
          >
            <Edit3 className="w-4 h-4 text-light-primary" />
            <span className="whitespace-nowrap">My Profile</span>
          </button>
        </div>
      </div>
    </section>
  );
}
