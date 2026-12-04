"use client";

import React from "react";
import Link from "next/link";
import { Gamepad2, LifeBuoy, LogOut } from "lucide-react";

interface StudentHeaderProps {
  fullName?: string;
  classGrade?: string;
  onLogout: () => void;
}

export function StudentHeader({ fullName, classGrade, onLogout }: StudentHeaderProps) {
  return (
    <header className="border-b border-white/50 bg-white/75 backdrop-blur-xl sticky top-0 z-30 shadow-xs">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-600/30">
            <Gamepad2 className="w-5 h-5" />
          </div>
          <div>
            <span className="font-extrabold text-slate-900 tracking-tight text-base block leading-tight">
              Education Game
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
              Student Learning Portal
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <Link
            href="/helpdesk"
            className="px-3 py-2 rounded-2xl bg-white/80 hover:bg-white text-indigo-700 hover:text-indigo-800 text-xs font-bold border border-white/80 shadow-xs flex items-center gap-1.5 transition-all"
            title="Contact Admin Helpdesk"
          >
            <LifeBuoy className="w-4 h-4 text-indigo-600" />
            <span className="hidden sm:inline">Helpdesk</span>
          </Link>
          <div className="text-right hidden sm:block">
            <p className="text-xs font-bold text-slate-900">{fullName}</p>
            <p className="text-[11px] text-indigo-600 font-semibold">{classGrade || "1"}</p>
          </div>
          <button
            onClick={onLogout}
            className="p-2.5 rounded-2xl bg-white/80 hover:bg-white text-slate-700 hover:text-rose-600 transition-all cursor-pointer border border-white/80 shadow-xs"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
