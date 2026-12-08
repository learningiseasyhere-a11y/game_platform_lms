"use client";

import React from "react";
import { Images, MailCheck, MailX, RefreshCw, Settings, ShieldCheck } from "lucide-react";

interface AdminSettingsTabProps {
  requireEmailVerification: boolean;
  showCarousel: boolean;
  updatedAt: string | null;
  loading: boolean;
  saving: boolean;
  onRefresh: () => void;
  onToggleEmailVerification: (nextValue: boolean) => void;
  onToggleShowCarousel: (nextValue: boolean) => void;
}

export function AdminSettingsTab({
  requireEmailVerification,
  showCarousel,
  updatedAt,
  loading,
  saving,
  onRefresh,
  onToggleEmailVerification,
  onToggleShowCarousel,
}: AdminSettingsTabProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Platform Settings
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            Control authentication, registration verification, and system-wide student portal switches.
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading || saving}
          className="p-2 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl text-slate-600 hover:text-indigo-600 transition-colors cursor-pointer shadow-xs disabled:opacity-50"
          title="Refresh Settings"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-indigo-600" : ""}`} />
        </button>
      </div>

      {/* Registration & Feature Controls Card */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/70 flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-600">
            <Settings className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">Platform &amp; Registration Controls</h2>
            <p className="text-[11px] text-slate-500">
              Changes take effect immediately across Landing Page, Registration, and Student Dashboard.
            </p>
          </div>
        </div>

        <div className="p-6 space-y-4">
          {/* Switch 1: Email OTP Verification */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl border border-slate-200 bg-slate-50/50">
            <div className="flex items-start gap-3.5">
              <div
                className={`p-2.5 rounded-xl border shrink-0 ${
                  requireEmailVerification
                    ? "bg-emerald-50 border-emerald-200 text-emerald-600"
                    : "bg-amber-50 border-amber-200 text-amber-600"
                }`}
              >
                {requireEmailVerification ? (
                  <MailCheck className="w-5 h-5" />
                ) : (
                  <MailX className="w-5 h-5" />
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-900">
                    Registration Email Verification (OTP)
                  </h3>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                      requireEmailVerification
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-amber-50 text-amber-800 border-amber-200"
                    }`}
                  >
                    <ShieldCheck className="w-3 h-3" />
                    <span>
                      {requireEmailVerification
                        ? "ON (OTP Required)"
                        : "OFF (Direct Registration)"}
                    </span>
                  </span>
                </div>

                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed max-w-2xl">
                  When turned <strong>ON</strong>, new students must enter a 6-digit OTP sent to
                  their email before their account is created. When turned <strong>OFF</strong>,
                  students register directly without email OTP verification.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
              <span className="text-xs font-semibold text-slate-600">
                {saving ? "Saving..." : requireEmailVerification ? "Enabled" : "Disabled"}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={requireEmailVerification}
                aria-label="Toggle registration email verification"
                disabled={loading || saving}
                onClick={() => onToggleEmailVerification(!requireEmailVerification)}
                className={`relative inline-flex h-7 w-13 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 ${
                  requireEmailVerification ? "bg-indigo-600" : "bg-slate-300"
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                    requireEmailVerification ? "translate-x-6" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Switch 2: Carousel Visibility */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl border border-slate-200 bg-slate-50/50">
            <div className="flex items-start gap-3.5">
              <div
                className={`p-2.5 rounded-xl border shrink-0 ${
                  showCarousel
                    ? "bg-emerald-50 border-emerald-200 text-emerald-600"
                    : "bg-slate-100 border-slate-200 text-slate-500"
                }`}
              >
                <Images className="w-5 h-5" />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-900">
                    Landing &amp; Student Dashboard Carousel
                  </h3>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                      showCarousel
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-slate-100 text-slate-600 border-slate-200"
                    }`}
                  >
                    <span>{showCarousel ? "ON (Visible)" : "OFF (Hidden)"}</span>
                  </span>
                </div>

                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed max-w-2xl">
                  Turn carousel banners <strong>ON</strong> or <strong>OFF</strong> globally on both
                  the Landing Page and the bottom of the Student Dashboard.
                </p>

                {updatedAt && (
                  <p className="text-[11px] text-slate-400 mt-2">
                    Last updated:{" "}
                    {new Date(updatedAt).toLocaleString(undefined, {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
              <span className="text-xs font-semibold text-slate-600">
                {saving ? "Saving..." : showCarousel ? "Enabled" : "Disabled"}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={showCarousel}
                aria-label="Toggle carousel visibility"
                disabled={loading || saving}
                onClick={() => onToggleShowCarousel(!showCarousel)}
                className={`relative inline-flex h-7 w-13 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 ${
                  showCarousel ? "bg-indigo-600" : "bg-slate-300"
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                    showCarousel ? "translate-x-6" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
