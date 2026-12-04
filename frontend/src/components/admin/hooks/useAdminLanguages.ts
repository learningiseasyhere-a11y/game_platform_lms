"use client";

import { useState } from "react";
import { api, LanguageItem } from "@/lib/api";
import { AdminActionMessage } from "../types";

export function useAdminLanguages(
  setActionMessage: (msg: AdminActionMessage | null) => void
) {
  const [languagesList, setLanguagesList] = useState<LanguageItem[]>([]);
  const [loadingLanguages, setLoadingLanguages] = useState(false);
  const [langPage, setLangPage] = useState(1);
  const [langLimit, setLangLimit] = useState(10);

  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [editingLanguage, setEditingLanguage] = useState<LanguageItem | null>(null);
  const [langNameInput, setLangNameInput] = useState("");
  const [langCodeInput, setLangCodeInput] = useState("");
  const [langOrderInput, setLangOrderInput] = useState(0);
  const [submittingLanguage, setSubmittingLanguage] = useState(false);

  async function fetchLanguages() {
    setLoadingLanguages(true);
    const res = await api.getAllLanguages();
    if (res.success && res.data?.languages) {
      setLanguagesList(res.data.languages);
    }
    setLoadingLanguages(false);
  }

  function openCreateLanguageModal() {
    setEditingLanguage(null);
    setLangNameInput("");
    setLangCodeInput("");
    const nextOrder =
      languagesList.length > 0 ? Math.max(...languagesList.map((l) => l.displayOrder)) + 1 : 1;
    setLangOrderInput(nextOrder);
    setShowLanguageModal(true);
  }

  function openEditLanguageModal(lang: LanguageItem) {
    setEditingLanguage(lang);
    setLangNameInput(lang.name);
    setLangCodeInput(lang.code);
    setLangOrderInput(lang.displayOrder);
    setShowLanguageModal(true);
  }

  async function handleSaveLanguage(e: React.FormEvent) {
    e.preventDefault();
    if (!langNameInput.trim() || !langCodeInput.trim()) return;

    setSubmittingLanguage(true);
    if (editingLanguage) {
      const res = await api.updateLanguage(editingLanguage.id, {
        name: langNameInput.trim(),
        code: langCodeInput.trim().toLowerCase(),
        displayOrder: Number(langOrderInput),
      });
      if (res.success) {
        setActionMessage({
          type: "success",
          text: `Language "${langNameInput.trim()}" updated successfully!`,
        });
        setShowLanguageModal(false);
        await fetchLanguages();
      } else {
        setActionMessage({
          type: "error",
          text: res.error?.message || "Failed to update language",
        });
      }
    } else {
      const res = await api.createLanguage({
        name: langNameInput.trim(),
        code: langCodeInput.trim().toLowerCase(),
        displayOrder: Number(langOrderInput),
        isActive: true,
      });
      if (res.success) {
        setActionMessage({
          type: "success",
          text: `Language "${langNameInput.trim()}" added for dropdowns!`,
        });
        setShowLanguageModal(false);
        await fetchLanguages();
      } else {
        setActionMessage({
          type: "error",
          text: res.error?.message || "Failed to create language",
        });
      }
    }
    setSubmittingLanguage(false);
  }

  async function handleToggleLanguageActive(lang: LanguageItem) {
    const res = await api.updateLanguage(lang.id, { isActive: !lang.isActive });
    if (res.success) {
      setActionMessage({
        type: "success",
        text: `Language "${lang.name}" ${lang.isActive ? "hidden from" : "enabled in"} dropdowns`,
      });
      await fetchLanguages();
    }
  }

  async function handleDeleteLanguage(lang: LanguageItem) {
    if (!confirm(`Are you sure you want to delete language "${lang.name}" (${lang.code})?`)) return;
    const res = await api.deleteLanguage(lang.id);
    if (res.success) {
      setActionMessage({
        type: "success",
        text: `Language "${lang.name}" deleted`,
      });
      await fetchLanguages();
    } else {
      setActionMessage({
        type: "error",
        text: res.error?.message || "Failed to delete language",
      });
    }
  }

  async function handleMoveLanguageOrder(index: number, direction: "up" | "down") {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= languagesList.length) return;

    const updated = [...languagesList];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;

    const items = updated.map((l, idx) => ({
      id: l.id,
      displayOrder: idx + 1,
    }));

    setLanguagesList(
      updated.map((l, idx) => ({
        ...l,
        displayOrder: idx + 1,
      }))
    );

    const res = await api.reorderLanguages(items);
    if (!res.success) {
      setActionMessage({ type: "error", text: "Failed to save language order" });
      await fetchLanguages();
    }
  }

  const paginatedLanguages = languagesList.slice(
    (langPage - 1) * langLimit,
    langPage * langLimit
  );

  return {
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
  };
}
