"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiUser } from "@/lib/api";
import { AlertCircle, Check, Edit3, Loader2, Lock, X } from "lucide-react";
import { ProfileFormState } from "./types";

interface ProfileEditModalProps {
  isOpen: boolean;
  user: ApiUser | null;
  onClose: () => void;
  onSaved: (updatedUser: ApiUser) => void;
}

export function ProfileEditModal({ isOpen, user, onClose, onSaved }: ProfileEditModalProps) {
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileForm, setProfileForm] = useState<ProfileFormState>({
    fullName: "",
    mobileNumber: "",
    schoolName: "",
    city: "",
    state: "",
  });

  useEffect(() => {
    if (!isOpen || !user) return;
    setProfileForm({
      fullName: user.fullName || "",
      mobileNumber: user.mobileNumber || "",
      schoolName: user.schoolName || "",
      city: user.city || "",
      state: user.state || "",
    });
    setProfileError(null);
  }, [isOpen, user]);

  if (!isOpen) return null;

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    setProfileError(null);

    try {
      if (!profileForm.fullName.trim()) {
        throw new Error("Full name is required");
      }

      const res = await api.updateMyProfile({
        fullName: profileForm.fullName.trim(),
        mobileNumber: profileForm.mobileNumber.trim() || undefined,
        schoolName: profileForm.schoolName.trim() || undefined,
        city: profileForm.city.trim() || undefined,
        state: profileForm.state.trim() || undefined,
      });

      if (res.success && res.data?.user) {
        onSaved(res.data.user);
      } else {
        throw new Error(res.error?.message || res.message || "Failed to update profile");
      }
    } catch (err: any) {
      setProfileError(err.message || "Failed to update profile");
    } finally {
      setSavingProfile(false);
    }
  }

  const inputClassName =
    "w-full px-3.5 py-2.5 rounded-xl border border-light-outline bg-light-surface focus:outline-none focus:ring-4 focus:ring-purple-tint focus:border-light-primary text-xs sm:text-sm font-semibold text-light-on-surface transition-all";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-light-on-surface/55 backdrop-blur-xs p-4 overflow-y-auto font-body">
      <div className="bg-light-surface border border-light-outline-variant rounded-3xl w-full max-w-lg p-6 sm:p-7 shadow-2xl my-8">
        <div className="flex items-center justify-between pb-4 border-b border-light-outline-variant mb-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-purple-tint border border-light-primary/20 text-light-primary">
              <Edit3 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-light-on-surface">
                Update Profile Details
              </h3>
              <p className="text-xs font-semibold text-light-on-surface-variant">
                Edit your student contact info
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-light-on-surface-variant hover:text-light-on-surface rounded-xl hover:bg-light-surface-variant transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {profileError && (
          <div className="mb-4 p-3 rounded-xl bg-light-error-container border border-light-error/25 text-light-on-error-container text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-light-error" />
            <span>{profileError}</span>
          </div>
        )}

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div>
            <label className="block text-xs font-extrabold text-light-on-surface mb-1.5">
              Full Name <span className="text-light-error">*</span>
            </label>
            <input
              type="text"
              required
              value={profileForm.fullName}
              onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
              placeholder="Enter full name"
              className={inputClassName}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-extrabold text-light-on-surface mb-1.5">
                Mobile Number
              </label>
              <input
                type="tel"
                value={profileForm.mobileNumber}
                onChange={(e) => setProfileForm({ ...profileForm, mobileNumber: e.target.value })}
                placeholder="10-digit mobile"
                className={inputClassName}
              />
            </div>
            <div>
              <label className="block text-xs font-extrabold text-light-on-surface mb-1.5">
                School Name
              </label>
              <input
                type="text"
                value={profileForm.schoolName}
                onChange={(e) => setProfileForm({ ...profileForm, schoolName: e.target.value })}
                placeholder="Enter school name"
                className={inputClassName}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-extrabold text-light-on-surface mb-1.5">
                City
              </label>
              <input
                type="text"
                value={profileForm.city}
                onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                placeholder="Enter city"
                className={inputClassName}
              />
            </div>
            <div>
              <label className="block text-xs font-extrabold text-light-on-surface mb-1.5">
                State
              </label>
              <input
                type="text"
                value={profileForm.state}
                onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })}
                placeholder="Enter state"
                className={inputClassName}
              />
            </div>
          </div>

          <div className="pt-2 border-t border-light-outline-variant">
            <div className="p-3.5 bg-yellow-tint border border-sunny-yellow/35 rounded-2xl flex items-start justify-between gap-3 text-xs text-light-on-tertiary-container">
              <div className="flex items-start gap-2.5">
                <Lock className="w-4 h-4 text-sunny-yellow shrink-0 mt-0.5" />
                <div>
                  <span className="font-extrabold block">Password changes:</span>
                  <span className="text-[11px] font-semibold leading-snug">
                    To change or reset your password, please contact Admin Helpdesk.
                  </span>
                </div>
              </div>
              <Link
                href="/helpdesk"
                className="shrink-0 px-3 py-1.5 rounded-xl bg-sunny-yellow hover:bg-[#D97706] text-light-on-surface text-[11px] font-extrabold transition-colors"
              >
                Contact Admin
              </Link>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-light-outline-variant mt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={savingProfile}
              className="px-4 py-2.5 rounded-xl border border-light-outline text-light-on-surface hover:bg-light-surface-variant text-xs font-extrabold cursor-pointer transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingProfile}
              className="px-5 py-2.5 rounded-xl bg-light-primary hover:bg-purple-hover text-white text-xs font-extrabold border-b-3 border-[#4C1D95] transition-all flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {savingProfile ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving Changes...</span>
                </>
              ) : (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
