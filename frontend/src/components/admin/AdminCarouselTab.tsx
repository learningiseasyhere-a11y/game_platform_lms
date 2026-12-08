"use client";

import React, { useState } from "react";
import { api, BACKEND_BASE_URL, CarouselSlideItem } from "@/lib/api";
import {
  ArrowDown,
  ArrowUp,
  Edit2,
  Images,
  Loader2,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { AdminActionMessage } from "./types";

interface AdminCarouselTabProps {
  slides: CarouselSlideItem[];
  loading: boolean;
  onRefresh: () => void;
  onActionMessage: (msg: AdminActionMessage | null) => void;
}

function resolvePreviewSrc(rawUrl: string): string {
  if (!rawUrl) return "";
  if (rawUrl.startsWith("http://") || rawUrl.startsWith("https://") || rawUrl.startsWith("/stitch/")) {
    return rawUrl;
  }
  return `${BACKEND_BASE_URL}${rawUrl.startsWith("/") ? "" : "/"}${rawUrl}`;
}

export function AdminCarouselTab({
  slides,
  loading,
  onRefresh,
  onActionMessage,
}: AdminCarouselTabProps) {
  const [showModal, setShowModal] = useState(false);
  const [editingSlide, setEditingSlide] = useState<CarouselSlideItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [form, setForm] = useState({
    title: "",
    subtitle: "",
    imageUrl: "",
    badgeText: "",
    ctaLabel: "",
    ctaLink: "",
    isActive: true,
    showOnLanding: true,
    showOnDashboard: true,
  });

  function openCreateModal() {
    setEditingSlide(null);
    setForm({
      title: "",
      subtitle: "",
      imageUrl: "",
      badgeText: "",
      ctaLabel: "",
      ctaLink: "",
      isActive: true,
      showOnLanding: true,
      showOnDashboard: true,
    });
    setShowModal(true);
  }

  function openEditModal(slide: CarouselSlideItem) {
    setEditingSlide(slide);
    setForm({
      title: slide.title,
      subtitle: slide.subtitle,
      imageUrl: slide.imageUrl,
      badgeText: slide.badgeText,
      ctaLabel: slide.ctaLabel,
      ctaLink: slide.ctaLink,
      isActive: slide.isActive,
      showOnLanding: slide.showOnLanding,
      showOnDashboard: slide.showOnDashboard,
    });
    setShowModal(true);
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    const res = await api.uploadCarouselImage(file);
    setUploadingImage(false);
    if (res.success && res.data?.imageUrl) {
      setForm((prev) => ({ ...prev, imageUrl: res.data!.imageUrl }));
    } else {
      onActionMessage({
        type: "error",
        text: res.error?.message || "Failed to upload image.",
      });
    }
  }

  async function handleSaveSlide(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() || !form.imageUrl.trim()) {
      onActionMessage({ type: "error", text: "Title and Image URL are required." });
      return;
    }

    setSaving(true);
    const res = editingSlide
      ? await api.updateAdminCarouselSlide(editingSlide.id, form)
      : await api.createAdminCarouselSlide(form);
    setSaving(false);

    if (res.success) {
      onActionMessage({
        type: "success",
        text: editingSlide ? "Carousel slide updated!" : "Carousel slide added!",
      });
      setShowModal(false);
      onRefresh();
    } else {
      onActionMessage({
        type: "error",
        text: res.error?.message || "Failed to save carousel slide.",
      });
    }
  }

  async function handleToggleActive(slide: CarouselSlideItem) {
    const res = await api.updateAdminCarouselSlide(slide.id, { isActive: !slide.isActive });
    if (res.success) {
      onActionMessage({
        type: "success",
        text: `Slide "${slide.title}" ${slide.isActive ? "hidden" : "activated"}.`,
      });
      onRefresh();
    }
  }

  async function handleDelete(slide: CarouselSlideItem) {
    if (!confirm(`Delete carousel slide "${slide.title}"?`)) return;
    const res = await api.deleteAdminCarouselSlide(slide.id);
    if (res.success) {
      onActionMessage({ type: "success", text: `Slide "${slide.title}" deleted.` });
      onRefresh();
    }
  }

  async function handleMoveOrder(idx: number, direction: "up" | "down") {
    const targetIdx = direction === "up" ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= slides.length) return;
    const reordered = [...slides];
    const tmp = reordered[idx];
    reordered[idx] = reordered[targetIdx];
    reordered[targetIdx] = tmp;

    const items = reordered.map((s, i) => ({ id: s.id, displayOrder: i + 1 }));
    await api.reorderAdminCarouselSlides(items);
    onRefresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Carousel Banners &amp; Highlights
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            Manage promotional slides displayed on the Landing Page and bottom of Student Dashboard.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="p-2 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl text-slate-600 hover:text-indigo-600 transition-colors cursor-pointer shadow-xs disabled:opacity-50"
            title="Refresh Carousel Slides"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-indigo-600" : ""}`} />
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Carousel Slide</span>
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider text-[10px] border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4 w-24 font-semibold">Order</th>
                <th className="py-3.5 px-4 font-semibold">Banner &amp; Title</th>
                <th className="py-3.5 px-4 font-semibold">Placements</th>
                <th className="py-3.5 px-4 font-semibold">Status</th>
                <th className="py-3.5 px-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {slides.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-500">
                    {loading
                      ? "Loading carousel slides..."
                      : "No carousel slides yet. Click 'Add Carousel Slide' to create one."}
                  </td>
                </tr>
              ) : (
                slides.map((slide, idx) => (
                  <tr key={slide.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-slate-700 font-semibold w-6">
                          #{idx + 1}
                        </span>
                        <div className="flex flex-col">
                          <button
                            type="button"
                            onClick={() => handleMoveOrder(idx, "up")}
                            disabled={idx === 0}
                            className="text-slate-400 hover:text-slate-900 disabled:opacity-20 p-0.5 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveOrder(idx, "down")}
                            disabled={idx === slides.length - 1}
                            className="text-slate-400 hover:text-slate-900 disabled:opacity-20 p-0.5 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-20 h-12 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0 flex items-center justify-center">
                          {slide.imageUrl ? (
                            <img
                              src={resolvePreviewSrc(slide.imageUrl)}
                              alt={slide.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Images className="w-4 h-4 text-slate-400" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 text-sm truncate max-w-xs">
                            {slide.title}
                          </div>
                          {slide.subtitle && (
                            <div className="text-[11px] text-slate-500 truncate max-w-xs">
                              {slide.subtitle}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="flex flex-wrap gap-1.5">
                        {slide.showOnLanding && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                            Landing Page
                          </span>
                        )}
                        {slide.showOnDashboard && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-50 text-sky-700 border border-sky-200">
                            Student Dashboard
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(slide)}
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider cursor-pointer ${
                          slide.isActive
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-slate-100 text-slate-500 border border-slate-200"
                        }`}
                      >
                        {slide.isActive ? "Active" : "Hidden"}
                      </button>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(slide)}
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 cursor-pointer"
                          title="Edit Slide"
                        >
                          <Edit2 className="w-3.5 h-3.5 text-indigo-600" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(slide)}
                          className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 cursor-pointer"
                          title="Delete Slide"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Slide Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 shadow-2xl my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-lg font-bold text-slate-900">
                {editingSlide ? "Edit Carousel Slide" : "Add Carousel Slide"}
              </h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSlide} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Slide Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. New Science Games Unlocked!"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Subtitle / Description</label>
                <textarea
                  rows={2}
                  value={form.subtitle}
                  onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                  placeholder="Short description shown on the slide..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Banner Image (Upload or Paste URL) *
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    required
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    placeholder="https://... or upload below"
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-slate-900"
                  />
                  <label className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 font-semibold cursor-pointer shrink-0">
                    {uploadingImage ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>{uploadingImage ? "Uploading..." : "Upload Image"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Badge Text</label>
                  <input
                    type="text"
                    value={form.badgeText}
                    onChange={(e) => setForm({ ...form, badgeText: e.target.value })}
                    placeholder="e.g. NEW"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Button Text</label>
                  <input
                    type="text"
                    value={form.ctaLabel}
                    onChange={(e) => setForm({ ...form, ctaLabel: e.target.value })}
                    placeholder="e.g. Explore Now"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Button Link</label>
                  <input
                    type="text"
                    value={form.ctaLink}
                    onChange={(e) => setForm({ ...form, ctaLink: e.target.value })}
                    placeholder="/register or https://..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-900"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.showOnLanding}
                    onChange={(e) => setForm({ ...form, showOnLanding: e.target.checked })}
                    className="rounded border-slate-300 text-indigo-600"
                  />
                  <span>Show on Landing Page</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.showOnDashboard}
                    onChange={(e) => setForm({ ...form, showOnDashboard: e.target.checked })}
                    className="rounded border-slate-300 text-indigo-600"
                  />
                  <span>Show on Student Dashboard (Bottom)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                    className="rounded border-slate-300 text-indigo-600"
                  />
                  <span>Slide Active (Visible)</span>
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingImage}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer disabled:opacity-50"
                >
                  {saving ? "Saving..." : editingSlide ? "Save Changes" : "Create Slide"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
