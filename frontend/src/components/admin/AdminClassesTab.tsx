"use client";

import React from "react";
import { ArrowDown, ArrowUp, Edit2, Plus, RefreshCw, Trash2 } from "lucide-react";
import { AdminTablePagination } from "./AdminTablePagination";
import { useAdminClasses } from "./hooks/useAdminClasses";

interface AdminClassesTabProps {
  classesHook: ReturnType<typeof useAdminClasses>;
}

export function AdminClassesTab({ classesHook }: AdminClassesTabProps) {
  const {
    classesList,
    loadingClasses,
    classPage,
    setClassPage,
    classLimit,
    setClassLimit,
    paginatedClasses,
    showClassModal,
    setShowClassModal,
    editingClass,
    classNameInput,
    setClassNameInput,
    classOrderInput,
    setClassOrderInput,
    submittingClass,
    fetchClasses,
    openCreateClassModal,
    openEditClassModal,
    handleSaveClass,
    handleToggleClassActive,
    handleDeleteClass,
    handleMoveOrder,
  } = classesHook;

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Class List &amp; Registration Dropdown Order
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            Manage which classes appear in the registration dropdown and control their exact display order.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchClasses}
            disabled={loadingClasses}
            className="p-2 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl text-slate-600 hover:text-indigo-600 transition-colors cursor-pointer shadow-xs disabled:opacity-50"
            title="Refresh Classes List"
          >
            <RefreshCw className={`w-4 h-4 ${loadingClasses ? "animate-spin text-indigo-600" : ""}`} />
          </button>
          <button
            onClick={openCreateClassModal}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Class</span>
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider text-[10px] border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4 w-28 font-semibold">Order</th>
                <th className="py-3.5 px-4 font-semibold">Class / Grade Name</th>
                <th className="py-3.5 px-4 font-semibold">Dropdown Status</th>
                <th className="py-3.5 px-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {classesList.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-slate-500">
                    {loadingClasses
                      ? "Loading classes..."
                      : "No classes defined yet. Click 'Add New Class' above."}
                  </td>
                </tr>
              ) : (
                paginatedClasses.map((cls, idx) => {
                  const globalIdx = (classPage - 1) * classLimit + idx;
                  return (
                    <tr key={cls.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-slate-700 font-semibold w-6">
                            #{cls.display_order}
                          </span>
                          <div className="flex flex-col">
                            <button
                              onClick={() => handleMoveOrder(globalIdx, "up")}
                              disabled={globalIdx === 0}
                              className="text-slate-400 hover:text-slate-900 disabled:opacity-20 p-0.5 cursor-pointer disabled:cursor-not-allowed"
                              title="Move Up"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleMoveOrder(globalIdx, "down")}
                              disabled={globalIdx === classesList.length - 1}
                              className="text-slate-400 hover:text-slate-900 disabled:opacity-20 p-0.5 cursor-pointer disabled:cursor-not-allowed"
                              title="Move Down"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4 font-semibold text-slate-900 text-sm">
                        {cls.name}
                      </td>

                      <td className="py-3 px-4">
                        <button
                          onClick={() => handleToggleClassActive(cls)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                            cls.is_active
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-slate-100 text-slate-500 border border-slate-200"
                          }`}
                        >
                          {cls.is_active ? "Active in Dropdown" : "Hidden"}
                        </button>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEditClassModal(cls)}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 border border-slate-200 cursor-pointer transition-colors"
                            title="Edit Class Name or Order"
                          >
                            <Edit2 className="w-3.5 h-3.5 text-indigo-600" />
                          </button>
                          <button
                            onClick={() => handleDeleteClass(cls)}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 cursor-pointer transition-colors"
                            title="Delete Class"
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
          page={classPage}
          limit={classLimit}
          total={classesList.length}
          itemLabel="classes"
          onPageChange={setClassPage}
          onLimitChange={(nextLimit) => {
            setClassLimit(nextLimit);
            setClassPage(1);
          }}
        />
      </div>

      {showClassModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-sm w-full p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900 mb-2">
              {editingClass ? "Edit Class" : "Add New Class"}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              This class will appear in the registration dropdown according to its display order.
            </p>

            <form onSubmit={handleSaveClass} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Class / Grade Name
                </label>
                <input
                  type="text"
                  required
                  value={classNameInput}
                  onChange={(e) => setClassNameInput(e.target.value)}
                  placeholder="e.g. Nursery, Class 8, Grade 5"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Display Order (Rank)
                </label>
                <input
                  type="number"
                  required
                  value={classOrderInput}
                  onChange={(e) => setClassOrderInput(Number(e.target.value))}
                  placeholder="1, 2, 3..."
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono text-xs focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowClassModal(false)}
                  className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs transition-colors cursor-pointer border border-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingClass}
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 shadow-xs"
                >
                  {submittingClass ? "Saving..." : "Save Class"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
