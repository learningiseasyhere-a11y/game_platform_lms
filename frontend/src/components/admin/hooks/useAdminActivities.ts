"use client";

import { useState } from "react";
import { AdminActivityItem, api, BACKEND_BASE_URL, ClassItem } from "@/lib/api";
import { AdminActionMessage } from "../types";

export function useAdminActivities(
  setActionMessage: (msg: AdminActionMessage | null) => void,
  classesList: ClassItem[]
) {
  const [activitiesList, setActivitiesList] = useState<AdminActivityItem[]>([]);
  const [loadingActivities, setLoadingActivities] = useState(false);
  const [activityPage, setActivityPage] = useState(1);
  const [activityLimit, setActivityLimit] = useState(10);

  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showLinksModal, setShowLinksModal] = useState(false);
  const [editingLinksActivity, setEditingLinksActivity] = useState<AdminActivityItem | null>(null);
  const [previewActivity, setPreviewActivity] = useState<AdminActivityItem | null>(null);
  const [previewLangCode, setPreviewLangCode] = useState<string>("en");
  const [previewMode, setPreviewMode] = useState<"demo" | "full">("demo");

  const [uploadClassId, setUploadClassId] = useState<number | "">("");
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadCheckpoints, setUploadCheckpoints] = useState(3);
  const [uploadDemoCheckpoints, setUploadDemoCheckpoints] = useState(1);
  const [uploadLangName, setUploadLangName] = useState("English");
  const [uploadLangCode, setUploadLangCode] = useState("en");
  const [uploadTargetType, setUploadTargetType] = useState<"both" | "demo" | "full">("both");
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const [editingActivityConfig, setEditingActivityConfig] = useState<AdminActivityItem | null>(null);
  const [editActTitle, setEditActTitle] = useState("");
  const [editActTotalCp, setEditActTotalCp] = useState(3);
  const [editActDemoCp, setEditActDemoCp] = useState(1);
  const [submittingActivity, setSubmittingActivity] = useState(false);

  async function fetchActivities() {
    setLoadingActivities(true);
    const res = await api.getAdminActivities();
    if (res.success && res.data?.activities) {
      setActivitiesList(res.data.activities);
    }
    setLoadingActivities(false);
  }

  function openUploadActivityModal() {
    setUploadClassId(classesList.length > 0 ? classesList[0].id : "");
    setUploadTitle("");
    setUploadCheckpoints(3);
    setUploadDemoCheckpoints(1);
    setUploadLangName("English");
    setUploadLangCode("en");
    setUploadTargetType("both");
    setUploadFile(null);
    setShowUploadModal(true);
  }

  function openCreateActivityLinksModal() {
    setEditingLinksActivity(null);
    setShowLinksModal(true);
  }

  function openEditActivityLinksModal(act: AdminActivityItem) {
    setEditingLinksActivity(act);
    setShowLinksModal(true);
  }

  function openPreviewActivityModal(act: AdminActivityItem) {
    const langs = act.languages || [];
    const defLang = langs.find((l) => l.isDefault) || langs[0];
    setPreviewActivity(act);
    setPreviewLangCode(defLang?.languageCode || "en");
    setPreviewMode(defLang?.demoUrl ? "demo" : "full");
  }

  function resolveAdminPreviewUrl(act: AdminActivityItem): string {
    const langs = act.languages || [];
    const activeLang = langs.find((l) => l.languageCode === previewLangCode) || langs[0];
    let rawUrl =
      previewMode === "demo"
        ? activeLang?.demoUrl || activeLang?.fullUrl || ""
        : activeLang?.fullUrl || activeLang?.demoUrl || "";

    if (!rawUrl && act.storagePath && act.entryFile) {
      rawUrl = `/activities-storage/${act.storagePath}/${act.entryFile}`;
    }
    if (!rawUrl) return "about:blank";
    const base = rawUrl.startsWith("http") ? rawUrl : `${BACKEND_BASE_URL}${rawUrl}`;
    const sep = base.includes("?") ? "&" : "?";
    const isSubParam = previewMode === "full" ? "&isSubscribed=1" : "";
    return `${base}${sep}checkpoint=1&maxCompleted=0&demoLimit=${act.demoCheckpointsCount ?? 1}&lang=${encodeURIComponent(activeLang?.languageCode || "en")}${isSubParam}`;
  }

  function openEditActivityConfigModal(act: AdminActivityItem) {
    setEditingActivityConfig(act);
    setEditActTitle(act.title);
    setEditActTotalCp(act.totalCheckpoints);
    setEditActDemoCp(act.demoCheckpointsCount ?? 1);
  }

  async function handleUpdateActivityConfig(e: React.FormEvent) {
    e.preventDefault();
    if (!editingActivityConfig) return;
    setSubmittingActivity(true);
    const res = await api.updateActivityConfig(editingActivityConfig.id, {
      title: editActTitle.trim(),
      totalCheckpoints: Number(editActTotalCp),
      demoCheckpointsCount: Number(editActDemoCp),
    });
    setSubmittingActivity(false);

    if (res.success) {
      setActionMessage({
        type: "success",
        text: `Demo & Premium stages updated for ${editingActivityConfig.className}! (${editActDemoCp} Demo / ${Math.max(0, editActTotalCp - editActDemoCp)} Premium)`,
      });
      setEditingActivityConfig(null);
      await fetchActivities();
    } else {
      setActionMessage({
        type: "error",
        text: res.error?.message || "Failed to update activity configuration",
      });
    }
  }

  async function handleUploadActivity(e: React.FormEvent) {
    e.preventDefault();
    if (!uploadClassId || !uploadFile) {
      alert("Please select a class and upload a ZIP file");
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append("file", uploadFile);
    formData.append("classId", String(uploadClassId));
    formData.append("title", uploadTitle.trim() || "Class Activity Journey");
    formData.append("totalCheckpoints", String(uploadCheckpoints));
    formData.append("demoCheckpointsCount", String(uploadDemoCheckpoints));
    formData.append("languageName", uploadLangName.trim() || "English");
    formData.append("languageCode", uploadLangCode.trim().toLowerCase() || "en");
    formData.append("targetType", uploadTargetType);

    const res = await api.uploadActivityPackage(formData);
    setUploading(false);

    if (res.success) {
      setActionMessage({
        type: "success",
        text: res.message || "Activity journey package uploaded successfully!",
      });
      setShowUploadModal(false);
      await fetchActivities();
    } else {
      setActionMessage({
        type: "error",
        text: res.error?.message || "Failed to upload package",
      });
    }
  }

  async function handleDeleteActivity(activity: AdminActivityItem) {
    if (!confirm(`Are you sure you want to delete journey package for "${activity.className}"?`)) {
      return;
    }

    const res = await api.deleteActivityPackage(activity.id);
    if (res.success) {
      setActionMessage({
        type: "success",
        text: `Journey package for ${activity.className} deleted successfully`,
      });
      await fetchActivities();
    } else {
      setActionMessage({
        type: "error",
        text: res.error?.message || "Failed to delete activity",
      });
    }
  }

  const activityTotalPages = Math.max(1, Math.ceil(activitiesList.length / activityLimit));
  const paginatedActivities = activitiesList.slice(
    (activityPage - 1) * activityLimit,
    activityPage * activityLimit
  );

  return {
    activitiesList,
    loadingActivities,
    activityPage,
    setActivityPage,
    activityLimit,
    setActivityLimit,
    activityTotalPages,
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
  };
}
