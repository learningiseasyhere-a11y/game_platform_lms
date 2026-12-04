"use client";

import React from "react";
import Link from "next/link";
import { Rocket, Headphones, LogOut } from "lucide-react";

interface StudentHeaderProps {
  onLogout: () => void;
}

export function StudentHeader({ onLogout }: StudentHeaderProps) {
  return (
    <header className="w-full bg-light-surface border-b border-light-outline-variant sticky top-0 z-20 font-body">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
        <Link href="/dashboard" className="flex items-center gap-2.5 shrink-0 group">
          <div className="w-10 h-10 rounded-xl bg-light-primary flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
            <Rocket className="w-5 h-5" />
          </div>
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
        </div>
      </div>
    </header>
  );
}
