"use client";

import React from "react";
import { ClassItem, LanguageItem } from "@/lib/api";
import {
  BookOpen,
  Edit2,
  Gamepad2,
  Globe,
  Link2,
  Play,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { AdminActivityLinksModal } from "./AdminActivityLinksModal";
import { AdminTablePagination } from "./AdminTablePagination";
import { AdminActionMessage } from "./types";
import { useAdminActivities } from "./hooks/useAdminActivities";

interface AdminActivitiesTabProps {
  activitiesHook: ReturnType<typeof useAdminActivities>;
  classesList: ClassItem[];
  languagesList: LanguageItem[];
  setActionMessage: (msg: AdminActionMessage | null) => void;
}

export function AdminActivitiesTab({
  activitiesHook,
  classesList,
  languagesList,
  setActionMessage,
}: AdminActivitiesTabProps) {
  const {
    activitiesList,
    loadingActivities,
    activityPage,
    setActivityPage,
    activityLimit,
    setActivityLimit,
    paginatedActivities,
    showUploadModal,
    setShowUploadModal,
    showLinksModal,
    setShowLinksModal,
    editingLinksActivity,
    previewActivity,
    setPreviewActivity,
    previewLangCode,
    setPreviewLangCode,
    previewMode,
    setPreviewMode,
    uploadClassId,
    setUploadClassId,
    uploadTitle,
    setUploadTitle,
    uploadCheckpoints,
    setUploadCheckpoints,
    uploadDemoCheckpoints,
    setUploadDemoCheckpoints,
    uploadLangName,
    setUploadLangName,
    uploadLangCode,
    setUploadLangCode,
    uploadTargetType,
    setUploadTargetType,
    uploadFile,
    setUploadFile,
    uploading,
    editingActivityConfig,
    setEditingActivityConfig,
    editActTitle,
    setEditActTitle,
    editActTotalCp,
    setEditActTotalCp,
    editActDemoCp,
    setEditActDemoCp,
    submittingActivity,
    fetchActivities,
    openUploadActivityModal,
    openCreateActivityLinksModal,
    openEditActivityLinksModal,
    openPreviewActivityModal,
    resolveAdminPreviewUrl,
    openEditActivityConfigModal,
    handleUpdateActivityConfig,
    handleUploadActivity,
    handleDeleteActivity,
  } = activitiesHook;

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Class Game Journeys &amp; Language Links
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            Configure separate Demo &amp; Full Version links across multiple languages for each class (or upload optional ZIP fallback packages).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={fetchActivities}
            disabled={loadingActivities}
            className="p-2 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl text-slate-600 hover:text-indigo-600 transition-colors cursor-pointer shadow-xs disabled:opacity-50"
            title="Refresh Activities List"
          >
            <RefreshCw className={`w-4 h-4 ${loadingActivities ? "animate-spin text-indigo-600" : ""}`} />
          </button>
          <button
            onClick={openCreateActivityLinksModal}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-all cursor-pointer"
          >
            <Link2 className="w-4 h-4" />
            <span>+ Add / Manage Activity Links</span>
          </button>

          <button
            onClick={openUploadActivityModal}
            className="flex items-center gap-2 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-xl text-xs font-semibold shadow-xs transition-all cursor-pointer"
          >
            <Upload className="w-4 h-4 text-slate-500" />
            <span>Upload ZIP Fallback</span>
          </button>
        </div>
      </div>

      {/* Activities Paginated Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider text-[10px] border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4 font-semibold">Assigned Class</th>
                <th className="py-3.5 px-4 font-semibold">Activity Title &amp; Languages (Demo / Full)</th>
                <th className="py-3.5 px-4 font-semibold">Checkpoints / Stages</th>
                <th className="py-3.5 px-4 font-semibold">Version &amp; Mode</th>
                <th className="py-3.5 px-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loadingActivities ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                      <span>Loading game journeys...</span>
                    </div>
                  </td>
                </tr>
              ) : activitiesList.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-500">
                    No activities configured yet. Click &apos;+ Add / Manage Activity Links&apos; above.
                  </td>
                </tr>
              ) : (
                paginatedActivities.map((act) => (
                  <tr key={act.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-4 px-4">
                      <div className="font-bold text-indigo-700 text-sm flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
                        <span>{act.className}</span>
                      </div>
                    </td>

                    <td className="py-4 px-4 font-medium text-slate-900">
                      <div className="font-semibold text-slate-900">{act.title}</div>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                        {act.languages && act.languages.length > 0 ? (
                          act.languages.map((lang) => (
                            <span
                              key={lang.languageCode}
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-semibold border ${
                                lang.isDefault
                                  ? "bg-indigo-50 text-indigo-800 border-indigo-200"
                                  : "bg-slate-50 text-slate-700 border-slate-200"
                              }`}
                              title={`Demo: ${lang.demoUrl || "None"} | Full: ${lang.fullUrl || "None"}`}
                            >
                              <Globe className="w-2.5 h-2.5" />
                              <span>{lang.languageName}</span>
                              <span className={lang.demoUrl ? "text-sky-600" : "text-slate-300"}>
                                {lang.demoUrl ? "Demo✓" : "Demo—"}
                              </span>
                              <span className={lang.fullUrl ? "text-emerald-600" : "text-slate-300"}>
                                {lang.fullUrl ? "Full✓" : "Full—"}
                              </span>
                            </span>
                          ))
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">No links configured</span>
                        )}
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-sky-50 text-sky-700 border border-sky-200">
                          Demo: {act.demoCheckpointsCount ?? 1}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-purple-50 text-purple-700 border border-purple-200">
                          Premium: {Math.max(0, act.totalCheckpoints - (act.demoCheckpointsCount ?? 1))}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          ({act.totalCheckpoints} Total)
                        </span>
                      </div>
                    </td>

                    <td className="py-4 px-4 text-slate-600 font-mono text-[11px]">
                      <span className="font-bold text-slate-800">v{act.version}</span>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        {act.storagePath ? "ZIP + Links" : "Hosted URL Links"}
                      </div>
                    </td>

                    <td className="py-4 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditActivityLinksModal(act)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 cursor-pointer text-xs font-semibold transition-colors"
                          title="Add or Edit Languages, Demo Links & Full Links"
                        >
                          <Globe className="w-3.5 h-3.5" />
                          <span>Links &amp; Langs</span>
                        </button>
                        <button
                          onClick={() => openEditActivityConfigModal(act)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 cursor-pointer text-xs font-semibold transition-colors"
                          title="Configure Demo vs Premium Stages"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          <span>Config</span>
                        </button>
                        <button
                          onClick={() => openPreviewActivityModal(act)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 cursor-pointer text-xs font-semibold transition-colors"
                          title="Test & Preview Demo or Full Link"
                        >
                          <Play className="w-3.5 h-3.5" />
                          <span>Preview</span>
                        </button>
                        <button
                          onClick={() => handleDeleteActivity(act)}
                          className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 cursor-pointer transition-colors"
                          title="Delete Journey Package"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <AdminTablePagination
          page={activityPage}
          limit={activityLimit}
          total={activitiesList.length}
          itemLabel="packages"
          onPageChange={setActivityPage}
          onLimitChange={(nextLimit) => {
            setActivityLimit(nextLimit);
            setActivityPage(1);
          }}
        />
      </div>

      {/* Edit Activity Demo vs Premium Config Modal */}
      {editingActivityConfig && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900 mb-1">
              Edit Demo &amp; Premium Settings
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Configure how many stages in <strong>{editingActivityConfig.className}</strong> are Free Demo vs Paid Premium.
            </p>

            <form onSubmit={handleUpdateActivityConfig} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Journey Title</label>
                <input
                  type="text"
                  required
                  value={editActTitle}
                  onChange={(e) => setEditActTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:border-indigo-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Total Stages</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={editActTotalCp}
                    onChange={(e) => setEditActTotalCp(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-bold text-xs focus:outline-none focus:border-indigo-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Free Demo Stages</label>
                  <input
                    type="number"
                    min={0}
                    max={editActTotalCp}
                    required
                    value={editActDemoCp}
                    onChange={(e) => setEditActDemoCp(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-bold text-xs focus:outline-none focus:border-indigo-600"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-100 text-xs text-indigo-800">
                Summary: Stages <strong>1 to {editActDemoCp}</strong> are Free Demo. Stages{" "}
                <strong>{editActDemoCp + 1} to {editActTotalCp}</strong> ({Math.max(0, editActTotalCp - editActDemoCp)} stages) require Subscription.
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingActivityConfig(null)}
                  className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingActivity}
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  {submittingActivity ? "Updating..." : "Save Configuration"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Upload Journey Package Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900 mb-1">
              Upload Class Journey Package
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Upload a .zip package containing an index.html file with linked checkpoints.
            </p>

            <form onSubmit={handleUploadActivity} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Target Class</label>
                <select
                  required
                  value={uploadClassId}
                  onChange={(e) => setUploadClassId(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:border-indigo-600"
                >
                  {classesList.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Journey Title</label>
                <input
                  type="text"
                  required
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  placeholder="e.g. Class 1 Interactive Learning Journey"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:border-indigo-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Total Stages</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={uploadCheckpoints}
                    onChange={(e) => setUploadCheckpoints(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:border-indigo-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Free Demo Stages</label>
                  <input
                    type="number"
                    min={0}
                    max={uploadCheckpoints}
                    required
                    value={uploadDemoCheckpoints}
                    onChange={(e) => setUploadDemoCheckpoints(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:border-indigo-600"
                  />
                </div>
              </div>
              <p className="text-[10px] text-slate-500 -mt-2">
                Remaining <strong>{Math.max(0, uploadCheckpoints - uploadDemoCheckpoints)}</strong> stages will require paid subscription.
              </p>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Language Name</label>
                  <input
                    type="text"
                    value={uploadLangName}
                    onChange={(e) => setUploadLangName(e.target.value)}
                    placeholder="English"
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:border-indigo-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Lang Code</label>
                  <input
                    type="text"
                    value={uploadLangCode}
                    onChange={(e) => setUploadLangCode(e.target.value)}
                    placeholder="en"
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono text-xs focus:outline-none focus:border-indigo-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Assign To</label>
                  <select
                    value={uploadTargetType}
                    onChange={(e) => setUploadTargetType(e.target.value as "both" | "demo" | "full")}
                    className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:border-indigo-600"
                  >
                    <option value="both">Demo + Full</option>
                    <option value="demo">Demo Only</option>
                    <option value="full">Full Only</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">ZIP Package File</label>
                <input
                  type="file"
                  accept=".zip"
                  required
                  onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                  className="w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
                />
                <p className="text-[10px] text-slate-400 mt-1">Must contain an index.html at root (Max 100MB)</p>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs transition-colors cursor-pointer border border-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading || !uploadFile}
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 shadow-xs flex items-center gap-1.5"
                >
                  {uploading ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Extracting &amp; Validating...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-3.5 h-3.5" />
                      <span>Extract &amp; Deploy Package</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Admin Activity Links & Languages Modal */}
      <AdminActivityLinksModal
        isOpen={showLinksModal}
        editingActivity={editingLinksActivity}
        classesList={classesList}
        languagesList={languagesList}
        onClose={() => setShowLinksModal(false)}
        onSaved={async (msg) => {
          setActionMessage({ type: "success", text: msg });
          await fetchActivities();
        }}
      />

      {/* Admin Game Preview Sandbox Modal */}
      {previewActivity && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 sm:p-6">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-5xl w-full h-[85vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-4 px-6 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-indigo-100 text-indigo-700 rounded-lg">
                  <Gamepad2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{previewActivity.title}</h3>
                  <p className="text-[10px] text-slate-500">
                    Previewing {previewActivity.className} ({previewMode.toUpperCase()} Version)
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {previewActivity.languages && previewActivity.languages.length > 0 && (
                  <select
                    value={previewLangCode}
                    onChange={(e) => setPreviewLangCode(e.target.value)}
                    className="bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-800 cursor-pointer"
                  >
                    {previewActivity.languages.map((l) => (
                      <option key={l.languageCode} value={l.languageCode}>
                        {l.languageName}
                      </option>
                    ))}
                  </select>
                )}

                <div className="inline-flex rounded-lg bg-slate-200 p-0.5 text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() => setPreviewMode("demo")}
                    className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                      previewMode === "demo"
                        ? "bg-white text-sky-700 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Demo Link
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode("full")}
                    className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                      previewMode === "full"
                        ? "bg-white text-emerald-700 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Full Link
                  </button>
                </div>

                <button
                  onClick={() => setPreviewActivity(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 bg-slate-100 p-2">
              <iframe
                key={`${previewActivity.id}-${previewLangCode}-${previewMode}`}
                src={resolveAdminPreviewUrl(previewActivity)}
                className="w-full h-full border-0 rounded-2xl bg-white shadow-inner"
                sandbox="allow-scripts allow-forms allow-same-origin allow-popups allow-modals"
                title={previewActivity.title}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
