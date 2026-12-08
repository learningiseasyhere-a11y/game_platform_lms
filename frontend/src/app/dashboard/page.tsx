"use client";

import React, { useState } from "react";
import { api } from "@/lib/api";
import { SubscriptionPaywall } from "@/components/SubscriptionPaywall";
import { ReferAndEarnView } from "@/components/ReferAndEarnView";
import { StudentHeader } from "@/components/dashboard/StudentHeader";
import { StudentProfileSummaryCard } from "@/components/dashboard/StudentProfileSummaryCard";
import { ActivityPreviewCard } from "@/components/dashboard/ActivityPreviewCard";
import { ProfileEditModal } from "@/components/dashboard/ProfileEditModal";
import { GamePlayerOverlay } from "@/components/dashboard/GamePlayerOverlay";
import { useStudentDashboard } from "@/components/dashboard/useStudentDashboard";
import { PromoCarousel } from "@/components/PromoCarousel";
import { Award, CheckCircle2, Crown, Gift, Loader2, LockOpen, Play, RotateCcw, Share2, X } from "lucide-react";

export default function StudentDashboardPage() {
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);

  const {
    user,
    setUser,
    loading,
    journeyData,
    loadingJourney,
    loadJourney,
    isPlayingGame,
    showResumeModal,
    setShowResumeModal,
    resettingProgress,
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
    switchingLang,
    iframeSrcUrl,
    playerIframeSrcUrl,
    currentCp,
    totalCp,
    hasActiveSubscription,
    isDemoCompleted,
    subscriptionRequired,
    displayClass,
    handleLanguageSwitch,
    handleStartGame,
    handleResumeGame,
    handleRestartGame,
    handleExitGame,
    handleLogout,
    handleSubscriptionActivated,
  } = useStudentDashboard();

  function handleQuickShareOrOpenRefer() {
    const code = referralStats?.referralCode || user?.referralCode;
    if (code && typeof window !== "undefined") {
      const shareUrl = `${window.location.origin}/register?ref=${encodeURIComponent(code)}`;
      navigator.clipboard?.writeText(shareUrl);
      setCopiedInvite(true);
      setTimeout(() => setCopiedInvite(false), 2000);
    }
    setShowReferAndEarn(true);
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-light-background text-light-on-surface font-body">
        <div className="flex items-center gap-3 bg-light-surface px-6 py-4 rounded-2xl shadow-xl border border-light-outline-variant">
          <div className="w-5 h-5 border-2 border-light-primary border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-extrabold">Loading XYZSoftware Portal...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[url('/dashboard-campus-bg.jpg')] bg-cover bg-center bg-fixed text-light-on-background flex flex-col relative font-body">
      <div className="fixed inset-0 z-0 bg-light-background/20 pointer-events-none" aria-hidden="true" />

      <StudentHeader onLogout={handleLogout} />

      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col gap-6">
        {toastMessage && (
          <div className="p-4 rounded-2xl bg-success text-white text-xs sm:text-sm font-extrabold flex items-center justify-between shadow-lg border border-mint-green">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-white shrink-0" />
              <span>{toastMessage}</span>
            </div>
            <button
              onClick={() => setToastMessage(null)}
              className="text-mint-tint hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* 1. Student Welcome Card */}
        <StudentProfileSummaryCard
          user={user}
          displayClass={displayClass}
          hasActiveSubscription={hasActiveSubscription}
          isDemoCompleted={isDemoCompleted}
          availableLanguages={availableLanguages}
          activeLangCode={activeLangCode}
          switchingLang={switchingLang}
          onLanguageSwitch={handleLanguageSwitch}
          onOpenPaywall={() => setShowPaywall(true)}
          onOpenProfileModal={() => setShowProfileModal(true)}
        />

        {/* 2. Main Play Area: Featured Game Spotlight + Upgrade & Refer Cards */}
        {loadingJourney ? (
          <div className="bg-light-surface border border-light-outline-variant rounded-3xl p-12 text-center text-light-on-surface-variant shadow-md">
            <div className="flex items-center justify-center gap-2.5">
              <div className="w-4 h-4 border-2 border-light-primary border-t-transparent rounded-full animate-spin" />
              <span className="text-xs sm:text-sm font-extrabold">
                Loading your learning adventure...
              </span>
            </div>
          </div>
        ) : journeyData?.hasPackage ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left (8 cols): Hero Game Mission Card */}
            <ActivityPreviewCard
              displayClass={displayClass}
              activityTitle={journeyData.activity?.title || "Interactive Learning Adventure"}
              iframeSrcUrl={iframeSrcUrl}
              showLivePreview={!isPlayingGame && !showPaywall}
              subscriptionRequired={subscriptionRequired}
              hasActiveSubscription={hasActiveSubscription}
              isDemoCompleted={isDemoCompleted}
              availableLanguages={availableLanguages}
              activeLangCode={activeLangCode}
              onStartGame={handleStartGame}
            />

            {/* Right (4 cols): Unlock Full Plan + Refer & Earn */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              {/* Plan Status / Upgrade Card */}
              <section
                aria-label={`Full ${displayClass} plan`}
                className="bg-light-surface rounded-3xl border border-light-outline-variant p-5 sm:p-6 shadow-md flex flex-col gap-4"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-11 h-11 shrink-0 rounded-2xl flex items-center justify-center ${
                      hasActiveSubscription
                        ? "bg-mint-tint text-success"
                        : "bg-yellow-tint text-sunny-yellow"
                    }`}
                    aria-hidden="true"
                  >
                    {hasActiveSubscription ? (
                      <Crown className="w-6 h-6" />
                    ) : (
                      <Award className="w-6 h-6" />
                    )}
                  </div>
                  <div className="flex flex-col">
                    <h2 className="text-base sm:text-lg font-extrabold text-light-on-surface">
                      {hasActiveSubscription ? `${displayClass} Full Access` : `Full ${displayClass} Plan`}
                    </h2>
                    <span className="text-xs font-bold text-light-on-surface-variant">
                      {hasActiveSubscription
                        ? "All learning games unlocked"
                        : "Unlock every learning game"}
                    </span>
                  </div>
                </div>

                <p className="text-sm font-medium text-light-on-surface-variant leading-relaxed">
                  {hasActiveSubscription
                    ? "You have unlimited access to all interactive lessons and games for your class. Enjoy learning!"
                    : "Get full access to Math, Science, and Logic games using Razorpay, coupon codes, or referral rewards."}
                </p>

                {hasActiveSubscription ? (
                  <button
                    type="button"
                    onClick={handleStartGame}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-mint-tint text-on-success-container font-extrabold text-sm hover:bg-mint-green/30 transition-colors cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4 text-success" />
                    <span>Play Full Games</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowPaywall(true)}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-sunny-yellow hover:bg-[#F5C52C] text-light-on-tertiary-container font-extrabold text-sm shadow-sm border-b-3 border-[#D9A714] transition-all cursor-pointer"
                  >
                    <LockOpen className="w-4 h-4" />
                    <span>Upgrade {displayClass} Plan</span>
                  </button>
                )}
              </section>

              {/* Refer & Earn Rewards Card */}
              <section
                aria-label="Refer friends and earn rewards"
                className="bg-light-surface rounded-3xl border border-light-outline-variant p-5 sm:p-6 shadow-md flex flex-col gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-11 h-11 shrink-0 rounded-2xl bg-coral-tint text-coral-orange flex items-center justify-center"
                      aria-hidden="true"
                    >
                      <Gift className="w-6 h-6" />
                    </div>
                    <div className="flex flex-col">
                      <h2 className="text-base sm:text-lg font-extrabold text-light-on-surface">
                        Refer &amp; Earn
                      </h2>
                      <span className="text-xs font-bold text-light-on-surface-variant">
                        Referred: {referralStats?.totalInvited ?? 0} /{" "}
                        {referralStats?.settings.maxReferralsPerStudent ?? 5} Friends
                      </span>
                    </div>
                  </div>

                  {(referralStats?.rewardWalletBalance ?? 0) > 0 && (
                    <span className="px-2.5 py-1 rounded-lg bg-mint-tint text-on-success-container text-xs font-mono font-bold">
                      ₹{referralStats?.rewardWalletBalance}
                    </span>
                  )}
                </div>

                <p className="text-sm font-medium text-light-on-surface-variant leading-relaxed">
                  Share your invite link with classmates on WhatsApp to earn wallet rewards.
                </p>

                <button
                  type="button"
                  onClick={handleQuickShareOrOpenRefer}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-purple-tint text-light-primary font-extrabold text-sm hover:bg-light-primary hover:text-white transition-colors cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                  <span>{copiedInvite ? "Invite Link Copied!" : "Share Invite Link"}</span>
                </button>
              </section>
            </div>
          </div>
        ) : (
          <div className="bg-light-surface border border-light-outline-variant rounded-3xl p-8 text-center text-light-on-surface-variant text-xs sm:text-sm font-bold shadow-md">
            {journeyData?.message ||
              "No game package uploaded for your class yet. Please contact your school administrator."}
          </div>
        )}

        {/* Bottom Student Dashboard Carousel */}
        <PromoCarousel placement="dashboard" />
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

      {/* Resume or Start Again Prompt */}
      {showResumeModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-light-on-surface/55 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="resume-modal-title"
        >
          <div className="bg-light-surface border border-light-outline-variant rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl relative">
            <button
              type="button"
              disabled={resettingProgress}
              onClick={() => setShowResumeModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-variant transition-colors cursor-pointer disabled:opacity-40"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center mb-6">
              <div className="w-14 h-14 rounded-2xl bg-purple-tint border border-light-primary/20 text-light-primary flex items-center justify-center mx-auto mb-4 shadow-xs">
                <Play className="w-7 h-7 fill-current" />
              </div>
              <h2
                id="resume-modal-title"
                className="text-xl font-extrabold text-light-on-surface tracking-tight"
              >
                Continue Your Adventure?
              </h2>
              <p className="text-xs sm:text-sm font-semibold text-light-on-surface-variant mt-2 leading-relaxed">
                We found your saved progress. Would you like to resume from where you left off or start again from the beginning?
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <button
                type="button"
                disabled={resettingProgress}
                onClick={handleResumeGame}
                className="w-full py-3.5 px-5 rounded-2xl bg-light-primary hover:bg-purple-hover text-white font-extrabold text-sm border-b-4 border-light-on-primary-container active:translate-y-0.5 active:border-b-2 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Resume Where I Left Off</span>
              </button>

              <button
                type="button"
                disabled={resettingProgress}
                onClick={handleRestartGame}
                className="w-full py-3 px-5 rounded-2xl bg-light-surface hover:bg-light-surface-variant text-light-on-surface font-extrabold text-sm border border-light-outline-variant border-b-3 border-b-light-outline transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {resettingProgress ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-light-primary" />
                    <span>Starting Fresh...</span>
                  </>
                ) : (
                  <>
                    <RotateCcw className="w-4 h-4 text-light-primary" />
                    <span>Start Again from Beginning</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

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
