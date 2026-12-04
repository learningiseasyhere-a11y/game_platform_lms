"use client";

import { useState } from "react";
import { api, ClassItem } from "@/lib/api";
import { AdminActionMessage } from "../types";

export function useAdminClasses(
  setActionMessage: (msg: AdminActionMessage | null) => void
) {
  const [classesList, setClassesList] = useState<ClassItem[]>([]);
  const [loadingClasses, setLoadingClasses] = useState(false);
  const [classPage, setClassPage] = useState(1);
  const [classLimit, setClassLimit] = useState(10);

  const [showClassModal, setShowClassModal] = useState(false);
  const [editingClass, setEditingClass] = useState<ClassItem | null>(null);
  const [classNameInput, setClassNameInput] = useState("");
  const [classOrderInput, setClassOrderInput] = useState(0);
  const [submittingClass, setSubmittingClass] = useState(false);

  async function fetchClasses() {
    setLoadingClasses(true);
    const res = await api.getAllClasses();
    if (res.success && res.data?.classes) {
      setClassesList(res.data.classes);
    }
    setLoadingClasses(false);
  }

  function openCreateClassModal() {
    setEditingClass(null);
    setClassNameInput("");
    const nextOrder =
      classesList.length > 0 ? Math.max(...classesList.map((c) => c.display_order)) + 1 : 1;
    setClassOrderInput(nextOrder);
    setShowClassModal(true);
  }

  function openEditClassModal(cls: ClassItem) {
    setEditingClass(cls);
    setClassNameInput(cls.name);
    setClassOrderInput(cls.display_order);
    setShowClassModal(true);
  }

  async function handleSaveClass(e: React.FormEvent) {
    e.preventDefault();
    if (!classNameInput.trim()) return;

    setSubmittingClass(true);
    if (editingClass) {
      const res = await api.updateClass(editingClass.id, {
        name: classNameInput.trim(),
        displayOrder: Number(classOrderInput),
      });
      if (res.success) {
        setActionMessage({
          type: "success",
          text: `Class "${classNameInput}" updated successfully!`,
        });
        setShowClassModal(false);
        await fetchClasses();
      } else {
        setActionMessage({
          type: "error",
          text: res.error?.message || "Failed to update class",
        });
      }
    } else {
      const res = await api.createClass({
        name: classNameInput.trim(),
        displayOrder: Number(classOrderInput),
        isActive: true,
      });
      if (res.success) {
        setActionMessage({
          type: "success",
          text: `Class "${classNameInput}" created successfully!`,
        });
        setShowClassModal(false);
        await fetchClasses();
      } else {
        setActionMessage({
          type: "error",
          text: res.error?.message || "Failed to create class",
        });
      }
    }
    setSubmittingClass(false);
  }

  async function handleToggleClassActive(cls: ClassItem) {
    const res = await api.updateClass(cls.id, { isActive: !cls.is_active });
    if (res.success) {
      setActionMessage({
        type: "success",
        text: `Class "${cls.name}" ${cls.is_active ? "disabled" : "enabled"} for dropdown`,
      });
      await fetchClasses();
    }
  }

  async function handleDeleteClass(cls: ClassItem) {
    if (!confirm(`Are you sure you want to delete class "${cls.name}"?`)) return;
    const res = await api.deleteClass(cls.id);
    if (res.success) {
      setActionMessage({ type: "success", text: `Class "${cls.name}" deleted successfully` });
      await fetchClasses();
    } else {
      setActionMessage({
        type: "error",
        text: res.error?.message || "Failed to delete class",
      });
    }
  }

  async function handleMoveOrder(globalIndex: number, direction: "up" | "down") {
    const targetIndex = direction === "up" ? globalIndex - 1 : globalIndex + 1;
    if (targetIndex < 0 || targetIndex >= classesList.length) return;

    const updated = [...classesList];
    const temp = updated[globalIndex];
    updated[globalIndex] = updated[targetIndex];
    updated[targetIndex] = temp;

    const items = updated.map((cls, idx) => ({
      id: cls.id,
      displayOrder: idx + 1,
    }));

    setClassesList(
      updated.map((cls, idx) => ({
        ...cls,
        display_order: idx + 1,
      }))
    );

    const res = await api.reorderClasses(items);
    if (!res.success) {
      setActionMessage({ type: "error", text: "Failed to persist class reordering" });
      await fetchClasses();
    }
  }

  const classTotalPages = Math.max(1, Math.ceil(classesList.length / classLimit));
  const paginatedClasses = classesList.slice(
    (classPage - 1) * classLimit,
    classPage * classLimit
  );

  return {
    classesList,
    loadingClasses,
    classPage,
    setClassPage,
    classLimit,
    setClassLimit,
    classTotalPages,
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
  };
}
