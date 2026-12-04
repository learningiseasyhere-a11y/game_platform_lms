"use client";

import React, { useState } from "react";
import { api } from "@/lib/api";
import { SubscriptionPaywall } from "@/components/SubscriptionPaywall";
import { ReferAndEarnView } from "@/components/ReferAndEarnView";
import { StudentHeader } from "@/components/dashboard/StudentHeader";
import { StudentProfileSummaryCard } from "@/components/dashboard/StudentProfileSummaryCard";
import { ActivityPreviewCard } from "@/components/dashboard/ActivityPreviewCard";
import { CheckpointsCard } from "@/components/dashboard/CheckpointsCard";
import { ProfileEditModal } from "@/components/dashboard/ProfileEditModal";
import { GamePlayerOverlay } from "@/components/dashboard/GamePlayerOverlay";
import { useStudentDashboard } from "@/components/dashboard/useStudentDashboard";
import { CheckCircle2, X } from "lucide-react";

export default function StudentDashboardPage() {
  const [showProfileModal, setShowProfileModal] = useState(false);
  const {
    user,
    setUser,
    loading,
    journeyData,
    loadingJourney,
    loadJourney,
    isPlayingGame,
    showPaywall,
    setShowPaywall,
    showReferAndEarn,
    setShowReferAndEarn,
    referralStats,
    setReferralStats,
    toastMessage,
    setToastMessage,
    showToast,
    availableLanguages,
    activeLangCode,
    activeLangOption,
    switchingLang,
    iframeSrcUrl,
    playerIframeSrcUrl,
    currentCp,
    maxCp,
    totalCp,
    demoCp,
    hasActiveSubscription,
    isDemoCompleted,
    subscriptionRequired,
    progressPercent,
    displayClass,
    handleLanguageSwitch,
    handleStartGame,
    handleExitGame,
    handleLogout,
    handleSubscriptionActivated,
  } = useStudentDashboard();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900/10 backdrop-blur-md text-slate-700">
        <div className="flex items-center gap-3 bg-white/90 px-6 py-4 rounded-2xl shadow-xl border border-white/60">
          <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-semibold">Loading Education Game Portal...</span>
        </div>
      </div>
    );
  }

  const checkpointNames =
    (activeLangOption && "checkpointNames" in activeLangOption
      ? activeLangOption.checkpointNames
      : undefined) ||
    journeyData?.activity?.checkpointNames ||
    [];

  return (
    <div className="min-h-screen bg-[url('/dashboard-campus-bg.jpg')] bg-cover bg-center bg-fixed text-slate-900 pb-20 relative">
      <div className="fixed inset-0 bg-slate-900/15 backdrop-blur-[1.5px] pointer-events-none -z-10" />

      <StudentHeader
        fullName={user?.fullName}
        classGrade={user?.classGrade}
        onLogout={handleLogout}
      />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {toastMessage && (
          <div className="mb-6 p-4 rounded-2xl bg-emerald-500/95 backdrop-blur-md border border-emerald-400 text-white text-xs font-bold flex items-center justify-between shadow-xl animate-bounce">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-white" />
              <span>{toastMessage}</span>
            </div>
            <button
              onClick={() => setToastMessage(null)}
              className="text-emerald-100 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="rounded-[32px] sm:rounded-[38px] bg-white/85 backdrop-blur-2xl border border-white/80 shadow-[0_20px_60px_-15px_rgba(15,23,42,0.3)] p-5 sm:p-7 md:p-8 space-y-7">
          <StudentProfileSummaryCard
            user={user}
            displayClass={displayClass}
            hasActiveSubscription={hasActiveSubscription}
            isDemoCompleted={isDemoCompleted}
            referralStats={referralStats}
            availableLanguages={availableLanguages}
            activeLangCode={activeLangCode}
            switchingLang={switchingLang}
            progressPercent={progressPercent}
            maxCp={maxCp}
            totalCp={totalCp}
            onLanguageSwitch={handleLanguageSwitch}
            onOpenPaywall={() => setShowPaywall(true)}
            onOpenReferAndEarn={() => setShowReferAndEarn(true)}
            onOpenProfileModal={() => setShowProfileModal(true)}
          />

          {loadingJourney ? (
            <div className="bg-white/90 backdrop-blur-xl border border-white/80 rounded-3xl p-12 text-center text-slate-400">
              <div className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                <span className="text-xs font-semibold">Loading your learning checkpoints...</span>
              </div>
            </div>
          ) : journeyData?.hasPackage ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <ActivityPreviewCard
                activityTitle={journeyData.activity?.title || "Active Activity"}
                iframeSrcUrl={iframeSrcUrl}
                showLivePreview={!isPlayingGame && !showPaywall}
                subscriptionRequired={subscriptionRequired}
                hasActiveSubscription={hasActiveSubscription}
                isDemoCompleted={isDemoCompleted}
                currentCp={currentCp}
                availableLanguages={availableLanguages}
                activeLangCode={activeLangCode}
                switchingLang={switchingLang}
                onLanguageSwitch={handleLanguageSwitch}
                onStartGame={handleStartGame}
              />

              <CheckpointsCard
                totalCp={totalCp}
                demoCp={demoCp}
                maxCp={maxCp}
                currentCp={currentCp}
                hasActiveSubscription={hasActiveSubscription}
                isDemoCompleted={isDemoCompleted}
                subscriptionRequired={subscriptionRequired}
                checkpointNames={checkpointNames}
                activeLangCode={activeLangCode}
                onStartGame={handleStartGame}
                onOpenPaywall={() => setShowPaywall(true)}
              />
            </div>
          ) : (
            <div className="bg-white/90 backdrop-blur-xl border border-white/80 rounded-3xl p-8 text-center text-slate-500 text-xs">
              {journeyData?.message ||
                "No game package uploaded for your class yet. Please contact your school administrator."}
            </div>
          )}
        </div>
      </main>

      <ProfileEditModal
        isOpen={showProfileModal}
        user={user}
        onClose={() => setShowProfileModal(false)}
        onSaved={(updatedUser) => {
          setUser(updatedUser);
          setShowProfileModal(false);
          showToast("🎉 Profile updated successfully!", 4000);
        }}
      />

      {isPlayingGame && journeyData?.activity && (
        <GamePlayerOverlay
          activityTitle={journeyData.activity.title}
          currentCp={currentCp}
          totalCp={totalCp}
          availableLanguages={availableLanguages}
          activeLangCode={activeLangCode}
          switchingLang={switchingLang}
          hasActiveSubscription={hasActiveSubscription}
          playerIframeSrcUrl={playerIframeSrcUrl}
          toastMessage={toastMessage}
          onLanguageSwitch={handleLanguageSwitch}
          onSyncProgress={() => loadJourney(activeLangCode)}
          onExitGame={handleExitGame}
        />
      )}

      {showPaywall && user && (
        <SubscriptionPaywall
          studentName={user.fullName}
          studentEmail={user.email}
          studentPhone={user.mobileNumber}
          classGrade={displayClass}
          isDemoCompleted={isDemoCompleted}
          myReferralCode={user.referralCode}
          referredByCode={user.referredByCode}
          rewardWalletBalance={referralStats?.rewardWalletBalance ?? user.rewardWalletBalance ?? 0}
          onClose={() => setShowPaywall(false)}
          onSubscriptionActivated={handleSubscriptionActivated}
        />
      )}

      {showReferAndEarn && (
        <ReferAndEarnView
          onClose={() => {
            setShowReferAndEarn(false);
            api.getMyReferralStats().then((r) => {
              if (r.success && r.data) setReferralStats(r.data);
            });
          }}
          onGoToPaywall={() => {
            setShowReferAndEarn(false);
            setShowPaywall(true);
          }}
        />
      )}
    </div>
  );
}
