"use client";

import React from "react";
import Link from "next/link";
import { Headphones, LogOut } from "lucide-react";

interface StudentHeaderProps {
  onLogout: () => void;
}

export function StudentHeader({ onLogout }: StudentHeaderProps) {
  return (
    <header className="w-full bg-light-surface border-b border-light-outline-variant sticky top-0 z-20 font-body">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
        <Link href="/dashboard" className="flex items-center gap-3 shrink-0 group">
          <img
            src="/logo.jpeg"
            alt="DMNV Logo"
            className="w-20 h-20 rounded-xl object-contain bg-white border border-light-outline-variant p-0.5 shadow-sm group-hover:scale-105 transition-transform"
          />
          <div className="flex flex-col">
            <span className="font-extrabold text-base sm:text-lg text-light-on-surface leading-tight whitespace-nowrap">
              XYZSoftware
            </span>
            <span className="hidden sm:inline text-xs font-bold text-light-primary whitespace-nowrap">
              Student Learning Portal
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <Link
            href="/helpdesk"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-light-surface border border-light-outline-variant text-light-on-surface hover:bg-purple-tint transition-colors text-xs sm:text-sm font-bold"
          >
            <Headphones className="w-4 h-4 text-light-primary" />
            <span className="whitespace-nowrap">Helpdesk</span>
          </Link>

          <button
            type="button"
            onClick={onLogout}
            aria-label="Sign out"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-light-on-surface-variant hover:bg-light-surface-variant hover:text-light-error transition-colors cursor-pointer text-xs sm:text-sm font-bold"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline whitespace-nowrap">Sign Out</span>
          </button>

          <img
            src="/sub-logo.jpeg"
            alt="Partner Emblem"
            className="w-9 h-9 rounded-xl object-contain bg-white border border-light-outline-variant p-0.5 shadow-xs shrink-0"
          />
        </div>
      </div>
    </header>
  );
}
