"use client";

import React from "react";
import Link from "next/link";
import { Rocket, LifeBuoy, LogOut } from "lucide-react";

interface StudentHeaderProps {
  fullName?: string;
  classGrade?: string;
  onLogout: () => void;
}

export function StudentHeader({ fullName, classGrade, onLogout }: StudentHeaderProps) {
  return (
    <header className="border-b border-light-outline-variant bg-light-surface/95 backdrop-blur-md sticky top-0 z-30 shadow-xs font-body">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <Link href="/dashboard" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-light-primary text-white border-b-2 border-[#4C1D95] flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
            <Rocket className="w-5 h-5" />
          </div>
          <div>
            <span className="font-extrabold text-light-on-surface tracking-tight text-base block leading-tight">
              EduQuest Kids
            </span>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-light-primary">
              Student Learning Portal
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <Link
            href="/helpdesk"
            className="px-3.5 py-2 rounded-xl bg-purple-tint/70 hover:bg-purple-tint text-light-primary text-xs font-extrabold border border-light-outline-variant flex items-center gap-1.5 transition-colors"
            title="Contact Admin Helpdesk"
          >
            <LifeBuoy className="w-4 h-4 text-light-primary" />
            <span className="hidden sm:inline">Helpdesk</span>
          </Link>

          <div className="text-right hidden sm:block px-2">
            <p className="text-xs font-extrabold text-light-on-surface leading-tight">{fullName}</p>
            <p className="text-[11px] text-light-secondary font-bold">{classGrade || "Class 1"}</p>
          </div>

          <button
            onClick={onLogout}
            className="px-3 py-2 rounded-xl bg-light-surface hover:bg-light-error-container text-light-on-surface-variant hover:text-light-error transition-colors cursor-pointer border border-light-outline-variant flex items-center gap-1.5 text-xs font-extrabold"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden md:inline">Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
