"use client";

import React from "react";
import { ClassItem } from "@/lib/api";
import {
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crown,
  Edit2,
  Eye,
  Filter,
  KeyRound,
  Laptop,
  RefreshCw,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { useAdminStudents } from "./hooks/useAdminStudents";

interface AdminStudentsTabProps {
  studentsHook: ReturnType<typeof useAdminStudents>;
  classesList: ClassItem[];
}

function getPageNumbers(currentPage: number, totalPages: number): number[] {
  const delta = 2;
  const range: number[] = [];
  for (
    let i = Math.max(1, currentPage - delta);
    i <= Math.min(totalPages, currentPage + delta);
    i++
  ) {
    range.push(i);
  }
  return range;
}

export function AdminStudentsTab({ studentsHook, classesList }: AdminStudentsTabProps) {
  const {
    students,
    studentSummary,
    search,
    setSearch,
    studentsLoading,
    studentPage,
    studentLimit,
    studentTotal,
    studentTotalPages,
    isRefreshing,
    filterStatus,
    filterPlanTier,
    filterClass,
    filterStartDate,
    filterEndDate,
    showFilterBar,
    setShowFilterBar,
    setResetModalStudent,
    setPasswordModalStudent,
    setNewPassword,
    setShowSetPassword,
    setResetReason,
    actionDropdownId,
    setActionDropdownId,
    setDeleteModalStudent,
    handleRefresh,
    handleStatusChange,
    handlePlanTierChange,
    handleClassFilterChange,
    handleStartDateChange,
    handleEndDateChange,
    handleClearFilters,
    handleSearchSubmit,
    handleStudentPageChange,
    handleStudentLimitChange,
    handleToggleStatus,
    openEditStudent,
    openViewDetails,
  } = studentsHook;

  const hasActiveFilters =
    filterStatus !== "all" ||
    filterPlanTier !== "all" ||
    filterClass !== "all" ||
    Boolean(filterStartDate) ||
    Boolean(filterEndDate) ||
    Boolean(search);

  const activeFilterCount = [
    filterStatus !== "all",
    filterPlanTier !== "all",
    filterClass !== "all",
    Boolean(filterStartDate),
    Boolean(filterEndDate),
  ].filter(Boolean).length;

  return (
    <div>
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Student Accounts &amp; Device Restrictions
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            Manage student profiles, single-device bindings, and password resets
          </p>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <form onSubmit={handleSearchSubmit} className="flex gap-2 flex-1 md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, mobile, city, school..."
                className="w-full pl-10 pr-4 py-2 bg-white border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 text-xs focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 shadow-xs"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer shadow-xs"
            >
              Search
            </button>
          </form>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing || studentsLoading}
            title="Refresh student list"
            className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-colors shadow-xs cursor-pointer flex items-center justify-center shrink-0 disabled:opacity-50"
          >
            <RefreshCw
              className={`w-4 h-4 text-slate-600 ${
                isRefreshing || studentsLoading ? "animate-spin text-indigo-600" : ""
              }`}
            />
          </button>

          <button
            type="button"
            onClick={() => setShowFilterBar(!showFilterBar)}
            className={`px-3 py-2 rounded-xl border text-xs font-semibold transition-colors shadow-xs cursor-pointer flex items-center gap-1.5 shrink-0 ${
              activeFilterCount > 0
                ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-indigo-600 text-white text-[10px] flex items-center justify-center font-bold">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Free vs Premium Tier Summary Pills */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <button
          type="button"
          onClick={() => handlePlanTierChange("all")}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
            filterPlanTier === "all"
              ? "bg-slate-900 text-white border-slate-900 shadow-xs"
              : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>All Students</span>
          <span className="px-1.5 py-0.5 rounded-md text-[10px] bg-black/10 font-bold">
            {studentSummary.totalStudents}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handlePlanTierChange("premium")}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
            filterPlanTier === "premium"
              ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
              : "bg-emerald-50/70 text-emerald-800 border-emerald-200 hover:bg-emerald-100"
          }`}
        >
          <Crown className="w-3.5 h-3.5" />
          <span>Premium Users</span>
          <span className="px-1.5 py-0.5 rounded-md text-[10px] bg-black/10 font-bold">
            {studentSummary.premiumCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handlePlanTierChange("free")}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
            filterPlanTier === "free"
              ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
              : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Free Demo Tier</span>
          <span className="px-1.5 py-0.5 rounded-md text-[10px] bg-black/10 font-bold">
            {studentSummary.freeCount}
          </span>
        </button>

        {studentSummary.expiredCount > 0 && (
          <button
            type="button"
            onClick={() => handlePlanTierChange("expired")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
              filterPlanTier === "expired"
                ? "bg-amber-600 text-white border-amber-600 shadow-xs"
                : "bg-amber-50/70 text-amber-800 border-amber-200 hover:bg-amber-100"
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Expired Plan</span>
            <span className="px-1.5 py-0.5 rounded-md text-[10px] bg-black/10 font-bold">
              {studentSummary.expiredCount}
            </span>
          </button>
        )}
      </div>

      {/* Filters Toolbar Card */}
      {showFilterBar && (
        <div className="bg-white border border-slate-200 rounded-2xl p-3.5 mb-5 shadow-xs transition-all animate-in fade-in duration-150">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-600">Status:</span>
              <select
                value={filterStatus}
                onChange={(e) => handleStatusChange(e.target.value as "all" | "active" | "inactive")}
                className="bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 text-xs text-slate-800 font-medium focus:outline-none focus:border-indigo-600 cursor-pointer"
              >
                <option value="all">All Accounts (Active &amp; Inactive)</option>
                <option value="active">Active Only</option>
                <option value="inactive">Deactivated Only</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-600">Plan:</span>
              <select
                value={filterPlanTier}
                onChange={(e) =>
                  handlePlanTierChange(e.target.value as "all" | "premium" | "free" | "expired")
                }
                className="bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 text-xs text-slate-800 font-medium focus:outline-none focus:border-indigo-600 cursor-pointer"
              >
                <option value="all">All Tiers (Free &amp; Premium)</option>
                <option value="premium">Premium Only</option>
                <option value="free">Free Tier Only</option>
                <option value="expired">Expired Only</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-600">Class:</span>
              <select
                value={filterClass}
                onChange={(e) => handleClassFilterChange(e.target.value)}
                className="bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 text-xs text-slate-800 font-medium focus:outline-none focus:border-indigo-600 cursor-pointer max-w-[150px]"
              >
                <option value="all">All Classes</option>
                {classesList.map((cls) => (
                  <option key={cls.id} value={cls.name}>
                    {cls.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-600">From Date:</span>
              <input
                type="date"
                value={filterStartDate}
                onChange={(e) => handleStartDateChange(e.target.value)}
                className="bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 text-xs text-slate-800 font-medium focus:outline-none focus:border-indigo-600 cursor-pointer"
              />
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-600">To Date:</span>
              <input
                type="date"
                value={filterEndDate}
                onChange={(e) => handleEndDateChange(e.target.value)}
                className="bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 text-xs text-slate-800 font-medium focus:outline-none focus:border-indigo-600 cursor-pointer"
              />
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="ml-auto inline-flex items-center gap-1 text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-2.5 py-1.5 rounded-xl border border-rose-200 transition-colors cursor-pointer font-semibold"
              >
                <X className="w-3.5 h-3.5" />
                <span>Clear Filters</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Students Table Card */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs">
        <div className="overflow-x-auto min-h-[380px] pb-12">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider text-[10px] border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4 font-semibold">Student Details</th>
                <th className="py-3.5 px-4 font-semibold">Mobile Number</th>
                <th className="py-3.5 px-4 font-semibold">Class, School &amp; City</th>
                <th className="py-3.5 px-4 font-semibold">Plan &amp; Payment Breakdown</th>
                <th className="py-3.5 px-4 font-semibold">Active Device Binding</th>
                <th className="py-3.5 px-4 font-semibold">Status</th>
                <th className="py-3.5 px-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {studentsLoading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                      <span>Loading students...</span>
                    </div>
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-500">
                    No students found matching your criteria.
                  </td>
                </tr>
              ) : (
                students.map((student, index) => {
                  const isNearBottom = index >= Math.max(1, students.length - 2);
                  const paidOrder = student.latestPaidOrder;
                  const totalSaved = paidOrder
                    ? paidOrder.discountAmount + paidOrder.walletDiscountUsed
                    : 0;
                  return (
                    <tr key={student.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-4 px-4">
                        <div className="font-semibold text-slate-900">{student.fullName}</div>
                        <div className="text-slate-500 text-[11px]">{student.email}</div>
                      </td>

                      <td className="py-4 px-4 text-slate-700 font-mono text-[11px]">
                        {student.mobileNumber || "—"}
                      </td>

                      <td className="py-4 px-4 text-slate-700">
                        <div className="font-semibold text-indigo-600">{student.classGrade}</div>
                        <div className="text-slate-800 text-[11px] truncate max-w-[200px]">
                          {student.schoolName}
                        </div>
                        {(student.city || student.state) && (
                          <div className="text-slate-500 text-[10px] truncate max-w-[200px]">
                            {[student.city, student.state].filter(Boolean).join(", ")}
                          </div>
                        )}
                      </td>

                      <td className="py-4 px-4">
                        <div className="space-y-1">
                          {student.planStatus === "PREMIUM" ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold uppercase tracking-wider">
                              <Crown className="w-3 h-3" />
                              Premium
                            </span>
                          ) : student.planStatus === "EXPIRED" ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold uppercase tracking-wider">
                              <Clock className="w-3 h-3" />
                              Expired
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 text-[10px] font-bold uppercase tracking-wider">
                              Free Demo
                            </span>
                          )}

                          {paidOrder ? (
                            <div className="text-[11px] leading-snug">
                              <div className="text-slate-500">
                                Class MRP:{" "}
                                <span className="font-semibold text-slate-700">
                                  ₹{paidOrder.baseAmount.toLocaleString("en-IN")}
                                </span>
                              </div>
                              {totalSaved > 0 && (
                                <div className="text-amber-700 text-[10px] font-medium">
                                  Disc: -₹{totalSaved.toLocaleString("en-IN")}
                                  {paidOrder.referralCodeUsed
                                    ? ` (${paidOrder.referralCodeUsed})`
                                    : ""}
                                </div>
                              )}
                              <div className="font-bold text-emerald-700">
                                Paid: ₹{paidOrder.finalAmount.toLocaleString("en-IN")}
                              </div>
                            </div>
                          ) : (
                            <div className="text-[11px] text-slate-500">
                              {student.classPlanPrice !== null &&
                              student.classPlanPrice !== undefined ? (
                                <>
                                  Class Price:{" "}
                                  <strong className="text-slate-700">
                                    ₹{student.classPlanPrice.toLocaleString("en-IN")}
                                  </strong>
                                </>
                              ) : (
                                <span className="italic text-slate-400">No class plan set</span>
                              )}
                            </div>
                          )}
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        {student.activeDeviceId ? (
                          <div className="flex items-start gap-2">
                            <Laptop className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            <div>
                              <div className="font-semibold text-emerald-800 text-[11px]">
                                {student.activeDeviceLabel}
                              </div>
                              <div className="text-[10px] text-slate-500">
                                IP: {student.activeDeviceBoundIp}
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="text-slate-400 text-[11px] italic">
                            No device bound yet
                          </div>
                        )}
                      </td>

                      <td className="py-4 px-4">
                        <button
                          onClick={() => handleToggleStatus(student)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                            student.isActive
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                              : "bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100"
                          }`}
                        >
                          {student.isActive ? (
                            <>
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Active</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3 h-3" />
                              <span>Inactive</span>
                            </>
                          )}
                        </button>
                      </td>

                      <td className="py-4 px-4 text-right relative">
                        <div
                          className="relative inline-block text-left"
                          style={{ zIndex: actionDropdownId === student.id ? 60 : 1 }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setActionDropdownId(
                                actionDropdownId === student.id ? null : student.id
                              )
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                          >
                            <span>Actions</span>
                            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                          </button>

                          {actionDropdownId === student.id && (
                            <div
                              className={`absolute right-0 w-48 rounded-2xl bg-white border border-slate-200 shadow-2xl py-1.5 z-60 text-left ${
                                isNearBottom
                                  ? "bottom-full mb-2 origin-bottom-right"
                                  : "top-full mt-2 origin-top-right"
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  setActionDropdownId(null);
                                  openViewDetails(student);
                                }}
                                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors cursor-pointer"
                              >
                                <Eye className="w-4 h-4 text-indigo-500" />
                                <span>View Details</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setActionDropdownId(null);
                                  openEditStudent(student);
                                }}
                                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors cursor-pointer"
                              >
                                <Edit2 className="w-4 h-4 text-indigo-500" />
                                <span>Edit Profile</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setActionDropdownId(null);
                                  setPasswordModalStudent(student);
                                  setNewPassword("");
                                  setShowSetPassword(false);
                                }}
                                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors cursor-pointer"
                              >
                                <KeyRound className="w-4 h-4 text-indigo-500" />
                                <span>Set Password</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setActionDropdownId(null);
                                  setResetModalStudent(student);
                                  setResetReason("Student requested device switch");
                                }}
                                disabled={!student.activeDeviceId}
                                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-slate-700 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors cursor-pointer"
                              >
                                <RotateCcw className="w-4 h-4 text-rose-500" />
                                <span>Reset Device Lock</span>
                              </button>

                              <div className="my-1 border-t border-slate-100" />

                              <button
                                type="button"
                                onClick={() => {
                                  setActionDropdownId(null);
                                  handleToggleStatus(student);
                                }}
                                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                              >
                                {student.isActive ? (
                                  <>
                                    <XCircle className="w-4 h-4 text-rose-500" />
                                    <span>Deactivate Account</span>
                                  </>
                                ) : (
                                  <>
                                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                    <span>Activate Account</span>
                                  </>
                                )}
                              </button>

                              <div className="my-1 border-t border-slate-100" />

                              <button
                                type="button"
                                onClick={() => {
                                  setActionDropdownId(null);
                                  setDeleteModalStudent(student);
                                }}
                                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4 text-rose-500" />
                                <span>Delete Student Account</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Students Pagination Bar */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span>
              Showing{" "}
              <strong className="text-slate-800">
                {studentTotal === 0 ? 0 : (studentPage - 1) * studentLimit + 1}
              </strong>{" "}
              to{" "}
              <strong className="text-slate-800">
                {Math.min(studentPage * studentLimit, studentTotal)}
              </strong>{" "}
              of <strong className="text-slate-800">{studentTotal}</strong> students
            </span>
            <span className="text-slate-300">|</span>
            <label className="flex items-center gap-1.5 text-xs text-slate-600">
              <span>Rows:</span>
              <select
                value={studentLimit}
                onChange={(e) => handleStudentLimitChange(Number(e.target.value))}
                className="bg-white border border-slate-300 rounded-lg px-2 py-1 text-xs text-slate-700 focus:outline-none focus:border-indigo-600 cursor-pointer"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </label>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => handleStudentPageChange(studentPage - 1)}
              disabled={studentPage <= 1}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-white text-xs flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed transition-colors"
              title="Previous Page"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Prev</span>
            </button>

            {getPageNumbers(studentPage, studentTotalPages).map((p) => (
              <button
                key={p}
                onClick={() => handleStudentPageChange(p)}
                className={`w-7 h-7 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  p === studentPage
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {p}
              </button>
            ))}

            <button
              onClick={() => handleStudentPageChange(studentPage + 1)}
              disabled={studentPage >= studentTotalPages}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-white text-xs flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed transition-colors"
              title="Next Page"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
