"use client";

import React from "react";
import { ClassItem } from "@/lib/api";
import {
  Check,
  Clock,
  Copy,
  Crown,
  Edit2,
  Eye,
  EyeOff,
  IndianRupee,
  KeyRound,
  Laptop,
  RotateCcw,
  Sparkles,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useAdminStudents } from "./hooks/useAdminStudents";

interface AdminStudentModalsProps {
  studentsHook: ReturnType<typeof useAdminStudents>;
  classesList: ClassItem[];
}

export function AdminStudentModals({ studentsHook, classesList }: AdminStudentModalsProps) {
  const {
    resetModalStudent,
    setResetModalStudent,
    passwordModalStudent,
    setPasswordModalStudent,
    deleteModalStudent,
    setDeleteModalStudent,
    confirmSoftDeleteStudent,
    newPassword,
    setNewPassword,
    showSetPassword,
    setShowSetPassword,
    resetReason,
    setResetReason,
    submitting,
    copiedId,
    editingStudent,
    setEditingStudent,
    editForm,
    setEditForm,
    editShowPassword,
    setEditShowPassword,
    viewStudent,
    setViewStudent,
    viewDetailsData,
    loadingViewDetails,
    viewShowPassword,
    setViewShowPassword,
    confirmDeviceReset,
    confirmSetPassword,
    generateRandomPassword,
    copyPassword,
    openEditStudent,
    handleSaveEditStudent,
  } = studentsHook;

  return (
    <>
      {/* Reset Device Confirmation Modal */}
      {resetModalStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900 mb-2">Reset Single-Device Lock</h3>
            <p className="text-xs text-slate-600 mb-4 leading-relaxed">
              This will revoke the current active device for{" "}
              <strong className="text-slate-900">{resetModalStudent.fullName}</strong> (
              {resetModalStudent.email}) and terminate all active sessions. The student will be able
              to bind their new laptop on their next login.
            </p>

            <div className="mb-4">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Reason for Reset
              </label>
              <input
                type="text"
                value={resetReason}
                onChange={(e) => setResetReason(e.target.value)}
                placeholder="e.g. Switched to new laptop / formatted OS"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setResetModalStudent(null)}
                className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs transition-colors cursor-pointer border border-slate-200"
              >
                Cancel
              </button>
              <button
                onClick={confirmDeviceReset}
                disabled={submitting}
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 shadow-xs"
              >
                {submitting ? "Resetting..." : "Confirm & Unlock Device"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Set Password Modal */}
      {passwordModalStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900 mb-2">Set Student Password</h3>
            <p className="text-xs text-slate-600 mb-4 leading-relaxed">
              Update password for{" "}
              <strong className="text-slate-900">{passwordModalStudent.fullName}</strong>. You can
              give this password directly to the student to sign in.
            </p>

            <div className="mb-4">
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-slate-700">New Password</label>
                <button
                  type="button"
                  onClick={generateRandomPassword}
                  className="text-[11px] text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Generate Strong</span>
                </button>
              </div>
              <div className="relative">
                <input
                  type={showSetPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter minimum 8 characters"
                  className="w-full pl-3 pr-10 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono text-xs focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
                />
                <button
                  type="button"
                  onClick={() => setShowSetPassword(!showSetPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer p-0.5 rounded focus:outline-none"
                  tabIndex={-1}
                  title={showSetPassword ? "Hide password" : "Show password"}
                >
                  {showSetPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setPasswordModalStudent(null)}
                className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs transition-colors cursor-pointer border border-slate-200"
              >
                Cancel
              </button>
              <button
                onClick={confirmSetPassword}
                disabled={submitting || newPassword.length < 8}
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 shadow-xs"
              >
                {submitting ? "Updating..." : "Save & Assign Password"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Student Full Details Modal */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 shadow-2xl my-8 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Edit Student Details</h3>
                <p className="text-xs text-slate-500">
                  Update full profile, change class, or view/update password for{" "}
                  <strong className="text-slate-800">{editingStudent.fullName}</strong>
                </p>
              </div>
              <button
                onClick={() => setEditingStudent(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditStudent} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.fullName}
                    onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:border-indigo-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={editForm.email}
                    onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:border-indigo-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={editForm.mobileNumber}
                    onChange={(e) => setEditForm({ ...editForm, mobileNumber: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono text-xs focus:outline-none focus:border-indigo-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Class / Grade <span className="text-indigo-600 font-bold">*</span>
                  </label>
                  <select
                    required
                    value={editForm.classGrade}
                    onChange={(e) => setEditForm({ ...editForm, classGrade: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:border-indigo-600 font-medium cursor-pointer"
                  >
                    <option value="" disabled>
                      -- Select Class --
                    </option>
                    {classesList.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  School Name
                </label>
                <input
                  type="text"
                  required
                  value={editForm.schoolName}
                  onChange={(e) => setEditForm({ ...editForm, schoolName: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:border-indigo-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
                  <input
                    type="text"
                    value={editForm.city}
                    onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:border-indigo-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">State</label>
                  <input
                    type="text"
                    value={editForm.state}
                    onChange={(e) => setEditForm({ ...editForm, state: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:border-indigo-600"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-700">Password</label>
                  <button
                    type="button"
                    onClick={() => {
                      const chars =
                        "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%";
                      let pass = "";
                      for (let i = 0; i < 10; i++)
                        pass += chars.charAt(Math.floor(Math.random() * chars.length));
                      setEditForm({ ...editForm, password: pass });
                      setEditShowPassword(true);
                    }}
                    className="text-[11px] text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Generate New</span>
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={editShowPassword ? "text" : "password"}
                    value={editForm.password}
                    onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                    placeholder="Enter or view password"
                    className="w-full pl-3 pr-10 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono text-xs focus:outline-none focus:border-indigo-600"
                  />
                  <button
                    type="button"
                    onClick={() => setEditShowPassword(!editShowPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer p-0.5 rounded focus:outline-none"
                    tabIndex={-1}
                    title={editShowPassword ? "Hide password" : "Show password"}
                  >
                    {editShowPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                <p className="text-[10px] text-slate-400 mt-1">
                  The student&apos;s password is shown above. You can view it, copy it, or edit it
                  anytime.
                </p>
              </div>

              <div className="pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editForm.isActive}
                    onChange={(e) => setEditForm({ ...editForm, isActive: e.target.checked })}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4 cursor-pointer"
                  />
                  <span className="text-xs font-semibold text-slate-700">
                    Account Active (Can log in &amp; play)
                  </span>
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingStudent(null)}
                  className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs transition-colors cursor-pointer border border-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 shadow-xs flex items-center gap-1.5"
                >
                  {submitting ? "Saving Changes..." : "Save Student Details"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Details Modal */}
      {viewStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-2xl w-full p-6 shadow-2xl my-8 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-base">
                  {viewStudent.fullName ? viewStudent.fullName.charAt(0).toUpperCase() : "S"}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900">{viewStudent.fullName}</h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                      {viewStudent.classGrade}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${
                        viewStudent.isActive
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-rose-50 text-rose-700 border border-rose-200"
                      }`}
                    >
                      {viewStudent.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{viewStudent.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewStudent(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {loadingViewDetails ? (
              <div className="py-16 text-center text-slate-400">
                <div className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                  <span className="text-xs font-medium">
                    Loading student details &amp; session history...
                  </span>
                </div>
              </div>
            ) : (
              <div className="space-y-4 py-4 max-h-[70vh] overflow-y-auto pr-1">
                {/* 1. Personal Info */}
                <div className="bg-slate-50/80 rounded-2xl p-4 border border-slate-200/80">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Personal &amp; Academic Info</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-slate-400 block text-[11px]">Mobile Number</span>
                      <span className="font-semibold text-slate-800 font-mono">
                        {viewStudent.mobileNumber || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[11px]">School Name</span>
                      <span className="font-semibold text-slate-800">
                        {viewStudent.schoolName || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[11px]">City &amp; State</span>
                      <span className="font-semibold text-slate-800">
                        {[viewStudent.city, viewStudent.state].filter(Boolean).join(", ") || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[11px]">Registration Date</span>
                      <span className="font-semibold text-slate-800">
                        {viewStudent.createdAt
                          ? new Date(viewStudent.createdAt).toLocaleString(undefined, {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })
                          : "—"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 2. Password Card */}
                <div className="bg-slate-50/80 rounded-2xl p-4 border border-slate-200/80">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                      <KeyRound className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Student Password</span>
                    </h4>
                    <span className="text-[10px] text-slate-400">Admin View</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 font-mono text-xs bg-white text-slate-800 px-3 py-2 rounded-xl border border-slate-200 select-all flex items-center justify-between">
                      <span>
                        {viewShowPassword
                          ? viewStudent.rawPassword || viewDetailsData?.student?.rawPassword || "—"
                          : viewStudent.rawPassword || viewDetailsData?.student?.rawPassword
                            ? "••••••••••••"
                            : "—"}
                      </span>
                    </div>
                    {(viewStudent.rawPassword || viewDetailsData?.student?.rawPassword) && (
                      <>
                        <button
                          type="button"
                          onClick={() => setViewShowPassword(!viewShowPassword)}
                          className="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 text-xs font-medium flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          {viewShowPassword ? (
                            <EyeOff className="w-3.5 h-3.5" />
                          ) : (
                            <Eye className="w-3.5 h-3.5" />
                          )}
                          <span>{viewShowPassword ? "Hide" : "Show"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            copyPassword(
                              viewStudent.id,
                              viewStudent.rawPassword || viewDetailsData?.student?.rawPassword
                            )
                          }
                          className="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-indigo-50 hover:border-indigo-200 text-indigo-600 text-xs font-medium flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          {copiedId === viewStudent.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>{copiedId === viewStudent.id ? "Copied!" : "Copy"}</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* 3. Device Binding Details */}
                <div className="bg-slate-50/80 rounded-2xl p-4 border border-slate-200/80">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                      <Laptop className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Single-Device Lock Binding</span>
                    </h4>
                    {viewStudent.activeDeviceId && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Hardware Bound
                      </span>
                    )}
                  </div>
                  {viewStudent.activeDeviceId ? (
                    <div className="space-y-2 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div>
                          <span className="text-slate-400 block text-[11px]">Device Label</span>
                          <span className="font-semibold text-slate-800">
                            {viewStudent.activeDeviceLabel || "Desktop Device"}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[11px]">Bound IP Address</span>
                          <span className="font-semibold font-mono text-slate-800">
                            {viewStudent.activeDeviceBoundIp || "—"}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[11px]">Bound At</span>
                          <span className="text-slate-700">
                            {viewDetailsData?.activeDevice?.createdAt
                              ? new Date(viewDetailsData.activeDevice.createdAt).toLocaleString(
                                  undefined,
                                  {
                                    dateStyle: "medium",
                                    timeStyle: "short",
                                  }
                                )
                              : "—"}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[11px]">Device Last Seen</span>
                          <span className="text-slate-700">
                            {viewDetailsData?.activeDevice?.lastSeenAt
                              ? new Date(viewDetailsData.activeDevice.lastSeenAt).toLocaleString(
                                  undefined,
                                  {
                                    dateStyle: "medium",
                                    timeStyle: "short",
                                  }
                                )
                              : "—"}
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-xs text-slate-500 italic py-1">
                      No device has been bound to this student yet. Device will bind automatically
                      upon first login.
                    </div>
                  )}
                </div>

                {/* 4. Session Details */}
                <div className="bg-slate-50/80 rounded-2xl p-4 border border-slate-200/80">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Last Login &amp; Session Details</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs mb-3">
                    <div>
                      <span className="text-slate-400 block text-[11px]">Last Login Time</span>
                      <span className="font-semibold text-slate-800">
                        {viewDetailsData?.lastLoginAt
                          ? new Date(viewDetailsData.lastLoginAt).toLocaleString(undefined, {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })
                          : "Never logged in yet"}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[11px]">
                        Current Session Status
                      </span>
                      {viewDetailsData?.activeSession ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                          <span>Active Session</span>
                        </span>
                      ) : (
                        <span className="text-slate-500">No Active Session</span>
                      )}
                    </div>
                  </div>

                  {viewDetailsData?.activeSession && (
                    <div className="bg-white rounded-xl p-3 border border-slate-200 text-[11px] space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Session IP:</span>
                        <span className="font-mono font-medium text-slate-700">
                          {viewDetailsData.activeSession.ipAddress || "—"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">User Agent:</span>
                        <span
                          className="text-slate-700 max-w-[280px] truncate"
                          title={viewDetailsData.activeSession.userAgent || ""}
                        >
                          {viewDetailsData.activeSession.userAgent || "—"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Expires At:</span>
                        <span className="text-slate-700">
                          {new Date(viewDetailsData.activeSession.expiresAt).toLocaleString(
                            undefined,
                            {
                              dateStyle: "medium",
                              timeStyle: "short",
                            }
                          )}
                        </span>
                      </div>
                    </div>
                  )}

                  {viewDetailsData?.recentSessions && viewDetailsData.recentSessions.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-slate-200">
                      <span className="text-slate-500 block text-[11px] font-semibold mb-2">
                        Recent Login History
                      </span>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-[11px]">
                          <thead>
                            <tr className="text-slate-400 border-b border-slate-200">
                              <th className="pb-1.5 font-medium">Login Time</th>
                              <th className="pb-1.5 font-medium">IP Address</th>
                              <th className="pb-1.5 font-medium">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-slate-600">
                            {viewDetailsData.recentSessions.map((s) => (
                              <tr key={s.id}>
                                <td className="py-1.5 font-mono">
                                  {new Date(s.createdAt).toLocaleString(undefined, {
                                    dateStyle: "short",
                                    timeStyle: "short",
                                  })}
                                </td>
                                <td className="py-1.5 font-mono">{s.ipAddress || "—"}</td>
                                <td className="py-1.5">
                                  {s.revokedAt ? (
                                    <span className="text-rose-600 font-medium">Revoked</span>
                                  ) : new Date(s.expiresAt) > new Date() ? (
                                    <span className="text-emerald-600 font-medium">Active</span>
                                  ) : (
                                    <span className="text-slate-400">Expired</span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>

                {/* 5. Subscription & Payment History */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      <IndianRupee className="w-3.5 h-3.5 text-indigo-600" />
                      Subscription &amp; Payment History
                    </span>
                    {viewDetailsData?.planStatus === "PREMIUM" ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold uppercase">
                        <Crown className="w-3 h-3" />
                        Premium
                      </span>
                    ) : viewDetailsData?.planStatus === "EXPIRED" ? (
                      <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold uppercase">
                        Expired
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 text-[10px] font-bold uppercase">
                        Free Demo Tier
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] bg-white border border-slate-200 rounded-lg p-2.5">
                    <div>
                      <span className="text-slate-400 block">Current Class Plan Price</span>
                      <strong className="text-slate-900">
                        {viewDetailsData?.classPlanPrice !== null &&
                        viewDetailsData?.classPlanPrice !== undefined
                          ? `₹${viewDetailsData.classPlanPrice.toLocaleString("en-IN")} (${viewDetailsData.classPlanTitle || "Plan"})`
                          : "Not Configured"}
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Active Subscription Expiry</span>
                      <strong className="text-slate-900">
                        {viewDetailsData?.activeSubscription?.expiresAt
                          ? new Date(viewDetailsData.activeSubscription.expiresAt).toLocaleDateString(
                              "en-IN",
                              {
                                dateStyle: "medium",
                              }
                            )
                          : "No Active Subscription"}
                      </strong>
                    </div>
                  </div>

                  {viewDetailsData?.paymentOrders && viewDetailsData.paymentOrders.length > 0 ? (
                    <div className="overflow-x-auto pt-1">
                      <table className="w-full text-left text-[11px]">
                        <thead>
                          <tr className="text-slate-400 border-b border-slate-200">
                            <th className="pb-1.5 font-medium">Date</th>
                            <th className="pb-1.5 font-medium">Plan &amp; MRP</th>
                            <th className="pb-1.5 font-medium">Discount</th>
                            <th className="pb-1.5 font-medium">Paid</th>
                            <th className="pb-1.5 font-medium">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-700">
                          {viewDetailsData.paymentOrders.map((ord) => {
                            const disc = ord.discountAmount + ord.walletDiscountUsed;
                            return (
                              <tr key={ord.id}>
                                <td className="py-1.5 whitespace-nowrap">
                                  {new Date(ord.createdAt).toLocaleDateString("en-IN", {
                                    dateStyle: "short",
                                  })}
                                </td>
                                <td className="py-1.5">
                                  {ord.planTitle || "Plan"} (₹{ord.baseAmount})
                                </td>
                                <td className="py-1.5">
                                  {disc > 0 ? (
                                    <span className="text-amber-700 font-medium">
                                      -₹{disc}{" "}
                                      {ord.referralCodeUsed ? `(${ord.referralCodeUsed})` : ""}
                                    </span>
                                  ) : (
                                    "—"
                                  )}
                                </td>
                                <td className="py-1.5 font-bold text-slate-900">
                                  ₹{ord.finalAmount}
                                </td>
                                <td className="py-1.5">
                                  <span
                                    className={`font-bold ${
                                      ord.status === "PAID"
                                        ? "text-emerald-600"
                                        : ord.status === "PENDING"
                                          ? "text-amber-600"
                                          : "text-rose-600"
                                    }`}
                                  >
                                    {ord.status}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-400 italic">
                      No payment transactions recorded yet.
                    </p>
                  )}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const st = viewStudent;
                    setViewStudent(null);
                    openEditStudent(st);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit Profile</span>
                </button>

                {viewStudent.activeDeviceId && (
                  <button
                    type="button"
                    onClick={() => {
                      const st = viewStudent;
                      setViewStudent(null);
                      setResetModalStudent(st);
                      setResetReason("Student requested device switch");
                    }}
                    className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Device</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setViewStudent(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Soft Delete Student Account Modal */}
      {deleteModalStudent && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Delete Student Account</h3>
                  <p className="text-xs text-slate-500">Soft delete with zero database conflicts</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDeleteModalStudent(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-xl bg-rose-50/70 border border-rose-200 p-3.5 text-xs text-slate-700 space-y-1.5 mb-5">
              <p>
                Are you sure you want to delete{" "}
                <strong className="text-slate-900">{deleteModalStudent.fullName}</strong> (
                <span className="font-mono">{deleteModalStudent.email}</span>)?
              </p>
              <ul className="list-disc pl-4 text-slate-600 space-y-1 pt-1">
                <li>Account will be soft-deleted and hidden from active student lists.</li>
                <li>All active sessions and device locks will be terminated immediately.</li>
                <li>Email &amp; phone will be archived so re-registration creates no conflict.</li>
                <li>Orders, payments, and learning history remain safely preserved in DB.</li>
              </ul>
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setDeleteModalStudent(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={confirmSoftDeleteStudent}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs disabled:opacity-50 cursor-pointer"
              >
                {submitting ? "Deleting..." : "Confirm Soft Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
