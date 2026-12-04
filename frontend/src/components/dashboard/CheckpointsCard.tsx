"use client";

import React, { useEffect, useRef } from "react";
import { CheckCircle2, Crown, Lock, Play } from "lucide-react";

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
    <div className="lg:col-span-5 max-h-[500px] lg:h-[500px] bg-white/90 backdrop-blur-xl border border-white/80 rounded-3xl p-6 sm:p-7 shadow-sm flex flex-col">
      <div className="shrink-0 flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">Checkpoints</h2>
        <span className="text-[11px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-1 rounded-full">
          {maxCp} / {totalCp} Done
        </span>
      </div>

      <div ref={containerRef} className="mt-4 flex-1 min-h-0 overflow-y-auto pr-1.5 space-y-3">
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
              className={`p-3.5 sm:p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                isCompleted
                  ? "bg-emerald-50/70 border-emerald-200"
                  : isActive
                  ? "bg-indigo-50/80 border-indigo-300 ring-2 ring-indigo-200/70 shadow-xs"
                  : isPaywalled && isDemoCompleted && stageNum === demoCp + 1
                  ? "bg-purple-50/80 border-purple-300 ring-2 ring-purple-200/60"
                  : "bg-slate-50/70 border-slate-200 opacity-70"
              }`}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="text-xs font-black text-slate-800">Stage {stageNum}</span>
                  <span className="text-slate-300">•</span>
                  <span className="text-xs font-bold text-slate-900 truncate">
                    {stageDisplayName}
                  </span>
                  <span
                    className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-md ${
                      isDemoStage
                        ? "bg-sky-100 text-sky-700"
                        : "bg-purple-100 text-purple-700"
                    }`}
                  >
                    {isDemoStage ? "Demo" : "Premium"}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 leading-snug">
                  {isCompleted
                    ? "Completed! Past activities cannot be replayed."
                    : isPaywalled
                    ? "Subscription required to unlock this premium stage."
                    : isActive
                    ? "Ready to play! Complete this stage to unlock the next."
                    : "Will unlock automatically after previous stage."}
                </p>
              </div>

              <div className="shrink-0">
                {isCompleted ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Completed</span>
                  </span>
                ) : isPaywalled ? (
                  <button
                    onClick={onOpenPaywall}
                    className="inline-flex items-center gap-1 text-[10px] font-bold text-purple-700 bg-purple-100 hover:bg-purple-200 px-2.5 py-1 rounded-full cursor-pointer transition-colors"
                  >
                    <Lock className="w-3 h-3" />
                    <span>Subscribe</span>
                  </button>
                ) : isActive ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-700 bg-indigo-100 px-2.5 py-1 rounded-full animate-pulse">
                    <span>Active Checkpoint</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-400 bg-slate-200/60 px-2.5 py-1 rounded-full">
                    <Lock className="w-3 h-3" />
                    <span>Locked</span>
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="shrink-0 pt-4 mt-2 border-t border-slate-100">
        {subscriptionRequired ? (
          <button
            onClick={onOpenPaywall}
            className="w-full px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-xs font-extrabold rounded-xl shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all hover:scale-102"
          >
            <Crown className="w-4 h-4 text-amber-300" />
            <span>Unlock Full Journey (Subscribe)</span>
          </button>
        ) : (
          <button
            onClick={onStartGame}
            className="w-full sm:w-auto px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all hover:scale-102"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Play game</span>
          </button>
        )}
      </div>
    </div>
  );
}
