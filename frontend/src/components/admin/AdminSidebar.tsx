"use client";

import React from "react";
import { ApiUser } from "@/lib/api";
import {
  BookOpen,
  Briefcase,
  CreditCard,
  FolderOpen,
  Gamepad2,
  Gift,
  Globe,
  Images,
  IndianRupee,
  Layers,
  LifeBuoy,
  Settings,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { AdminTab } from "./types";

interface AdminSidebarProps {
  adminUser: ApiUser | null;
  activeTab: AdminTab;
  isMobileSidebarOpen: boolean;
  onCloseMobileSidebar: () => void;
  onSelectTab: (tab: AdminTab) => void;
  counts: {
    students: number;
    classes: number;
    languages: number;
    activities: number;
    plans: number;
    paidOrders: number;
    promoCodes: number;
    referralLedger: number;
    helpdeskOpen: number;
    helpdeskLateCritical: number;
    carouselSlides: number;
  };
}

export function AdminSidebar({
  adminUser,
  activeTab,
  isMobileSidebarOpen,
  onCloseMobileSidebar,
  onSelectTab,
  counts,
}: AdminSidebarProps) {
  function renderBadge(count: number, tab: AdminTab, variant?: "emerald" | "critical") {
    if (variant === "critical") {
      return (
        <span
          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
            counts.helpdeskLateCritical > 0
              ? "bg-rose-600 text-white animate-pulse"
              : activeTab === tab
                ? "bg-indigo-600 text-white"
                : "bg-slate-100 text-slate-600"
          }`}
        >
          {count}
        </span>
      );
    }

    return (
      <span
        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
          activeTab === tab
            ? "bg-indigo-600 text-white"
            : variant === "emerald"
              ? "bg-emerald-50 text-emerald-700"
              : "bg-slate-100 text-slate-600"
        }`}
      >
        {count}
      </span>
    );
  }

  function navItemClass(tab: AdminTab) {
    return `w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
      activeTab === tab
        ? "bg-indigo-50 text-indigo-700 border border-indigo-100 shadow-xs"
        : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
    }`;
  }

  function iconClass(tab: AdminTab) {
    return `w-4 h-4 ${activeTab === tab ? "text-indigo-600" : "text-slate-400"}`;
  }

  return (
    <>
      {/* Mobile Sidebar Overlay */}
      {isMobileSidebarOpen && (
        <div
          onClick={onCloseMobileSidebar}
          className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden backdrop-blur-xs transition-opacity"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-200 ease-in-out lg:sticky lg:top-0 lg:h-screen lg:shrink-0 lg:translate-x-0 ${
          isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="min-h-20 py-2 px-5 border-b border-slate-200 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <img
                src="/logo.jpeg"
                alt="DMNV Logo"
                className="w-16 h-16 rounded-xl object-contain bg-white border border-slate-200 p-0.5 shadow-sm"
              />
              <div>
                <span className="font-bold text-slate-900 tracking-tight text-sm block leading-tight">
                  XYZSoftware
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-indigo-600">
                  Admin Console
                </span>
              </div>
            </div>

            <button
              onClick={onCloseMobileSidebar}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

        {/* Navigation Items */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-6">
            <div>
              <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                Main Management
              </p>
              <nav className="space-y-1">
                <button onClick={() => onSelectTab("students")} className={navItemClass("students")}>
                  <div className="flex items-center gap-2.5">
                    <Users className={iconClass("students")} />
                    <span>Students &amp; Devices</span>
                  </div>
                  {renderBadge(counts.students, "students")}
                </button>

                <button onClick={() => onSelectTab("classes")} className={navItemClass("classes")}>
                  <div className="flex items-center gap-2.5">
                    <BookOpen className={iconClass("classes")} />
                    <span>Classes &amp; Order</span>
                  </div>
                  {renderBadge(counts.classes, "classes")}
                </button>

                <button onClick={() => onSelectTab("languages")} className={navItemClass("languages")}>
                  <div className="flex items-center gap-2.5">
                    <Globe className={iconClass("languages")} />
                    <span>Languages &amp; Order</span>
                  </div>
                  {renderBadge(counts.languages, "languages")}
                </button>

                <button onClick={() => onSelectTab("activities")} className={navItemClass("activities")}>
                  <div className="flex items-center gap-2.5">
                    <Layers className={iconClass("activities")} />
                    <span>Game Activities</span>
                  </div>
                  {renderBadge(counts.activities, "activities")}
                </button>
              </nav>
            </div>

            <div>
              <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                Monetization &amp; Growth
              </p>
              <nav className="space-y-1">
                <button onClick={() => onSelectTab("plans")} className={navItemClass("plans")}>
                  <div className="flex items-center gap-2.5">
                    <CreditCard className={iconClass("plans")} />
                    <span>Class Subscriptions</span>
                  </div>
                  {renderBadge(counts.plans, "plans")}
                </button>

                <button onClick={() => onSelectTab("payments")} className={navItemClass("payments")}>
                  <div className="flex items-center gap-2.5">
                    <IndianRupee className={iconClass("payments")} />
                    <span>Payments &amp; Revenue</span>
                  </div>
                  {renderBadge(counts.paidOrders, "payments", "emerald")}
                </button>

                <button onClick={() => onSelectTab("referrals")} className={navItemClass("referrals")}>
                  <div className="flex items-center gap-2.5">
                    <Gift className={iconClass("referrals")} />
                    <span>Coupon Codes</span>
                  </div>
                  {renderBadge(counts.promoCodes, "referrals")}
                </button>

                <button
                  onClick={() => onSelectTab("referralProgram")}
                  className={navItemClass("referralProgram")}
                >
                  <div className="flex items-center gap-2.5">
                    <Sparkles className={iconClass("referralProgram")} />
                    <span>Refer &amp; Earn Rules</span>
                  </div>
                  {renderBadge(counts.referralLedger, "referralProgram")}
                </button>

                <button onClick={() => onSelectTab("sales")} className={navItemClass("sales")}>
                  <div className="flex items-center gap-2.5">
                    <Briefcase className={iconClass("sales")} />
                    <span>Sales Team &amp; Payouts</span>
                  </div>
                </button>
              </nav>
            </div>

            <div>
              <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                Support &amp; Operations
              </p>
              <nav className="space-y-1">
                <button onClick={() => onSelectTab("helpdesk")} className={navItemClass("helpdesk")}>
                  <div className="flex items-center gap-2.5">
                    <LifeBuoy className={iconClass("helpdesk")} />
                    <span>Helpdesk Queue</span>
                  </div>
                  {renderBadge(counts.helpdeskOpen, "helpdesk", "critical")}
                </button>

                <button onClick={() => onSelectTab("carousel")} className={navItemClass("carousel")}>
                  <div className="flex items-center gap-2.5">
                    <Images className={iconClass("carousel")} />
                    <span>Carousel</span>
                  </div>
                  {renderBadge(counts.carouselSlides, "carousel")}
                </button>

                <button onClick={() => onSelectTab("fileManager")} className={navItemClass("fileManager")}>
                  <div className="flex items-center gap-2.5">
                    <FolderOpen className={iconClass("fileManager")} />
                    <span>File Manager</span>
                  </div>
                </button>

                <button onClick={() => onSelectTab("settings")} className={navItemClass("settings")}>
                  <div className="flex items-center gap-2.5">
                    <Settings className={iconClass("settings")} />
                    <span>Settings</span>
                  </div>
                </button>
              </nav>
            </div>
        </div>

        {/* Sidebar Footer: Admin User Info */}
        <div className="p-4 border-t border-slate-200 bg-slate-50/60 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white font-bold flex items-center justify-center text-xs shadow-xs shrink-0">
              {adminUser?.fullName?.[0]?.toUpperCase() || "A"}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 truncate">{adminUser?.fullName}</p>
              <p className="text-[10px] text-slate-500 truncate">{adminUser?.email}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
