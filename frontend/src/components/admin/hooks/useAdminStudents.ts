"use client";

import { useEffect, useState } from "react";
import {
  api,
  StudentFullDetails,
  StudentListItem,
  StudentsSummary,
} from "@/lib/api";
import { AdminActionMessage } from "../types";

export function useAdminStudents(
  setActionMessage: (msg: AdminActionMessage | null) => void
) {
  const [students, setStudents] = useState<StudentListItem[]>([]);
  const [studentSummary, setStudentSummary] = useState<StudentsSummary>({
    totalStudents: 0,
    premiumCount: 0,
    expiredCount: 0,
    freeCount: 0,
  });
  const [search, setSearch] = useState("");
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [studentPage, setStudentPage] = useState(1);
  const [studentLimit, setStudentLimit] = useState(10);
  const [studentTotal, setStudentTotal] = useState(0);
  const [studentTotalPages, setStudentTotalPages] = useState(1);

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "inactive">("all");
  const [filterPlanTier, setFilterPlanTier] = useState<"all" | "premium" | "free" | "expired">("all");
  const [filterClass, setFilterClass] = useState<string>("all");
  const [filterStartDate, setFilterStartDate] = useState<string>("");
  const [filterEndDate, setFilterEndDate] = useState<string>("");
  const [showFilterBar, setShowFilterBar] = useState<boolean>(true);

  const [resetModalStudent, setResetModalStudent] = useState<StudentListItem | null>(null);
  const [passwordModalStudent, setPasswordModalStudent] = useState<StudentListItem | null>(null);
  const [deleteModalStudent, setDeleteModalStudent] = useState<StudentListItem | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [showSetPassword, setShowSetPassword] = useState(false);
  const [resetReason, setResetReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [visiblePasswords, setVisiblePasswords] = useState<Record<number, boolean>>({});
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const [editingStudent, setEditingStudent] = useState<StudentListItem | null>(null);
  const [editForm, setEditForm] = useState({
    fullName: "",
    email: "",
    mobileNumber: "",
    classGrade: "",
    schoolName: "",
    city: "",
    state: "",
    password: "",
    isActive: true,
  });
  const [editShowPassword, setEditShowPassword] = useState(false);

  const [actionDropdownId, setActionDropdownId] = useState<number | null>(null);

  const [viewStudent, setViewStudent] = useState<StudentListItem | null>(null);
  const [viewDetailsData, setViewDetailsData] = useState<StudentFullDetails | null>(null);
  const [loadingViewDetails, setLoadingViewDetails] = useState(false);
  const [viewShowPassword, setViewShowPassword] = useState(false);

  useEffect(() => {
    function handleClickOutside() {
      setActionDropdownId(null);
    }
    window.addEventListener("click", handleClickOutside);
    return () => window.removeEventListener("click", handleClickOutside);
  }, []);

  async function fetchStudents(
    searchQuery = search,
    page = studentPage,
    limit = studentLimit,
    status = filterStatus,
    classGrade = filterClass,
    startDate = filterStartDate,
    endDate = filterEndDate,
    planTier = filterPlanTier
  ) {
    setStudentsLoading(true);
    const res = await api.getStudents({
      search: searchQuery,
      page,
      limit,
      status,
      planTier,
      classGrade,
      startDate,
      endDate,
    });
    if (res.success && res.data?.students) {
      setStudents(res.data.students);
      if (res.data.summary) {
        setStudentSummary(res.data.summary);
      }
      if (res.data.pagination) {
        setStudentTotal(res.data.pagination.total);
        setStudentTotalPages(res.data.pagination.totalPages);
        setStudentPage(res.data.pagination.page);
        setStudentLimit(res.data.pagination.limit);
      } else {
        setStudentTotal(res.data.students.length);
        setStudentTotalPages(Math.max(1, Math.ceil(res.data.students.length / limit)));
      }
    }
    setStudentsLoading(false);
  }

  async function handleRefresh() {
    setIsRefreshing(true);
    await fetchStudents(
      search,
      studentPage,
      studentLimit,
      filterStatus,
      filterClass,
      filterStartDate,
      filterEndDate,
      filterPlanTier
    );
    setTimeout(() => setIsRefreshing(false), 400);
  }

  function handleStatusChange(newStatus: "all" | "active" | "inactive") {
    setFilterStatus(newStatus);
    setStudentPage(1);
    fetchStudents(search, 1, studentLimit, newStatus, filterClass, filterStartDate, filterEndDate, filterPlanTier);
  }

  function handlePlanTierChange(newTier: "all" | "premium" | "free" | "expired") {
    setFilterPlanTier(newTier);
    setStudentPage(1);
    fetchStudents(search, 1, studentLimit, filterStatus, filterClass, filterStartDate, filterEndDate, newTier);
  }

  function handleClassFilterChange(newClass: string) {
    setFilterClass(newClass);
    setStudentPage(1);
    fetchStudents(search, 1, studentLimit, filterStatus, newClass, filterStartDate, filterEndDate, filterPlanTier);
  }

  function handleStartDateChange(date: string) {
    setFilterStartDate(date);
    setStudentPage(1);
    fetchStudents(search, 1, studentLimit, filterStatus, filterClass, date, filterEndDate, filterPlanTier);
  }

  function handleEndDateChange(date: string) {
    setFilterEndDate(date);
    setStudentPage(1);
    fetchStudents(search, 1, studentLimit, filterStatus, filterClass, filterStartDate, date, filterPlanTier);
  }

  function handleClearFilters() {
    setSearch("");
    setFilterStatus("all");
    setFilterPlanTier("all");
    setFilterClass("all");
    setFilterStartDate("");
    setFilterEndDate("");
    setStudentPage(1);
    fetchStudents("", 1, studentLimit, "all", "all", "", "", "all");
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStudentPage(1);
    fetchStudents(search, 1, studentLimit, filterStatus, filterClass, filterStartDate, filterEndDate);
  }

  function handleStudentPageChange(newPage: number) {
    if (newPage < 1 || newPage > studentTotalPages) return;
    setStudentPage(newPage);
    fetchStudents(search, newPage, studentLimit, filterStatus, filterClass, filterStartDate, filterEndDate);
  }

  function handleStudentLimitChange(newLimit: number) {
    setStudentLimit(newLimit);
    setStudentPage(1);
    fetchStudents(search, 1, newLimit, filterStatus, filterClass, filterStartDate, filterEndDate);
  }

  async function handleToggleStatus(student: StudentListItem) {
    const res = await api.toggleStudentStatus(student.id);
    if (res.success) {
      setActionMessage({
        type: "success",
        text: `Student ${student.fullName} ${student.isActive ? "deactivated" : "activated"} successfully`,
      });
      await fetchStudents(search, studentPage, studentLimit, filterStatus, filterClass, filterStartDate, filterEndDate);
    } else {
      setActionMessage({
        type: "error",
        text: res.error?.message || "Failed to update status",
      });
    }
  }

  async function confirmDeviceReset() {
    if (!resetModalStudent) return;
    setSubmitting(true);
    const res = await api.resetStudentDevice(resetModalStudent.id, resetReason || "Admin manual reset");
    setSubmitting(false);
    if (res.success) {
      setActionMessage({
        type: "success",
        text: `Device lock for ${resetModalStudent.fullName} successfully cleared! The student can now bind a new laptop on their next login.`,
      });
      setResetModalStudent(null);
      setResetReason("");
      await fetchStudents(search, studentPage, studentLimit, filterStatus, filterClass, filterStartDate, filterEndDate);
    } else {
      setActionMessage({
        type: "error",
        text: res.error?.message || "Device reset failed",
      });
    }
  }

  async function confirmSoftDeleteStudent() {
    if (!deleteModalStudent) return;
    setSubmitting(true);
    const res = await api.softDeleteStudent(deleteModalStudent.id);
    setSubmitting(false);
    if (res.success) {
      setActionMessage({
        type: "success",
        text:
          res.message ||
          `Student ${deleteModalStudent.fullName} soft-deleted without data conflicts.`,
      });
      setDeleteModalStudent(null);
      await fetchStudents(
        search,
        studentPage,
        studentLimit,
        filterStatus,
        filterClass,
        filterStartDate,
        filterEndDate
      );
    } else {
      setActionMessage({
        type: "error",
        text: res.error?.message || "Failed to delete student account",
      });
    }
  }

  async function confirmSetPassword() {
    if (!passwordModalStudent) return;
    if (newPassword.length < 8) {
      alert("Password must be at least 8 characters");
      return;
    }
    setSubmitting(true);
    const res = await api.adminSetPassword(passwordModalStudent.id, newPassword);
    setSubmitting(false);
    if (res.success) {
      setActionMessage({
        type: "success",
        text: `Password for ${passwordModalStudent.fullName} updated to "${newPassword}". All active sessions terminated.`,
      });
      setPasswordModalStudent(null);
      setNewPassword("");
      await fetchStudents(search, studentPage, studentLimit, filterStatus, filterClass, filterStartDate, filterEndDate);
    } else {
      setActionMessage({
        type: "error",
        text: res.error?.message || "Password update failed",
      });
    }
  }

  function generateRandomPassword() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%";
    let pass = "";
    for (let i = 0; i < 10; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setNewPassword(pass);
  }

  function togglePasswordVisibility(studentId: number) {
    setVisiblePasswords((prev) => ({ ...prev, [studentId]: !prev[studentId] }));
  }

  function copyPassword(studentId: number, pass?: string | null) {
    if (!pass) return;
    navigator.clipboard.writeText(pass);
    setCopiedId(studentId);
    setTimeout(() => setCopiedId(null), 2000);
  }

  function openEditStudent(student: StudentListItem) {
    setEditingStudent(student);
    setEditForm({
      fullName: student.fullName || "",
      email: student.email || "",
      mobileNumber: student.mobileNumber || "",
      classGrade: student.classGrade || "",
      schoolName: student.schoolName || "",
      city: student.city || "",
      state: student.state || "",
      password: student.rawPassword || "",
      isActive: student.isActive,
    });
    setEditShowPassword(false);
  }

  async function handleSaveEditStudent(e: React.FormEvent) {
    e.preventDefault();
    if (!editingStudent) return;
    setSubmitting(true);
    const res = await api.updateStudent(editingStudent.id, {
      fullName: editForm.fullName,
      email: editForm.email,
      mobileNumber: editForm.mobileNumber,
      classGrade: editForm.classGrade,
      schoolName: editForm.schoolName,
      city: editForm.city,
      state: editForm.state,
      password: editForm.password ? editForm.password : undefined,
      isActive: editForm.isActive,
    });
    setSubmitting(false);
    if (res.success) {
      setActionMessage({
        type: "success",
        text: `Student ${editForm.fullName} updated successfully! Class: ${editForm.classGrade}.`,
      });
      setEditingStudent(null);
      await fetchStudents(search, studentPage, studentLimit, filterStatus, filterClass, filterStartDate, filterEndDate);
    } else {
      setActionMessage({
        type: "error",
        text: res.error?.message || "Failed to update student details",
      });
    }
  }

  async function openViewDetails(student: StudentListItem) {
    setViewStudent(student);
    setViewDetailsData(null);
    setViewShowPassword(false);
    setLoadingViewDetails(true);
    const res = await api.getStudentDetails(student.id);
    setLoadingViewDetails(false);
    if (res.success && res.data) {
      setViewDetailsData(res.data);
    }
  }

  return {
    students,
    studentSummary,
    search,
    setSearch,
    studentsLoading,
    studentPage,
    studentLimit,
    studentTotal,
    studentTotalPages,
    isRefreshing,
    filterStatus,
    filterPlanTier,
    filterClass,
    filterStartDate,
    filterEndDate,
    showFilterBar,
    setShowFilterBar,
    resetModalStudent,
    setResetModalStudent,
    passwordModalStudent,
    setPasswordModalStudent,
    deleteModalStudent,
    setDeleteModalStudent,
    confirmSoftDeleteStudent,
    newPassword,
    setNewPassword,
    showSetPassword,
    setShowSetPassword,
    resetReason,
    setResetReason,
    submitting,
    visiblePasswords,
    copiedId,
    editingStudent,
    setEditingStudent,
    editForm,
    setEditForm,
    editShowPassword,
    setEditShowPassword,
    actionDropdownId,
    setActionDropdownId,
    viewStudent,
    setViewStudent,
    viewDetailsData,
    loadingViewDetails,
    viewShowPassword,
    setViewShowPassword,
    fetchStudents,
    handleRefresh,
    handleStatusChange,
    handlePlanTierChange,
    handleClassFilterChange,
    handleStartDateChange,
    handleEndDateChange,
    handleClearFilters,
    handleSearchSubmit,
    handleStudentPageChange,
    handleStudentLimitChange,
    handleToggleStatus,
    confirmDeviceReset,
    confirmSetPassword,
    generateRandomPassword,
    togglePasswordVisibility,
    copyPassword,
    openEditStudent,
    handleSaveEditStudent,
    openViewDetails,
  };
}
