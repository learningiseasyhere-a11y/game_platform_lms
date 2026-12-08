"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AdminPaymentOrderItem,
  AdminPaymentsSummary,
  AdminPlanItem,
  AdminPromoCodeItem,
  AdminReferralLedgerItem,
  api,
  ApiUser,
  CarouselSlideItem,
  HelpdeskSummary,
  PaginationMeta,
  ReferralSettingsModel,
  SupportTicketItem,
} from "@/lib/api";
import {
  AdminActionMessage,
  AdminHelpdeskFilters,
  AdminPaymentFilters,
  AdminTab,
} from "../types";
import { useAdminStudents } from "./useAdminStudents";
import { useAdminClasses } from "./useAdminClasses";
import { useAdminLanguages } from "./useAdminLanguages";
import { useAdminActivities } from "./useAdminActivities";

export function useAdminConsole() {
  const router = useRouter();
  const [adminUser, setAdminUser] = useState<ApiUser | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>("students");
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState<AdminActionMessage | null>(null);

  const studentsHook = useAdminStudents(setActionMessage);
  const classesHook = useAdminClasses(setActionMessage);
  const languagesHook = useAdminLanguages(setActionMessage);
  const activitiesHook = useAdminActivities(setActionMessage, classesHook.classesList);

  // Plans & Promo Referrals
  const [plansList, setPlansList] = useState<AdminPlanItem[]>([]);
  const [loadingPlans, setLoadingPlans] = useState(false);
  const [promoCodesList, setPromoCodesList] = useState<AdminPromoCodeItem[]>([]);
  const [loadingPromoCodes, setLoadingPromoCodes] = useState(false);
  const [referralSettings, setReferralSettings] = useState<ReferralSettingsModel | null>(null);
  const [referralLedger, setReferralLedger] = useState<AdminReferralLedgerItem[]>([]);
  const [loadingRefProgram, setLoadingRefProgram] = useState(false);

  // Helpdesk Queue
  const [helpdeskTickets, setHelpdeskTickets] = useState<SupportTicketItem[]>([]);
  const [helpdeskSummary, setHelpdeskSummary] = useState<HelpdeskSummary>({
    totalAll: 0,
    totalOpen: 0,
    lateCriticalCount: 0,
    agingHighCount: 0,
    resolvedCount: 0,
  });
  const [loadingHelpdesk, setLoadingHelpdesk] = useState(false);

  // Payments & Revenue Ledger
  const [paymentsOrders, setPaymentsOrders] = useState<AdminPaymentOrderItem[]>([]);
  const [paymentsSummary, setPaymentsSummary] = useState<AdminPaymentsSummary>({
    totalRevenueInr: 0,
    totalBaseAmountInr: 0,
    totalDiscountGivenInr: 0,
    paidOrdersCount: 0,
    todayRevenueInr: 0,
    thisMonthRevenueInr: 0,
    activePremiumStudentsCount: 0,
    freeStudentsCount: 0,
  });
  const [paymentsPagination, setPaymentsPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: 25,
    totalPages: 1,
  });
  const [loadingPayments, setLoadingPayments] = useState(false);

  // Sales Tab Refresh & Loading
  const [salesRefreshKey, setSalesRefreshKey] = useState(0);
  const [salesLoading, setSalesLoading] = useState(false);

  // Platform Settings State
  const [requireEmailVerification, setRequireEmailVerification] = useState(false);
  const [showCarousel, setShowCarousel] = useState(true);
  const [settingsUpdatedAt, setSettingsUpdatedAt] = useState<string | null>(null);
  const [loadingSettings, setLoadingSettings] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  // Carousel Slides State
  const [carouselSlides, setCarouselSlides] = useState<CarouselSlideItem[]>([]);
  const [loadingCarousel, setLoadingCarousel] = useState(false);

  const lastPaymentFiltersRef = useRef<AdminPaymentFilters>({ status: "PAID", page: 1 });
  const lastHelpdeskFiltersRef = useRef<AdminHelpdeskFilters>({});
  const hasInitializedAdminRef = useRef(false);
  const refreshTabRef = useRef<(tab: AdminTab) => void>(() => {});

  async function fetchPayments(filters?: AdminPaymentFilters) {
    if (filters) {
      lastPaymentFiltersRef.current = filters;
    }
    const activeFilters = filters ?? lastPaymentFiltersRef.current;
    setLoadingPayments(true);
    const res = await api.getAdminPaymentOrders({
      status: activeFilters?.status || "PAID",
      ...activeFilters,
      limit: 25,
    });
    if (res.success && res.data) {
      setPaymentsOrders(res.data.orders);
      setPaymentsSummary(res.data.summary);
      setPaymentsPagination(res.data.pagination);
    }
    setLoadingPayments(false);
  }

  async function fetchHelpdesk(filters?: AdminHelpdeskFilters) {
    if (filters) {
      lastHelpdeskFiltersRef.current = filters;
    }
    const activeFilters = filters ?? lastHelpdeskFiltersRef.current;
    setLoadingHelpdesk(true);
    const res = await api.getAdminHelpdeskTickets(activeFilters);
    if (res.success && res.data) {
      setHelpdeskTickets(res.data.tickets);
      setHelpdeskSummary(res.data.summary);
    }
    setLoadingHelpdesk(false);
  }

  async function fetchPlans() {
    setLoadingPlans(true);
    const res = await api.getAdminPlans();
    if (res.success && res.data?.plans) {
      setPlansList(res.data.plans);
    }
    setLoadingPlans(false);
  }

  async function fetchPromoCodes() {
    setLoadingPromoCodes(true);
    const res = await api.getAdminPromoCodes();
    if (res.success && res.data?.codes) {
      setPromoCodesList(res.data.codes);
    }
    setLoadingPromoCodes(false);
  }

  async function fetchReferralProgram() {
    setLoadingRefProgram(true);
    const res = await api.getAdminReferralSettings();
    if (res.success && res.data) {
      setReferralSettings(res.data.settings);
      setReferralLedger(res.data.ledger);
    }
    setLoadingRefProgram(false);
  }

  async function fetchSettings() {
    setLoadingSettings(true);
    const res = await api.getAdminPlatformSettings();
    if (res.success && res.data?.settings) {
      setRequireEmailVerification(Boolean(res.data.settings.requireEmailVerification));
      setShowCarousel(Boolean(res.data.settings.showCarousel));
      setSettingsUpdatedAt(res.data.settings.updatedAt);
    }
    setLoadingSettings(false);
  }

  async function fetchCarouselSlides() {
    setLoadingCarousel(true);
    const res = await api.getAdminCarouselSlides();
    if (res.success && res.data?.slides) {
      setCarouselSlides(res.data.slides);
    }
    setLoadingCarousel(false);
  }

  async function handleToggleEmailVerification(nextValue: boolean) {
    setSavingSettings(true);
    const res = await api.updateAdminPlatformSettings({
      requireEmailVerification: nextValue,
    });
    setSavingSettings(false);

    if (res.success && res.data?.settings) {
      setRequireEmailVerification(Boolean(res.data.settings.requireEmailVerification));
      setShowCarousel(Boolean(res.data.settings.showCarousel));
      setSettingsUpdatedAt(res.data.settings.updatedAt);
      setActionMessage({
        type: "success",
        text: `Registration email verification is now ${
          res.data.settings.requireEmailVerification ? "ON (OTP Required)" : "OFF (Direct Registration)"
        }.`,
      });
    } else {
      setActionMessage({
        type: "error",
        text: res.error?.message || "Failed to update registration email verification setting",
      });
    }
  }

  async function handleToggleShowCarousel(nextValue: boolean) {
    setSavingSettings(true);
    const res = await api.updateAdminPlatformSettings({
      showCarousel: nextValue,
    });
    setSavingSettings(false);

    if (res.success && res.data?.settings) {
      setShowCarousel(Boolean(res.data.settings.showCarousel));
      setRequireEmailVerification(Boolean(res.data.settings.requireEmailVerification));
      setSettingsUpdatedAt(res.data.settings.updatedAt);
      setActionMessage({
        type: "success",
        text: `Carousel visibility is now ${
          res.data.settings.showCarousel ? "ON (Visible)" : "OFF (Hidden)"
        }.`,
      });
    } else {
      setActionMessage({
        type: "error",
        text: res.error?.message || "Failed to update carousel visibility setting",
      });
    }
  }

  useEffect(() => {
    async function init() {
      const meRes = await api.getMe();
      if (!meRes.success || !meRes.data?.user || meRes.data.user.role !== "ADMIN") {
        router.push("/login");
        return;
      }
      setAdminUser(meRes.data.user);
      await Promise.all([
        studentsHook.fetchStudents("", 1, 10),
        classesHook.fetchClasses(),
        languagesHook.fetchLanguages(),
        activitiesHook.fetchActivities(),
        fetchPlans(),
        fetchPromoCodes(),
        fetchReferralProgram(),
        fetchHelpdesk(),
        fetchPayments({ status: "PAID", page: 1 }),
        fetchSettings(),
        fetchCarouselSlides(),
      ]);
      setLoading(false);
      hasInitializedAdminRef.current = true;
    }
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  refreshTabRef.current = (tab: AdminTab) => {
    switch (tab) {
      case "students":
        studentsHook.fetchStudents(
          studentsHook.search,
          studentsHook.studentPage,
          studentsHook.studentLimit,
          studentsHook.filterStatus,
          studentsHook.filterClass,
          studentsHook.filterStartDate,
          studentsHook.filterEndDate,
          studentsHook.filterPlanTier
        );
        classesHook.fetchClasses();
        break;
      case "classes":
        classesHook.fetchClasses();
        break;
      case "languages":
        languagesHook.fetchLanguages();
        break;
      case "activities":
        activitiesHook.fetchActivities();
        classesHook.fetchClasses();
        languagesHook.fetchLanguages();
        break;
      case "plans":
        fetchPlans();
        classesHook.fetchClasses();
        break;
      case "payments":
        fetchPayments(lastPaymentFiltersRef.current);
        break;
      case "referrals":
        fetchPromoCodes();
        break;
      case "referralProgram":
        fetchReferralProgram();
        break;
      case "helpdesk":
        fetchHelpdesk(lastHelpdeskFiltersRef.current);
        break;
      case "sales":
        setSalesRefreshKey((k) => k + 1);
        break;
      case "carousel":
        fetchCarouselSlides();
        break;
      case "settings":
        fetchSettings();
        break;
    }
  };

  function handleSelectTab(tab: AdminTab) {
    setActiveTab(tab);
    setIsMobileSidebarOpen(false);
    if (hasInitializedAdminRef.current) {
      refreshTabRef.current(tab);
    }
  }

  async function handleLogout() {
    await api.logout();
    window.location.href = "/login";
  }

  const isBarLoading =
    studentsHook.studentsLoading ||
    studentsHook.isRefreshing ||
    classesHook.loadingClasses ||
    classesHook.submittingClass ||
    languagesHook.loadingLanguages ||
    languagesHook.submittingLanguage ||
    activitiesHook.loadingActivities ||
    activitiesHook.submittingActivity ||
    activitiesHook.uploading ||
    studentsHook.submitting ||
    loadingPlans ||
    loadingPromoCodes ||
    loadingRefProgram ||
    loadingHelpdesk ||
    loadingPayments ||
    loadingSettings ||
    savingSettings ||
    loadingCarousel ||
    salesLoading;

  return {
    adminUser,
    activeTab,
    isMobileSidebarOpen,
    setIsMobileSidebarOpen,
    loading,
    isBarLoading,
    actionMessage,
    setActionMessage,
    handleSelectTab,
    handleLogout,

    studentsHook,
    classesHook,
    languagesHook,
    activitiesHook,

    plansList,
    loadingPlans,
    fetchPlans,

    promoCodesList,
    loadingPromoCodes,
    fetchPromoCodes,

    referralSettings,
    referralLedger,
    loadingRefProgram,
    fetchReferralProgram,

    helpdeskTickets,
    helpdeskSummary,
    loadingHelpdesk,
    fetchHelpdesk,

    paymentsOrders,
    paymentsSummary,
    paymentsPagination,
    loadingPayments,
    fetchPayments,

    salesRefreshKey,
    salesLoading,
    setSalesLoading,

    requireEmailVerification,
    showCarousel,
    settingsUpdatedAt,
    loadingSettings,
    savingSettings,
    fetchSettings,
    handleToggleEmailVerification,
    handleToggleShowCarousel,

    carouselSlides,
    loadingCarousel,
    fetchCarouselSlides,
  };
}
