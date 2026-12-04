"use client";

import React from "react";
import { StudentActivityLanguage } from "@/lib/api";
import { Crown, Gamepad2, Globe, Play } from "lucide-react";

interface ActivityPreviewCardProps {
  activityTitle: string;
  iframeSrcUrl: string | null;
  showLivePreview: boolean;
  subscriptionRequired: boolean;
  hasActiveSubscription: boolean;
  isDemoCompleted: boolean;
  currentCp: number;
  availableLanguages: StudentActivityLanguage[];
  activeLangCode: string;
  switchingLang: boolean;
  onLanguageSwitch: (code: string) => void;
  onStartGame: () => void;
}

export function ActivityPreviewCard({
  activityTitle,
  iframeSrcUrl,
  showLivePreview,
  subscriptionRequired,
  hasActiveSubscription,
  isDemoCompleted,
  currentCp,
  availableLanguages,
  activeLangCode,
  switchingLang,
  onLanguageSwitch,
  onStartGame,
}: ActivityPreviewCardProps) {
  return (
    <div
      onClick={onStartGame}
      className="lg:col-span-7 relative overflow-hidden rounded-3xl h-[380px] sm:h-[440px] lg:h-[500px] flex flex-col justify-between bg-light-surface select-none group cursor-pointer border-2 border-light-outline-variant shadow-md shadow-light-primary/5"
      title={subscriptionRequired ? "Click to upgrade & unlock Stage 2" : "Click to play activity"}
    >
      {/* Live Activity HTML Page (Unmounts when player or paywall is active to avoid dual-iframe clash) */}
      {showLivePreview && iframeSrcUrl ? (
        <div className="absolute inset-0 overflow-hidden rounded-3xl pointer-events-none select-none bg-white">
          <iframe
            key={`preview-${activeLangCode}-${hasActiveSubscription ? "full" : "demo"}`}
            src={iframeSrcUrl}
            className="w-[140%] h-[140%] border-0 bg-white origin-top-left scale-[0.714] filter blur-[1.2px] opacity-95 select-none pointer-events-none"
            tabIndex={-1}
            aria-hidden="true"
            title="Active Activity Live Glance"
          />
        </div>
      ) : (
        <div className="absolute inset-0 overflow-hidden rounded-3xl pointer-events-none select-none bg-gradient-to-br from-[#2E1065] via-[#1E1B4B] to-[#0C4A6E]" />
      )}

      {/* Protective Translucent Overlay */}
      <div
        className={`absolute inset-0 pointer-events-none z-10 transition-colors ${
          subscriptionRequired
            ? "bg-[#1E1B4B]/40 backdrop-blur-[1px] group-hover:bg-[#1E1B4B]/30"
            : "bg-[#1E1B4B]/20 group-hover:bg-[#1E1B4B]/10"
        }`}
      />

      {/* Top Activity Badge & Language Switcher */}
      <div className="relative z-20 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-2">
        <div className="px-3.5 py-1.5 rounded-full bg-light-on-surface/80 backdrop-blur-md border border-white/25 text-white text-xs font-extrabold flex items-center gap-2 shadow-sm">
          <Gamepad2 className="w-4 h-4 text-sunny-yellow" />
          <span>{activityTitle || "Featured Game Quest"}</span>
        </div>

        <div className="flex items-center gap-2">
          {availableLanguages.length > 0 && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-on-surface/80 backdrop-blur-md border border-white/25 text-white text-[11px] font-bold shadow-sm"
            >
              <Globe className="w-3.5 h-3.5 text-sky-300" />
              <select
                value={activeLangCode}
                disabled={switchingLang}
                onChange={(e) => onLanguageSwitch(e.target.value)}
                className="bg-transparent text-white font-bold focus:outline-none cursor-pointer"
                aria-label="Select activity language"
              >
                {availableLanguages.map((lang) => (
                  <option
                    key={lang.languageCode}
                    value={lang.languageCode}
                    className="text-light-on-surface bg-white"
                  >
                    {lang.languageName}
                  </option>
                ))}
              </select>
            </div>
          )}

          <span
            className={`text-[11px] font-extrabold px-3 py-1 rounded-full shadow-sm ${
              hasActiveSubscription
                ? "bg-mint-tint text-on-success-container"
                : isDemoCompleted
                ? "bg-purple-tint text-light-on-primary-container"
                : "bg-yellow-tint text-light-on-tertiary-container"
            }`}
          >
            {hasActiveSubscription
              ? `Stage ${currentCp} • Full Version`
              : isDemoCompleted
              ? "Demo Completed 🎉"
              : `Stage ${currentCp} • Free Demo`}
          </span>
        </div>
      </div>

      {/* Centered Tactile PLAY or UNLOCK Button */}
      <div className="absolute inset-0 z-20 flex flex-col items-center justify-center pointer-events-none px-4">
        {subscriptionRequired ? (
          <>
            <div className="px-8 py-4 rounded-2xl bg-light-primary text-white font-extrabold text-sm sm:text-base tracking-wide uppercase border-b-4 border-[#4C1D95] shadow-[0_12px_32px_rgba(109,40,217,0.55)] ring-4 ring-white/40 flex items-center gap-2.5 transform transition-transform duration-150 group-hover:scale-105">
              <Crown className="w-5 h-5 fill-sunny-yellow text-sunny-yellow" />
              <span>Unlock Full Adventure</span>
            </div>
            <span className="mt-3 text-xs font-extrabold text-white px-3.5 py-1 rounded-full bg-light-on-surface/65 backdrop-blur-xs">
              Subscribe to continue Stage {currentCp}
            </span>
          </>
        ) : (
          <>
            <div className="px-9 py-4 rounded-2xl bg-sunny-yellow text-light-on-surface font-extrabold text-base sm:text-lg tracking-wide uppercase border-b-4 border-[#B45309] shadow-[0_12px_32px_rgba(245,158,11,0.55)] ring-4 ring-white/50 flex items-center gap-2.5 transform transition-transform duration-150 group-hover:scale-105 active:scale-95">
              <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-light-on-surface text-light-on-surface" />
              <span>Play Now</span>
            </div>
            <span className="mt-3 text-xs font-extrabold text-white px-3.5 py-1 rounded-full bg-light-on-surface/65 backdrop-blur-xs tracking-wide">
              Start Your Mission!
            </span>
          </>
        )}
      </div>

      {/* Bottom Glance Hint */}
      <div className="relative z-20 p-4 text-center">
        <span className="text-[11px] text-white/95 font-bold px-3.5 py-1.5 rounded-full bg-light-on-surface/65 backdrop-blur-xs">
          {subscriptionRequired
            ? "Demo cleared • Click to unlock all remaining stages"
            : "Live stage glance preview • Click anywhere to play full screen"}
        </span>
      </div>
    </div>
  );
}
