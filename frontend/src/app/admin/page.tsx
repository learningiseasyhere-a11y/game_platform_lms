"use client";

import React from "react";
import { X } from "lucide-react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { AdminStudentsTab } from "@/components/admin/AdminStudentsTab";
import { AdminStudentModals } from "@/components/admin/AdminStudentModals";
import { AdminClassesTab } from "@/components/admin/AdminClassesTab";
import { AdminLanguagesTab } from "@/components/admin/AdminLanguagesTab";
import { AdminActivitiesTab } from "@/components/admin/AdminActivitiesTab";
import { AdminPlansTab } from "@/components/admin/AdminPlansTab";
import { AdminPaymentsTab } from "@/components/admin/AdminPaymentsTab";
import { AdminReferralsTab } from "@/components/admin/AdminReferralsTab";
import { AdminReferralProgramTab } from "@/components/admin/AdminReferralProgramTab";
import { AdminSalesTab } from "@/components/admin/AdminSalesTab";
import { AdminHelpdeskTab } from "@/components/admin/AdminHelpdeskTab";
import { AdminCarouselTab } from "@/components/admin/AdminCarouselTab";
import { AdminFileManagerTab } from "@/components/admin/AdminFileManagerTab";
import { AdminSettingsTab } from "@/components/admin/AdminSettingsTab";
import { useAdminConsole } from "@/components/admin/hooks/useAdminConsole";

export default function AdminDashboardPage() {
  const {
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
  } = useAdminConsole();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-medium">Loading XYZSoftware Admin Console...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row text-slate-900">
      <AdminSidebar
        adminUser={adminUser}
        activeTab={activeTab}
        isMobileSidebarOpen={isMobileSidebarOpen}
        onCloseMobileSidebar={() => setIsMobileSidebarOpen(false)}
        onSelectTab={handleSelectTab}
        counts={{
          students: studentsHook.studentTotal,
          classes: classesHook.classesList.length,
          languages: languagesHook.languagesList.length,
          activities: activitiesHook.activitiesList.length,
          plans: plansList.length,
          paidOrders: paymentsSummary.paidOrdersCount,
          promoCodes: promoCodesList.length,
          referralLedger: referralLedger.length,
          helpdeskOpen: helpdeskSummary.totalOpen,
          helpdeskLateCritical: helpdeskSummary.lateCriticalCount,
          carouselSlides: carouselSlides.length,
        }}
      />

      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        <AdminTopbar
          activeTab={activeTab}
          adminUser={adminUser}
          isBarLoading={isBarLoading}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          onLogout={handleLogout}
        />

        <main className="flex-1 p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {actionMessage && (
            <div
              className={`mb-6 p-4 rounded-2xl text-xs flex items-center justify-between shadow-xs ${
                actionMessage.type === "success"
                  ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
                  : "bg-rose-50 border border-rose-200 text-rose-800"
              }`}
            >
              <span>{actionMessage.text}</span>
              <button
                onClick={() => setActionMessage(null)}
                className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {activeTab === "students" && (
            <AdminStudentsTab
              studentsHook={studentsHook}
              classesList={classesHook.classesList}
            />
          )}

          {activeTab === "classes" && <AdminClassesTab classesHook={classesHook} />}

          {activeTab === "languages" && <AdminLanguagesTab languagesHook={languagesHook} />}

          {activeTab === "activities" && (
            <AdminActivitiesTab
              activitiesHook={activitiesHook}
              classesList={classesHook.classesList}
              languagesList={languagesHook.languagesList}
              setActionMessage={setActionMessage}
            />
          )}

          {activeTab === "plans" && (
            <AdminPlansTab
              plansList={plansList}
              classesList={classesHook.classesList}
              loading={loadingPlans}
              onRefresh={fetchPlans}
              onActionMessage={setActionMessage}
            />
          )}

          {activeTab === "payments" && (
            <AdminPaymentsTab
              orders={paymentsOrders}
              summary={paymentsSummary}
              pagination={paymentsPagination}
              classesList={classesHook.classesList}
              loading={loadingPayments}
              onFilterChange={fetchPayments}
            />
          )}

          {activeTab === "referrals" && (
            <AdminReferralsTab
              codesList={promoCodesList}
              loading={loadingPromoCodes}
              onRefresh={fetchPromoCodes}
              onActionMessage={setActionMessage}
            />
          )}

          {activeTab === "referralProgram" && (
            <AdminReferralProgramTab
              settings={referralSettings}
              ledger={referralLedger}
              loading={loadingRefProgram}
              onRefresh={fetchReferralProgram}
              onActionMessage={setActionMessage}
            />
          )}

          {activeTab === "sales" && (
            <AdminSalesTab
              key={salesRefreshKey}
              onActionMessage={setActionMessage}
              onLoadingChange={setSalesLoading}
            />
          )}

          {activeTab === "helpdesk" && (
            <AdminHelpdeskTab
              tickets={helpdeskTickets}
              summary={helpdeskSummary}
              loading={loadingHelpdesk}
              onRefresh={fetchHelpdesk}
              onActionMessage={setActionMessage}
            />
          )}

          {activeTab === "carousel" && (
            <AdminCarouselTab
              slides={carouselSlides}
              loading={loadingCarousel}
              onRefresh={fetchCarouselSlides}
              onActionMessage={setActionMessage}
            />
          )}

          {activeTab === "fileManager" && (
            <AdminFileManagerTab onActionMessage={setActionMessage} />
          )}

          {activeTab === "settings" && (
            <AdminSettingsTab
              requireEmailVerification={requireEmailVerification}
              showCarousel={showCarousel}
              updatedAt={settingsUpdatedAt}
              loading={loadingSettings}
              saving={savingSettings}
              onRefresh={fetchSettings}
              onToggleEmailVerification={handleToggleEmailVerification}
              onToggleShowCarousel={handleToggleShowCarousel}
            />
          )}
        </main>
      </div>

      <AdminStudentModals
        studentsHook={studentsHook}
        classesList={classesHook.classesList}
      />
    </div>
  );
}
