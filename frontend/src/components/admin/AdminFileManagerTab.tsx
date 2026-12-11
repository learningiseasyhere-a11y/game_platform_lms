"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  api,
  API_BASE,
  BACKEND_BASE_URL,
  FileManagerItem,
} from "@/lib/api";
import { AdminActionMessage } from "./types";
import {
  Archive,
  ChevronRight,
  Code2,
  Copy,
  Download,
  File as FileIcon,
  Folder,
  FolderPlus,
  Globe,
  HardDrive,
  KeyRound,
  Loader2,
  Lock,
  Pencil,
  RefreshCw,
  Save,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";

interface AdminFileManagerTabProps {
  onActionMessage: (msg: AdminActionMessage | null) => void;
}

function formatBytes(bytes: number): string {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  let idx = 0;
  let val = bytes;
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024;
    idx++;
  }
  return `${val.toFixed(idx === 0 ? 0 : 1)} ${units[idx]}`;
}

export function AdminFileManagerTab({ onActionMessage }: AdminFileManagerTabProps) {
  const [currentPath, setCurrentPath] = useState("");
  const [breadcrumbs, setBreadcrumbs] = useState<{ name: string; path: string }[]>([
    { name: "storage", path: "" },
  ]);
  const [items, setItems] = useState<FileManagerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [busyPath, setBusyPath] = useState<string | null>(null);

  // Upload state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadPercent, setUploadPercent] = useState(0);

  // Modals
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [renameTarget, setRenameTarget] = useState<FileManagerItem | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [unzipTarget, setUnzipTarget] = useState<FileManagerItem | null>(null);
  const [unzipFolder, setUnzipFolder] = useState("");
  const [flattenZip, setFlattenZip] = useState(true);

  // Editor state
  const [editorTarget, setEditorTarget] = useState<FileManagerItem | null>(null);
  const [editorContent, setEditorContent] = useState("");
  const [loadingEditor, setLoadingEditor] = useState(false);
  const [savingEditor, setSavingEditor] = useState(false);

  // Private Signed Link Modal
  const [signedTarget, setSignedTarget] = useState<FileManagerItem | null>(null);
  const [signedExpiry, setSignedExpiry] = useState(86400);
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [signedExpiresAt, setSignedExpiresAt] = useState<string | null>(null);
  const [generatingLink, setGeneratingLink] = useState(false);

  const loadDirectory = useCallback(
    async (targetPath: string) => {
      setLoading(true);
      const res = await api.listAdminFiles(targetPath);
      setLoading(false);
      if (res.success && res.data) {
        setCurrentPath(res.data.currentPath);
        setBreadcrumbs(res.data.breadcrumbs);
        setItems(res.data.items);
      } else {
        onActionMessage({
          type: "error",
          text: res.error?.message || "Failed to load directory",
        });
      }
    },
    [onActionMessage]
  );

  useEffect(() => {
    loadDirectory("");
  }, [loadDirectory]);

  const handleUploadFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploading(true);
    setUploadPercent(0);
    const res = await api.uploadAdminFiles(currentPath, Array.from(fileList), (pct) =>
      setUploadPercent(pct)
    );
    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (res.success) {
      onActionMessage({
        type: "success",
        text: `${res.data?.uploaded.length || 1} file(s) uploaded successfully.`,
      });
      await loadDirectory(currentPath);
    } else {
      onActionMessage({ type: "error", text: res.error?.message || "Upload failed" });
    }
  };

  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    const res = await api.createAdminFolder(currentPath, newFolderName.trim());
    if (res.success) {
      setShowNewFolder(false);
      setNewFolderName("");
      onActionMessage({ type: "success", text: "Folder created." });
      await loadDirectory(currentPath);
    } else {
      onActionMessage({ type: "error", text: res.error?.message || "Failed to create folder" });
    }
  };

  const handleRename = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renameTarget || !renameValue.trim()) return;
    const res = await api.renameAdminFileItem(renameTarget.relativePath, renameValue.trim());
    if (res.success) {
      setRenameTarget(null);
      setRenameValue("");
      onActionMessage({ type: "success", text: "Renamed successfully." });
      await loadDirectory(currentPath);
    } else {
      onActionMessage({ type: "error", text: res.error?.message || "Rename failed" });
    }
  };

  const handleDelete = async (item: FileManagerItem) => {
    if (!confirm(`Delete "${item.name}"?${item.type === "directory" ? " This deletes all files inside." : ""}`)) {
      return;
    }
    setBusyPath(item.relativePath);
    const res = await api.deleteAdminFileItem(item.relativePath);
    setBusyPath(null);
    if (res.success) {
      onActionMessage({ type: "success", text: `Deleted "${item.name}".` });
      await loadDirectory(currentPath);
    } else {
      onActionMessage({ type: "error", text: res.error?.message || "Delete failed" });
    }
  };

  const handleUnzip = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!unzipTarget) return;
    setBusyPath(unzipTarget.relativePath);
    const res = await api.unzipAdminFile(unzipTarget.relativePath, {
      targetFolder: unzipFolder.trim() || undefined,
      flattenSingleRoot: flattenZip,
    });
    setBusyPath(null);
    setUnzipTarget(null);
    if (res.success && res.data) {
      onActionMessage({
        type: "success",
        text: `Extracted ${res.data.fileCount} files into ${res.data.extractedTo}`,
      });
      await loadDirectory(currentPath);
    } else {
      onActionMessage({ type: "error", text: res.error?.message || "Unzip failed" });
    }
  };

  const handleOpenEditor = async (item: FileManagerItem) => {
    setEditorTarget(item);
    setLoadingEditor(true);
    const res = await api.getAdminFileContent(item.relativePath);
    setLoadingEditor(false);
    if (res.success && res.data) {
      setEditorContent(res.data.content);
    } else {
      setEditorTarget(null);
      onActionMessage({ type: "error", text: res.error?.message || "Cannot read file" });
    }
  };

  const handleSaveEditor = async () => {
    if (!editorTarget) return;
    setSavingEditor(true);
    const res = await api.saveAdminFileContent(editorTarget.relativePath, editorContent);
    setSavingEditor(false);
    if (res.success) {
      onActionMessage({ type: "success", text: `Saved "${editorTarget.name}".` });
      setEditorTarget(null);
      await loadDirectory(currentPath);
    } else {
      onActionMessage({ type: "error", text: res.error?.message || "Save failed" });
    }
  };

  const handleToggleVisibility = async (item: FileManagerItem) => {
    const nextVis = item.effectiveVisibility === "PUBLIC" ? "PRIVATE" : "PUBLIC";
    setBusyPath(item.relativePath);
    const res = await api.setAdminFileVisibility(item.relativePath, nextVis);
    setBusyPath(null);
    if (res.success) {
      onActionMessage({
        type: "success",
        text: `"${item.name}" is now ${nextVis}.`,
      });
      await loadDirectory(currentPath);
    } else {
      onActionMessage({ type: "error", text: res.error?.message || "Failed to update visibility" });
    }
  };

  const handleCopyOrGenerateLink = async (item: FileManagerItem) => {
    if (item.effectiveVisibility === "PUBLIC") {
      const fullUrl = `${BACKEND_BASE_URL}${item.publicPath}`;
      await navigator.clipboard.writeText(fullUrl);
      onActionMessage({ type: "success", text: `Copied public URL: ${fullUrl}` });
      return;
    }
    setSignedTarget(item);
    setSignedUrl(null);
    setSignedExpiresAt(null);
    setGeneratingLink(true);
    const res = await api.createAdminSignedFileLink(item.relativePath, signedExpiry);
    setGeneratingLink(false);
    if (res.success && res.data) {
      setSignedUrl(`${BACKEND_BASE_URL}${res.data.signedPath}`);
      setSignedExpiresAt(res.data.expiresAt);
    }
  };

  const handleRegenerateSignedLink = async (seconds: number) => {
    if (!signedTarget) return;
    setSignedExpiry(seconds);
    setGeneratingLink(true);
    const res = await api.createAdminSignedFileLink(signedTarget.relativePath, seconds);
    setGeneratingLink(false);
    if (res.success && res.data) {
      setSignedUrl(`${BACKEND_BASE_URL}${res.data.signedPath}`);
      setSignedExpiresAt(res.data.expiresAt);
    }
  };

  const filteredItems = items.filter((it) =>
    it.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
              <HardDrive className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Server File Manager</h2>
              <p className="text-xs text-slate-500">
                Upload, unzip, edit files in-browser, and toggle Public vs Private link access.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => handleUploadFiles(e.target.files)}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs cursor-pointer disabled:opacity-60"
            >
              {uploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              <span>{uploading ? `Uploading ${uploadPercent}%` : "Upload Files / ZIP"}</span>
            </button>

            <button
              onClick={() => setShowNewFolder(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
            >
              <FolderPlus className="w-3.5 h-3.5 text-indigo-600" />
              <span>New Folder</span>
            </button>

            <button
              onClick={() => loadDirectory(currentPath)}
              className="p-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 cursor-pointer"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>

        {/* Upload progress bar */}
        {uploading && (
          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
            <div
              className="bg-indigo-600 h-2 transition-all duration-150"
              style={{ width: `${uploadPercent}%` }}
            />
          </div>
        )}

        {/* Breadcrumbs + Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <nav className="flex items-center flex-wrap gap-1 text-xs font-semibold">
            {breadcrumbs.map((bc, idx) => (
              <React.Fragment key={bc.path || "root"}>
                {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-slate-400" />}
                <button
                  onClick={() => loadDirectory(bc.path)}
                  className={`px-2 py-1 rounded-lg cursor-pointer transition-colors ${
                    idx === breadcrumbs.length - 1
                      ? "bg-indigo-50 text-indigo-700 font-bold"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {bc.name}
                </button>
              </React.Fragment>
            ))}
          </nav>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter current folder..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>
      </div>

      {/* File Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px] font-bold">
              <tr>
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Size</th>
                <th className="py-3 px-4">Access</th>
                <th className="py-3 px-4">Modified</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-indigo-500" />
                    Loading files...
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    Folder is empty.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const isBusy = busyPath === item.relativePath;
                  return (
                    <tr key={item.relativePath} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {item.type === "directory" ? (
                            <Folder className="w-4 h-4 text-amber-500 shrink-0" />
                          ) : item.isZip ? (
                            <Archive className="w-4 h-4 text-purple-600 shrink-0" />
                          ) : item.isEditable ? (
                            <Code2 className="w-4 h-4 text-sky-600 shrink-0" />
                          ) : (
                            <FileIcon className="w-4 h-4 text-slate-400 shrink-0" />
                          )}

                          {item.type === "directory" ? (
                            <button
                              onClick={() => loadDirectory(item.relativePath)}
                              className="font-bold text-slate-900 hover:text-indigo-600 truncate cursor-pointer"
                            >
                              {item.name}
                            </button>
                          ) : item.isEditable ? (
                            <button
                              onClick={() => handleOpenEditor(item)}
                              className="font-semibold text-slate-800 hover:text-indigo-600 truncate cursor-pointer"
                            >
                              {item.name}
                            </button>
                          ) : (
                            <span className="font-semibold text-slate-800 truncate">
                              {item.name}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-4 text-slate-500 font-mono">
                        {item.type === "directory" ? "—" : formatBytes(item.size)}
                      </td>

                      <td className="py-3 px-4">
                        <button
                          onClick={() => handleToggleVisibility(item)}
                          disabled={isBusy}
                          title="Click to toggle Public / Private"
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer transition-colors ${
                            item.effectiveVisibility === "PRIVATE"
                              ? "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100"
                              : "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                          }`}
                        >
                          {item.effectiveVisibility === "PRIVATE" ? (
                            <Lock className="w-3 h-3" />
                          ) : (
                            <Globe className="w-3 h-3" />
                          )}
                          <span>{item.effectiveVisibility}</span>
                          {!item.visibility && item.effectiveVisibility === "PRIVATE" && (
                            <span className="text-[9px] opacity-75">(Inherited)</span>
                          )}
                        </button>
                      </td>

                      <td className="py-3 px-4 text-slate-500">
                        {new Date(item.modifiedAt).toLocaleString()}
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleCopyOrGenerateLink(item)}
                            className="px-2 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                            title={
                              item.effectiveVisibility === "PRIVATE"
                                ? "Generate Signed Private Link"
                                : "Copy Public Link"
                            }
                          >
                            {item.effectiveVisibility === "PRIVATE" ? (
                              <KeyRound className="w-3.5 h-3.5 text-rose-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5 text-indigo-600" />
                            )}
                            <span className="hidden xl:inline">
                              {item.effectiveVisibility === "PRIVATE" ? "Private Link" : "Copy URL"}
                            </span>
                          </button>

                          {item.isZip && (
                            <button
                              onClick={() => {
                                setUnzipTarget(item);
                                setUnzipFolder(item.name.replace(/\.zip$/i, ""));
                                setFlattenZip(true);
                              }}
                              disabled={isBusy}
                              className="px-2 py-1 rounded-lg border border-purple-200 bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold inline-flex items-center gap-1 cursor-pointer"
                              title="Extract ZIP here"
                            >
                              <Archive className="w-3.5 h-3.5" />
                              <span>Unzip</span>
                            </button>
                          )}

                          {item.isEditable && (
                            <button
                              onClick={() => handleOpenEditor(item)}
                              className="p-1.5 rounded-lg border border-slate-200 hover:bg-sky-50 text-sky-700 cursor-pointer"
                              title="Edit file"
                            >
                              <Code2 className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {item.type === "file" && (
                            <a
                              href={`${API_BASE}/file-manager/download?path=${encodeURIComponent(item.relativePath)}`}
                              className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700"
                              title="Download file"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </a>
                          )}

                          <button
                            onClick={() => {
                              setRenameTarget(item);
                              setRenameValue(item.name);
                            }}
                            className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 cursor-pointer"
                            title="Rename"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleDelete(item)}
                            disabled={isBusy}
                            className="p-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-600 cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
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
      </div>

      {/* New Folder Modal */}
      {showNewFolder && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateFolder}
            className="bg-white rounded-2xl border border-slate-200 p-6 w-full max-w-sm space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Create New Folder</h3>
              <button
                type="button"
                onClick={() => setShowNewFolder(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              autoFocus
              required
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="e.g. class-2-math"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-indigo-600"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowNewFolder(false)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
              >
                Create
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Rename Modal */}
      {renameTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleRename}
            className="bg-white rounded-2xl border border-slate-200 p-6 w-full max-w-sm space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Rename {renameTarget.name}</h3>
              <button
                type="button"
                onClick={() => setRenameTarget(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              autoFocus
              required
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-indigo-600"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRenameTarget(null)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
              >
                Rename
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Unzip Modal */}
      {unzipTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleUnzip}
            className="bg-white rounded-2xl border border-slate-200 p-6 w-full max-w-md space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Extract {unzipTarget.name}</h3>
              <button
                type="button"
                onClick={() => setUnzipTarget(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Extract Into Folder Name
              </label>
              <input
                type="text"
                required
                value={unzipFolder}
                onChange={(e) => setUnzipFolder(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-indigo-600"
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={flattenZip}
                onChange={(e) => setFlattenZip(e.target.checked)}
              />
              <span>Flatten nested single root folder (prevents folder/folder/ nesting)</span>
            </label>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setUnzipTarget(null)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyPath === unzipTarget.relativePath}
                className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
              >
                {busyPath === unzipTarget.relativePath && (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                )}
                <span>Extract Now</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Code / Text Editor Modal */}
      {editorTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-4xl h-[80vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div>
                <h3 className="text-sm font-bold text-slate-900">{editorTarget.name}</h3>
                <p className="text-[11px] text-slate-500 font-mono">{editorTarget.relativePath}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleSaveEditor}
                  disabled={savingEditor || loadingEditor}
                  className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {savingEditor ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Save className="w-3.5 h-3.5" />
                  )}
                  <span>Save File</span>
                </button>
                <button
                  onClick={() => setEditorTarget(null)}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {loadingEditor ? (
              <div className="flex-1 flex items-center justify-center text-slate-400 text-xs">
                <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading file content...
              </div>
            ) : (
              <textarea
                value={editorContent}
                onChange={(e) => setEditorContent(e.target.value)}
                spellCheck={false}
                className="flex-1 w-full p-4 font-mono text-xs text-slate-900 bg-white focus:outline-none resize-none"
              />
            )}
          </div>
        </div>
      )}

      {/* Signed Private Link Modal */}
      {signedTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 w-full max-w-lg space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-rose-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  Private Signed Link: {signedTarget.name}
                </h3>
              </div>
              <button
                onClick={() => setSignedTarget(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-500">
              Direct URLs for private files return <code className="font-mono">403 Forbidden</code>.
              Share this temporary signed link for authorized access:
            </p>

            <div className="flex items-center gap-2">
              {[
                { label: "1 Hour", sec: 3600 },
                { label: "24 Hours", sec: 86400 },
                { label: "7 Days", sec: 604800 },
                { label: "30 Days", sec: 2592000 },
              ].map((opt) => (
                <button
                  key={opt.sec}
                  onClick={() => handleRegenerateSignedLink(opt.sec)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                    signedExpiry === opt.sec
                      ? "bg-indigo-600 text-white border-indigo-600"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {generatingLink ? (
              <div className="py-4 text-center text-xs text-slate-400">
                <Loader2 className="w-4 h-4 animate-spin inline mr-1.5" /> Generating signed URL...
              </div>
            ) : signedUrl ? (
              <div className="space-y-2">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 font-mono text-[11px] break-all text-slate-800">
                  {signedUrl}
                </div>
                {signedExpiresAt && (
                  <p className="text-[11px] text-slate-500">
                    Expires: {new Date(signedExpiresAt).toLocaleString()}
                  </p>
                )}
                <div className="flex justify-end">
                  <button
                    onClick={async () => {
                      await navigator.clipboard.writeText(signedUrl);
                      onActionMessage({ type: "success", text: "Signed private link copied!" });
                    }}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Private Link</span>
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
