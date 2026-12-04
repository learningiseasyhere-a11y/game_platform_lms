"use client";

import React from "react";
import { ArrowDown, ArrowUp, Edit2, Plus, RefreshCw, Trash2 } from "lucide-react";
import { AdminTablePagination } from "./AdminTablePagination";
import { useAdminLanguages } from "./hooks/useAdminLanguages";

interface AdminLanguagesTabProps {
  languagesHook: ReturnType<typeof useAdminLanguages>;
}

export function AdminLanguagesTab({ languagesHook }: AdminLanguagesTabProps) {
  const {
    languagesList,
    loadingLanguages,
    langPage,
    setLangPage,
    langLimit,
    setLangLimit,
    paginatedLanguages,
    showLanguageModal,
    setShowLanguageModal,
    editingLanguage,
    langNameInput,
    setLangNameInput,
    langCodeInput,
    setLangCodeInput,
    langOrderInput,
    setLangOrderInput,
    submittingLanguage,
    fetchLanguages,
    openCreateLanguageModal,
    openEditLanguageModal,
    handleSaveLanguage,
    handleToggleLanguageActive,
    handleDeleteLanguage,
    handleMoveLanguageOrder,
  } = languagesHook;

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Languages &amp; Dynamic Dropdowns
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            Manage languages used across Student Registration, Student Panel switcher, Activity Links, and SCORM <code>lang</code> variable.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchLanguages}
            disabled={loadingLanguages}
            className="p-2 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl text-slate-600 hover:text-indigo-600 transition-colors cursor-pointer shadow-xs disabled:opacity-50"
            title="Refresh Languages List"
          >
            <RefreshCw className={`w-4 h-4 ${loadingLanguages ? "animate-spin text-indigo-600" : ""}`} />
          </button>
          <button
            onClick={openCreateLanguageModal}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Language</span>
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider text-[10px] border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4 w-28 font-semibold">Order</th>
                <th className="py-3.5 px-4 font-semibold">Language Name</th>
                <th className="py-3.5 px-4 font-semibold">SCORM / URL Code</th>
                <th className="py-3.5 px-4 font-semibold">Dropdown Status</th>
                <th className="py-3.5 px-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {languagesList.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500">
                    {loadingLanguages
                      ? "Loading languages..."
                      : "No languages defined yet. Click 'Add New Language' above."}
                  </td>
                </tr>
              ) : (
                paginatedLanguages.map((lang, idx) => {
                  const globalIdx = (langPage - 1) * langLimit + idx;
                  return (
                    <tr key={lang.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-slate-700 font-semibold w-6">
                            #{lang.displayOrder}
                          </span>
                          <div className="flex flex-col">
                            <button
                              onClick={() => handleMoveLanguageOrder(globalIdx, "up")}
                              disabled={globalIdx === 0}
                              className="text-slate-400 hover:text-slate-900 disabled:opacity-20 p-0.5 cursor-pointer disabled:cursor-not-allowed"
                              title="Move Up"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleMoveLanguageOrder(globalIdx, "down")}
                              disabled={globalIdx === languagesList.length - 1}
                              className="text-slate-400 hover:text-slate-900 disabled:opacity-20 p-0.5 cursor-pointer disabled:cursor-not-allowed"
                              title="Move Down"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4 font-semibold text-slate-900 text-sm">
                        {lang.name}
                      </td>

                      <td className="py-3 px-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-slate-100 border border-slate-200 font-mono text-xs font-semibold text-indigo-700">
                          {lang.code}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <button
                          onClick={() => handleToggleLanguageActive(lang)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                            lang.isActive
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-slate-100 text-slate-500 border border-slate-200"
                          }`}
                        >
                          {lang.isActive ? "Active in Dropdowns" : "Hidden"}
                        </button>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEditLanguageModal(lang)}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 border border-slate-200 cursor-pointer transition-colors"
                            title="Edit Language"
                          >
                            <Edit2 className="w-3.5 h-3.5 text-indigo-600" />
                          </button>
                          <button
                            onClick={() => handleDeleteLanguage(lang)}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 cursor-pointer transition-colors"
                            title="Delete Language"
                          >
                            <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <AdminTablePagination
          page={langPage}
          limit={langLimit}
          total={languagesList.length}
          itemLabel="languages"
          onPageChange={setLangPage}
          onLimitChange={(nextLimit) => {
            setLangLimit(nextLimit);
            setLangPage(1);
          }}
        />
      </div>

      {showLanguageModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-sm w-full p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900 mb-2">
              {editingLanguage ? "Edit Language" : "Add New Language"}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Active languages automatically appear in Student Registration, Student Dashboard switcher, and SCORM activity variables.
            </p>

            <form onSubmit={handleSaveLanguage} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Language Name
                </label>
                <input
                  type="text"
                  required
                  value={langNameInput}
                  onChange={(e) => setLangNameInput(e.target.value)}
                  placeholder="e.g. Marathi, Tamil, Gujarati"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Language Code (sent as <code>lang</code> variable)
                </label>
                <input
                  type="text"
                  required
                  value={langCodeInput}
                  onChange={(e) => setLangCodeInput(e.target.value)}
                  placeholder="e.g. mr, ta, gu, en, hi"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono text-xs focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Display Order (Rank)
                </label>
                <input
                  type="number"
                  required
                  value={langOrderInput}
                  onChange={(e) => setLangOrderInput(Number(e.target.value))}
                  placeholder="1, 2, 3..."
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono text-xs focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowLanguageModal(false)}
                  className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs transition-colors cursor-pointer border border-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingLanguage}
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 shadow-xs"
                >
                  {submittingLanguage ? "Saving..." : "Save Language"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
