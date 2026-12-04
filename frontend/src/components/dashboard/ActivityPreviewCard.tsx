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
      className="lg:col-span-7 relative overflow-hidden rounded-3xl h-[380px] sm:h-[440px] lg:h-[500px] flex flex-col justify-between bg-slate-100 select-none group cursor-pointer border border-white/80 shadow-sm"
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
        <div className="absolute inset-0 overflow-hidden rounded-3xl pointer-events-none select-none bg-gradient-to-br from-indigo-950 via-slate-900 to-sky-950" />
      )}

      {/* Light Protective Glass Overlay */}
      <div
        className={`absolute inset-0 pointer-events-none z-10 transition-colors ${
          subscriptionRequired
            ? "bg-slate-900/35 backdrop-blur-[1px] group-hover:bg-slate-900/25"
            : "bg-slate-900/15 group-hover:bg-slate-900/5"
        }`}
      />

      {/* Top Activity Badge & Language Switcher */}
      <div className="relative z-20 p-5 flex flex-wrap items-center justify-between gap-2">
        <div className="px-3.5 py-1.5 rounded-full bg-slate-900/75 backdrop-blur-md border border-white/20 text-white text-xs font-bold flex items-center gap-2 shadow-sm">
          <Gamepad2 className="w-3.5 h-3.5 text-indigo-400" />
          <span>{activityTitle || "Active Activity"}</span>
        </div>
        <div className="flex items-center gap-2">
          {availableLanguages.length > 0 && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900/80 backdrop-blur-md border border-white/25 text-white text-[11px] font-semibold shadow-sm"
            >
              <Globe className="w-3 h-3 text-sky-300" />
              <select
                value={activeLangCode}
                disabled={switchingLang}
                onChange={(e) => onLanguageSwitch(e.target.value)}
                className="bg-transparent text-white font-semibold focus:outline-none cursor-pointer"
                aria-label="Select activity language"
              >
                {availableLanguages.map((lang) => (
                  <option
                    key={lang.languageCode}
                    value={lang.languageCode}
                    className="text-slate-900 bg-white"
                  >
                    {lang.languageName}
                  </option>
                ))}
              </select>
            </div>
          )}
          <span
            className={`text-[11px] font-bold px-3 py-1 rounded-full shadow-sm ${
              hasActiveSubscription
                ? "bg-emerald-400 text-emerald-950"
                : isDemoCompleted
                ? "bg-purple-400 text-purple-950"
                : "bg-amber-400 text-amber-950"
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

      {/* Centered Rounded PLAY or UNLOCK Button */}
      <div className="absolute inset-0 z-20 flex flex-col items-center justify-center pointer-events-none">
        {subscriptionRequired ? (
          <>
            <div className="px-7 py-3.5 sm:px-9 sm:py-4 rounded-full bg-gradient-to-b from-purple-400 via-indigo-500 to-purple-700 text-white font-black text-sm sm:text-base tracking-wider uppercase shadow-[0_10px_30px_rgba(99,102,241,0.6)] border-3 border-white/80 flex items-center gap-2.5 transform transition-transform duration-200 group-hover:scale-110">
              <Crown className="w-5 h-5 fill-amber-300 text-amber-300" />
              <span>UNLOCK PREMIUM</span>
            </div>
            <span className="mt-2 text-xs font-bold text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
              Subscribe to continue Stage {currentCp}
            </span>
          </>
        ) : (
          <>
            <div className="px-8 py-3.5 sm:px-10 sm:py-4 rounded-full bg-gradient-to-b from-amber-300 via-orange-400 to-amber-500 text-white font-black text-base sm:text-lg tracking-wider uppercase shadow-[0_10px_30px_rgba(245,158,11,0.6)] border-3 border-white/80 flex items-center gap-2.5 transform transition-transform duration-200 group-hover:scale-110 active:scale-95">
              <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-white text-white drop-shadow-sm" />
              <span className="drop-shadow-md">PLAY</span>
            </div>
            <span className="mt-2 text-xs font-bold text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] tracking-wide">
              Start Your Mission!
            </span>
          </>
        )}
      </div>

      {/* Bottom Glance Hint */}
      <div className="relative z-20 p-4 text-center">
        <span className="text-[11px] text-white/90 font-medium px-3 py-1 rounded-full bg-black/40 backdrop-blur-xs">
          {subscriptionRequired
            ? "Demo cleared • Click to unlock all remaining stages"
            : "Live stage glance preview • Click to enter full page"}
        </span>
      </div>
    </div>
  );
}
