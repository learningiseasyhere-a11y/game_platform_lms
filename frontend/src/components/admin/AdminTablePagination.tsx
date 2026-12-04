"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface AdminTablePaginationProps {
  page: number;
  limit: number;
  total: number;
  itemLabel: string;
  disabled?: boolean;
  onPageChange: (nextPage: number) => void;
  onLimitChange?: (nextLimit: number) => void;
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

export function AdminTablePagination({
  page,
  limit,
  total,
  itemLabel,
  disabled = false,
  onPageChange,
  onLimitChange,
}: AdminTablePaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const start = total === 0 ? 0 : (safePage - 1) * limit + 1;
  const end = Math.min(safePage * limit, total);

  return (
    <div className="px-6 py-4 border-t border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-3 text-xs text-slate-500">
        <span>
          Showing <strong className="text-slate-800">{start}</strong> to{" "}
          <strong className="text-slate-800">{end}</strong> of{" "}
          <strong className="text-slate-800">{total}</strong> {itemLabel}
        </span>
        {onLimitChange && (
          <>
            <span className="text-slate-300">|</span>
            <label className="flex items-center gap-1.5 text-xs text-slate-600">
              <span>Rows:</span>
              <select
                value={limit}
                onChange={(e) => onLimitChange(Number(e.target.value))}
                disabled={disabled}
                className="bg-white border border-slate-300 rounded-lg px-2 py-1 text-xs text-slate-700 focus:outline-none focus:border-indigo-600 cursor-pointer"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </label>
          </>
        )}
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, safePage - 1))}
          disabled={safePage <= 1 || disabled}
          className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-white text-xs flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed transition-colors"
          title="Previous Page"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Prev</span>
        </button>

        {getPageNumbers(safePage, totalPages).map((p) => (
          <button
            type="button"
            key={p}
            onClick={() => onPageChange(p)}
            disabled={disabled}
            className={`w-7 h-7 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              p === safePage
                ? "bg-indigo-600 text-white shadow-xs"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
            }`}
          >
            {p}
          </button>
        ))}

        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
          disabled={safePage >= totalPages || disabled}
          className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-white text-xs flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed transition-colors"
          title="Next Page"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
