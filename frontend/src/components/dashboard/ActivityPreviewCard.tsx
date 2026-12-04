"use client";

import React from "react";
import { StudentActivityLanguage } from "@/lib/api";
import { Crown, Gamepad2, Play } from "lucide-react";

interface ActivityPreviewCardProps {
  displayClass: string;
  activityTitle: string;
  iframeSrcUrl: string | null;
  showLivePreview: boolean;
  subscriptionRequired: boolean;
  hasActiveSubscription: boolean;
  isDemoCompleted: boolean;
  availableLanguages: StudentActivityLanguage[];
  activeLangCode: string;
  onStartGame: () => void;
}

export function ActivityPreviewCard({
  displayClass,
  activityTitle,
  iframeSrcUrl,
  showLivePreview,
  subscriptionRequired,
  hasActiveSubscription,
  isDemoCompleted,
  availableLanguages,
  activeLangCode,
  onStartGame,
}: ActivityPreviewCardProps) {
  const activeLangName =
    availableLanguages.find((l) => l.languageCode === activeLangCode)?.languageName || "English";

  return (
    <section
      aria-label="Featured game"
      className="lg:col-span-8 bg-light-surface rounded-3xl border border-light-outline-variant shadow-lg overflow-hidden flex flex-col"
    >
      {/* Game Card Header */}
      <div className="px-5 sm:px-6 py-4 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-purple-tint text-light-primary flex items-center justify-center shrink-0">
            <Gamepad2 className="w-5 h-5" />
          </div>
          <span className="text-base sm:text-lg font-extrabold text-light-on-surface">
            {displayClass} • Learning Adventure
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-lg bg-light-background border border-light-outline-variant text-light-on-surface-variant font-bold text-xs whitespace-nowrap">
            {activeLangName}
          </span>
          <span
            className={`px-2.5 py-1 rounded-lg font-bold text-xs whitespace-nowrap ${
              hasActiveSubscription
                ? "bg-mint-tint text-on-success-container"
                : "bg-yellow-tint text-light-on-tertiary-container"
            }`}
          >
            {hasActiveSubscription
              ? "Full Version"
              : isDemoCompleted
                ? "Demo Completed"
                : "Free Demo"}
          </span>
        </div>
      </div>

      {/* Bright Playful Game Preview */}
      <div className="p-5 sm:p-6 flex flex-col gap-5">
        <div
          onClick={onStartGame}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onStartGame();
            }
          }}
          className="rounded-2xl overflow-hidden border border-light-outline-variant bg-sky-tint h-64 sm:h-80 relative group cursor-pointer select-none"
          title={subscriptionRequired ? "Click to upgrade and unlock full games" : "Click to start mission"}
        >
          {showLivePreview && iframeSrcUrl ? (
            <iframe
              key={`preview-${activeLangCode}-${hasActiveSubscription ? "full" : "demo"}`}
              src={iframeSrcUrl}
              className="w-[140%] h-[140%] border-0 bg-white origin-top-left scale-[0.714] pointer-events-none select-none"
              tabIndex={-1}
              aria-hidden="true"
              title="Game Preview"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-purple-tint via-sky-tint to-yellow-tint flex items-center justify-center">
              <Gamepad2 className="w-16 h-16 text-light-primary/40" />
            </div>
          )}

          {/* Subtle hover overlay */}
          <div className="absolute inset-0 bg-[#1E1B4B]/10 group-hover:bg-[#1E1B4B]/20 transition-colors pointer-events-none flex items-center justify-center">
            <div className="px-5 py-2.5 rounded-full bg-white/90 backdrop-blur-xs shadow-md text-xs font-extrabold text-light-on-surface opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1.5">
              {subscriptionRequired ? (
                <>
                  <Crown className="w-4 h-4 text-sunny-yellow" />
                  <span>Click to Unlock Full Access</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-light-primary text-light-primary" />
                  <span>Click to Play Full Screen</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Mission Title + Primary Play CTA */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="text-xl sm:text-2xl font-extrabold text-light-on-surface">
              {activityTitle || "Interactive Learning Adventure"}
            </h2>
            <p className="text-sm font-medium text-light-on-surface-variant">
              {subscriptionRequired
                ? "Free demo completed! Upgrade your class plan to unlock full access."
                : "Start your mission! Play fun interactive activities in full screen."}
            </p>
          </div>

          <button
            type="button"
            onClick={onStartGame}
            className="w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-xl bg-light-primary hover:bg-purple-hover text-white font-extrabold text-sm sm:text-base shadow-sm border-b-4 border-light-on-primary-container active:translate-y-0.5 active:border-b-2 transition-all cursor-pointer"
          >
            {subscriptionRequired ? (
              <>
                <Crown className="w-5 h-5 text-sunny-yellow" />
                <span className="whitespace-nowrap">Unlock Full Plan</span>
              </>
            ) : (
              <>
                <Play className="w-5 h-5 fill-current" />
                <span className="whitespace-nowrap">Start Mission</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
