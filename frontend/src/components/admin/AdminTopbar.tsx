"use client";

import React from "react";
import { ApiUser } from "@/lib/api";
import { LogOut, Menu } from "lucide-react";
import { ADMIN_TAB_TITLES, AdminTab } from "./types";

interface AdminTopbarProps {
  activeTab: AdminTab;
  adminUser: ApiUser | null;
  isBarLoading: boolean;
  onOpenMobileSidebar: () => void;
  onLogout: () => void;
}

export function AdminTopbar({
  activeTab,
  adminUser,
  isBarLoading,
  onOpenMobileSidebar,
  onLogout,
}: AdminTopbarProps) {
  return (
    <header className="h-16 px-6 bg-white border-b border-slate-200 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileSidebar}
          className="lg:hidden p-2 rounded-xl bg-slate-100 text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="text-xs">
          <span className="text-slate-400 font-medium">Admin / </span>
          <span className="text-slate-800 font-bold">{ADMIN_TAB_TITLES[activeTab]}</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden sm:flex items-center gap-2 text-xs text-slate-600 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl">
          <div className="w-5 h-5 rounded-md bg-indigo-600 text-white font-bold flex items-center justify-center text-[10px]">
            {adminUser?.fullName?.[0]?.toUpperCase() || "A"}
          </div>
          <span className="font-semibold text-slate-800 max-w-[140px] truncate">
            {adminUser?.fullName || "Admin"}
          </span>
        </div>

        <button
          onClick={onLogout}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50/70 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition-colors cursor-pointer shadow-xs"
          title="Sign Out"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>

        <img
          src="/sub-logo.jpeg"
          alt="Partner Emblem"
          className="w-9 h-9 rounded-xl object-contain bg-white border border-slate-200 p-0.5 shadow-xs shrink-0"
        />
      </div>

      {/* Linear progress bar below top navbar & right of sidebar */}
      <div
        aria-hidden={!isBarLoading}
        className={`absolute left-0 right-0 bottom-0 h-[3px] overflow-hidden pointer-events-none transition-opacity duration-200 ${
          isBarLoading ? "opacity-100 bg-indigo-100/80" : "opacity-0"
        }`}
      >
        <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-sky-500 animate-linear-progress" />
      </div>
    </header>
  );
}
