"use client";

import React, { useEffect, useRef } from "react";
import { CheckCircle2, Crown, Lock, Play, Sparkles } from "lucide-react";

interface CheckpointsCardProps {
  totalCp: number;
  demoCp: number;
  maxCp: number;
  currentCp: number;
  hasActiveSubscription: boolean;
  isDemoCompleted: boolean;
  subscriptionRequired: boolean;
  checkpointNames: string[];
  activeLangCode: string;
  onStartGame: () => void;
  onOpenPaywall: () => void;
}

export function CheckpointsCard({
  totalCp,
  demoCp,
  maxCp,
  currentCp,
  hasActiveSubscription,
  isDemoCompleted,
  subscriptionRequired,
  checkpointNames,
  activeLangCode,
  onStartGame,
  onOpenPaywall,
}: CheckpointsCardProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const activeItemRef = useRef<HTMLDivElement | null>(null);

  const focusStageNum =
    !hasActiveSubscription && isDemoCompleted
      ? Math.min(totalCp, demoCp + 1)
      : maxCp >= totalCp
      ? totalCp
      : currentCp;

  useEffect(() => {
    const container = containerRef.current;
    const activeEl = activeItemRef.current;
    if (!container || !activeEl) return;

    const frame = requestAnimationFrame(() => {
      const containerRect = container.getBoundingClientRect();
      const activeRect = activeEl.getBoundingClientRect();
      const offsetInside = activeRect.top - containerRect.top + container.scrollTop;
      const targetScrollTop =
        offsetInside - container.clientHeight / 2 + activeEl.clientHeight / 2;
      container.scrollTo({
        top: Math.max(0, targetScrollTop),
        behavior: "smooth",
      });
    });

    return () => cancelAnimationFrame(frame);
  }, [focusStageNum, totalCp, maxCp, currentCp, activeLangCode]);

  return (
    <div className="lg:col-span-5 max-h-[500px] lg:h-[500px] bg-light-surface border border-light-outline-variant rounded-3xl p-5 sm:p-6 shadow-md shadow-light-primary/5 flex flex-col">
      <div className="shrink-0 flex items-center justify-between gap-4 pb-3.5 border-b border-light-outline-variant">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-light-on-surface">
            Your Checkpoints
          </h2>
          <p className="text-[11px] font-semibold text-light-on-surface-variant">
            Complete each stage to unlock the next
          </p>
        </div>
        <span className="font-mono text-xs font-bold text-light-on-primary-container bg-purple-tint border border-light-primary/20 px-3 py-1 rounded-full">
          {maxCp} / {totalCp} Done
        </span>
      </div>

      <div ref={containerRef} className="mt-3.5 flex-1 min-h-0 overflow-y-auto pr-1 space-y-2.5">
        {Array.from({ length: totalCp }).map((_, idx) => {
          const stageNum = idx + 1;
          const isDemoStage = stageNum <= demoCp;
          const isPaywalled = !hasActiveSubscription && !isDemoStage;
          const isCompleted = stageNum <= maxCp;
          const isActive = stageNum === currentCp && !isPaywalled;
          const customStageName = checkpointNames[stageNum - 1]?.trim();
          const stageDisplayName =
            customStageName ||
            (stageNum === 1
              ? "Alphabet & Words"
              : stageNum === 2
              ? "Math & Calculation"
              : stageNum === 3
              ? "Shapes & Logic Quest"
              : `Stage ${stageNum} Challenge`);

          return (
            <div
              key={stageNum}
              ref={stageNum === focusStageNum ? activeItemRef : undefined}
              className={`p-3.5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                isCompleted
                  ? "bg-mint-tint/50 border-success/25"
                  : isActive
                  ? "bg-purple-tint/65 border-2 border-light-primary shadow-xs"
                  : isPaywalled && isDemoCompleted && stageNum === demoCp + 1
                  ? "bg-yellow-tint/60 border-2 border-sunny-yellow/50"
                  : "bg-light-surface-variant/75 border-light-outline-variant opacity-80"
              }`}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                  <span className="text-xs font-extrabold text-light-on-surface">
                    Stage {stageNum}
                  </span>
                  <span className="text-light-outline">•</span>
                  <span className="text-xs font-extrabold text-light-on-surface truncate">
                    {stageDisplayName}
                  </span>
                  <span
                    className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-md ${
                      isDemoStage
                        ? "bg-sky-tint text-light-on-secondary-container"
                        : "bg-purple-tint text-light-on-primary-container"
                    }`}
                  >
                    {isDemoStage ? "Demo" : "Premium"}
                  </span>
                </div>
                <p className="text-[11px] font-semibold text-light-on-surface-variant leading-snug">
                  {isCompleted
                    ? "Completed! Great job finishing this stage."
                    : isPaywalled
                    ? "Subscription required to unlock this premium stage."
                    : isActive
                    ? "Ready to play! Complete this stage to unlock the next."
                    : "Will unlock automatically after previous stage."}
                </p>
              </div>

              <div className="shrink-0">
                {isCompleted ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-on-success-container bg-mint-tint border border-success/25 px-2.5 py-1 rounded-full">
                    <CheckCircle2 className="w-3 h-3 text-success" />
                    <span>Completed</span>
                  </span>
                ) : isPaywalled ? (
                  <button
                    onClick={onOpenPaywall}
                    className="inline-flex items-center gap-1 text-[10px] font-extrabold text-light-on-primary-container bg-purple-tint hover:bg-light-primary hover:text-white border border-light-primary/20 px-2.5 py-1 rounded-full cursor-pointer transition-colors"
                  >
                    <Lock className="w-3 h-3" />
                    <span>Subscribe</span>
                  </button>
                ) : isActive ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-white bg-light-primary px-2.5 py-1 rounded-full">
                    <Sparkles className="w-3 h-3" />
                    <span>Active</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-light-on-surface-variant bg-light-surface border border-light-outline-variant px-2.5 py-1 rounded-full">
                    <Lock className="w-3 h-3" />
                    <span>Locked</span>
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="shrink-0 pt-3.5 mt-2 border-t border-light-outline-variant">
        {subscriptionRequired ? (
          <button
            onClick={onOpenPaywall}
            className="w-full px-4 py-3 bg-light-primary hover:bg-purple-hover text-white text-xs sm:text-sm font-extrabold rounded-2xl border-b-4 border-[#4C1D95] active:translate-y-0.5 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Crown className="w-4 h-4 text-sunny-yellow" />
            <span>Unlock Full Journey (Subscribe)</span>
          </button>
        ) : (
          <button
            onClick={onStartGame}
            className="w-full px-4 py-3 bg-light-primary hover:bg-purple-hover text-white text-xs sm:text-sm font-extrabold rounded-2xl border-b-4 border-[#4C1D95] active:translate-y-0.5 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Play Game</span>
          </button>
        )}
      </div>
    </div>
  );
}
