"use client";

import React from "react";
import { StudentActivityLanguage } from "@/lib/api";
import { AlertCircle, Gamepad2, Globe, RefreshCw, X, Zap } from "lucide-react";

interface GamePlayerOverlayProps {
  activityTitle: string;
  currentCp: number;
  totalCp: number;
  availableLanguages: StudentActivityLanguage[];
  activeLangCode: string;
  switchingLang: boolean;
  hasActiveSubscription: boolean;
  playerIframeSrcUrl: string | null;
  toastMessage: string | null;
  onLanguageSwitch: (code: string) => void;
  onSyncProgress: () => void;
  onExitGame: () => void;
}

export function GamePlayerOverlay({
  activityTitle,
  currentCp,
  totalCp,
  availableLanguages,
  activeLangCode,
  switchingLang,
  hasActiveSubscription,
  playerIframeSrcUrl,
  toastMessage,
  onLanguageSwitch,
  onSyncProgress,
  onExitGame,
}: GamePlayerOverlayProps) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-950 w-screen h-screen overflow-hidden select-none">
      <header className="h-14 sm:h-16 px-4 sm:px-6 bg-slate-900 border-b border-slate-800 text-white flex items-center justify-between shrink-0 shadow-lg z-20">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-slate-800 text-indigo-400 border border-slate-700 flex">
              <Gamepad2 className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-xs sm:text-sm font-bold text-white truncate max-w-[180px] sm:max-w-xs md:max-w-md">
                {activityTitle}
              </h1>
              <div className="flex items-center gap-2 text-[10px] text-slate-400">
                <span className="text-indigo-300 font-semibold">
                  {hasActiveSubscription ? "Full Access" : "Free Demo"}
                </span>
                <span>•</span>
                <span className="text-emerald-400 flex items-center gap-1 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Auto-saving active
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {availableLanguages.length > 0 && (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-slate-200">
              <Globe className="w-3.5 h-3.5 text-sky-400" />
              <select
                value={activeLangCode}
                disabled={switchingLang}
                onChange={(e) => onLanguageSwitch(e.target.value)}
                className="bg-transparent text-white text-xs font-semibold focus:outline-none cursor-pointer"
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
          <button
            onClick={onSyncProgress}
            className="p-2 sm:px-3 sm:py-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800 hover:border-slate-700 transition-colors text-xs flex items-center gap-1.5 cursor-pointer"
            title="Sync Journey Progress"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Sync Progress</span>
          </button>
          <button
            onClick={onExitGame}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1"
            title="Exit Game"
          >
            <X className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Exit</span>
          </button>
        </div>
      </header>

      <main className="flex-1 w-full h-[calc(100vh-3.5rem)] sm:h-[calc(100vh-4rem)] bg-white relative overflow-hidden">
        {toastMessage && (
          <div
            className={`absolute top-4 left-1/2 -translate-x-1/2 z-30 px-5 py-2.5 rounded-2xl text-white shadow-2xl text-xs sm:text-sm font-bold flex items-center gap-2 animate-in fade-in slide-in-from-top-4 duration-300 max-w-md text-center ${
              toastMessage.startsWith("⚠️")
                ? "bg-amber-600/95 border border-amber-300 backdrop-blur-md"
                : "bg-indigo-600 border border-indigo-400"
            }`}
          >
            {toastMessage.startsWith("⚠️") ? (
              <AlertCircle className="w-4 h-4 text-amber-200 shrink-0" />
            ) : (
              <Zap className="w-4 h-4 text-amber-300 shrink-0" />
            )}
            <span>{toastMessage}</span>
          </div>
        )}
        {playerIframeSrcUrl && (
          <iframe
            key={`player-${activeLangCode}-${hasActiveSubscription ? "full" : "demo"}`}
            src={playerIframeSrcUrl}
            className="w-full h-full border-0 bg-white"
            allow="autoplay; fullscreen; microphone; camera; display-capture"
            title="Class Game Journey Player"
          />
        )}
      </main>
    </div>
  );
}
