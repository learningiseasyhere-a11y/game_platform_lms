"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  api,
  ApiUser,
  BACKEND_BASE_URL,
  LanguageItem,
  ReferralStatsResponse,
  StudentJourneyResponse,
} from "@/lib/api";
import { buildActivityIframeUrl, getSafeOrigin } from "./types";

export function useStudentDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<ApiUser | null>(null);
  const [loading, setLoading] = useState(true);

  const [journeyData, setJourneyData] = useState<StudentJourneyResponse | null>(null);
  const [loadingJourney, setLoadingJourney] = useState(true);
  const [isPlayingGame, setIsPlayingGame] = useState(false);
  const [showResumeModal, setShowResumeModal] = useState(false);
  const [resettingProgress, setResettingProgress] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [showReferAndEarn, setShowReferAndEarn] = useState(false);
  const [referralStats, setReferralStats] = useState<ReferralStatsResponse | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [selectedLangCode, setSelectedLangCode] = useState<string>("");
  const [platformLanguages, setPlatformLanguages] = useState<LanguageItem[]>([]);
  const [switchingLang, setSwitchingLang] = useState(false);
  const activeOriginRef = useRef<string | null>(null);

  const showToast = useCallback((msg: string, durationMs = 4000) => {
    setToastMessage(msg);
    if (durationMs > 0) {
      setTimeout(() => setToastMessage(null), durationMs);
    }
  }, []);

  const loadJourney = useCallback(async (langOverride?: string, silent = false) => {
    if (!silent) setLoadingJourney(true);
    try {
      const res = await api.getMyJourney(langOverride);
      if (res.success && res.data) {
        setJourneyData(res.data);
        const activeCode =
          res.data.activity?.selectedLanguage?.languageCode ||
          res.data.progress?.preferredLanguage ||
          "";
        if (activeCode) setSelectedLangCode(activeCode);
      }
    } catch (err) {
      console.error("Failed to load journey:", err);
    } finally {
      if (!silent) setLoadingJourney(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    async function loadUser() {
      const res = await api.getMe();
      if (!res.success || !res.data?.user) {
        router.push("/login");
        return;
      }
      if (res.data.user.role === "ADMIN") {
        router.push("/admin");
        return;
      }
      if (res.data.user.role === "SALES") {
        router.push("/sales");
        return;
      }
      setUser(res.data.user);
      if (res.data.user.preferredLanguage) {
        setSelectedLangCode(res.data.user.preferredLanguage);
      }
      await loadJourney(res.data.user.preferredLanguage);

      const [refRes, langRes] = await Promise.all([
        api.getMyReferralStats(),
        api.getActiveLanguages(),
      ]);
      if (refRes.success && refRes.data) setReferralStats(refRes.data);
      if (langRes.success && langRes.data?.languages) {
        setPlatformLanguages(langRes.data.languages);
      }
      setLoading(false);
    }
    loadUser();
  }, [router, loadJourney]);

  // Listen for postMessage events from the embedded SCORM/HTML5 game iframe
  useEffect(() => {
    let advancing = false;

    async function handleGameMessage(event: MessageEvent) {
      const allowedOrigins = [window.location.origin, BACKEND_BASE_URL];
      if (activeOriginRef.current) allowedOrigins.push(activeOriginRef.current);
      if (!allowedOrigins.includes(event.origin)) return;

      const msgType = event.data?.type;
      if (
        isPlayingGame &&
        !advancing &&
        msgType === "EDUCATION_GAME_CHECKPOINT_COMPLETED" &&
        event.data.completedCheckpoint
      ) {
        advancing = true;
        const { completedCheckpoint, nextCheckpoint, stateData } = event.data;
        try {
          const res = await api.advanceCheckpoint(completedCheckpoint, nextCheckpoint, stateData);
          if (res.success && res.data?.progress) {
            const updatedProg = res.data.progress;
            const subReq = !!res.data.subscriptionRequired;
            setJourneyData((prev) => {
              if (!prev || !prev.progress) return prev;
              return {
                ...prev,
                progress: {
                  ...prev.progress,
                  currentCheckpoint: updatedProg.currentCheckpoint,
                  maxCompletedCheckpoint: updatedProg.maxCompletedCheckpoint,
                  isCompleted: updatedProg.isCompleted,
                  journeyState: updatedProg.journeyState,
                },
                monetization: prev.monetization
                  ? {
                      ...prev.monetization,
                      isDemoCompleted: !!res.data?.demoCompleted,
                      subscriptionRequired: subReq,
                    }
                  : prev.monetization,
              };
            });

            if (subReq) {
              setToastMessage("🌟 Demo Activity Completed! Unlocking Subscription Plans...");
              setTimeout(() => {
                setToastMessage(null);
                setIsPlayingGame(false);
                setShowPaywall(true);
              }, 1400);
            } else {
              showToast(`🎉 Stage ${completedCheckpoint} Completed! Resumed progress saved.`, 4000);
            }
          }
        } catch (err) {
          console.error("Failed to advance checkpoint:", err);
        } finally {
          advancing = false;
        }
      } else if (isPlayingGame && msgType === "EDUCATION_GAME_SAVE_STATE") {
        try {
          const res = await api.saveScormState({
            lastVisitedUrl: event.data.lastVisitedUrl,
            lessonLocation: event.data.lessonLocation,
            suspendData: event.data.suspendData,
            preferredLanguage: event.data.preferredLanguage,
            score: event.data.score,
            completedCheckpoint: event.data.completedCheckpoint,
            nextCheckpoint: event.data.nextCheckpoint,
            stateData: event.data.stateData,
          });
          if (res.success && res.data?.progress) {
            const updatedProg = res.data.progress;
            const subReq = !!res.data.subscriptionRequired;
            setJourneyData((prev) => {
              if (!prev || !prev.progress) return prev;
              return {
                ...prev,
                progress: {
                  ...prev.progress,
                  currentCheckpoint: updatedProg.currentCheckpoint,
                  maxCompletedCheckpoint: updatedProg.maxCompletedCheckpoint,
                  isCompleted: updatedProg.isCompleted,
                  lastVisitedUrl: updatedProg.lastVisitedUrl,
                  lessonLocation: updatedProg.lessonLocation,
                  suspendData: updatedProg.suspendData,
                  journeyState: updatedProg.journeyState,
                },
                monetization: prev.monetization
                  ? {
                      ...prev.monetization,
                      isDemoCompleted: !!res.data?.demoCompleted,
                      subscriptionRequired: subReq,
                    }
                  : prev.monetization,
              };
            });
            if (subReq) {
              setToastMessage("🌟 Demo Activity Completed! Unlocking Subscription Plans...");
              setTimeout(() => {
                setToastMessage(null);
                setIsPlayingGame(false);
                setShowPaywall(true);
              }, 1400);
            }
          }
        } catch (err) {
          console.error("Failed to save SCORM state:", err);
        }
      } else if (msgType === "EDUCATION_GAME_GET_STATE") {
        const sourceWin = event.source as Window | null;
        if (!sourceWin) return;
        const resolvedLang =
          selectedLangCode ||
          user?.preferredLanguage ||
          journeyData?.activity?.selectedLanguage?.languageCode ||
          "en";
        sourceWin.postMessage(
          {
            type: "EDUCATION_GAME_STATE_RESPONSE",
            data: {
              isSubscribed: Boolean(journeyData?.monetization?.hasActiveSubscription),
              lang: resolvedLang,
              languageName:
                journeyData?.activity?.selectedLanguage?.languageName ||
                platformLanguages.find((l) => l.code === resolvedLang)?.name ||
                "English",
              availableLanguages: (journeyData?.activity?.languages || []).map((l) => ({
                code: l.languageCode,
                name: l.languageName,
              })),
              demoLimit: journeyData?.activity?.demoCheckpoints ?? 1,
              totalCheckpoints: journeyData?.activity?.totalCheckpoints || 3,
              currentCheckpoint: journeyData?.progress?.currentCheckpoint || 1,
              maxCompletedCheckpoint: journeyData?.progress?.maxCompletedCheckpoint || 0,
              lastVisitedUrl: isPlayingGame ? journeyData?.progress?.lastVisitedUrl || null : null,
              lessonLocation: isPlayingGame ? journeyData?.progress?.lessonLocation || null : null,
              suspendData: isPlayingGame ? journeyData?.progress?.suspendData || null : null,
              journeyState: isPlayingGame ? journeyData?.progress?.journeyState || null : null,
              apiBase: isPlayingGame ? `${BACKEND_BASE_URL}/api/v1` : null,
              activityToken: isPlayingGame ? journeyData?.activityToken || null : null,
            },
          },
          event.origin === "null" ? "*" : event.origin
        );
      } else if (msgType === "EDUCATION_GAME_REQUEST_SCORM_STATE") {
        const sourceWin = event.source as Window | null;
        if (!sourceWin) return;
        const cmiCache: Record<string, string> = {};
        if (journeyData?.progress?.lessonLocation || journeyData?.progress?.lastVisitedUrl) {
          cmiCache["cmi.core.lesson_location"] =
            journeyData.progress?.lessonLocation || journeyData.progress?.lastVisitedUrl || "";
        }
        if (journeyData?.progress?.suspendData) {
          cmiCache["cmi.suspend_data"] = journeyData.progress.suspendData;
        }
        sourceWin.postMessage(
          {
            type: "EDUCATION_GAME_SCORM_STATE_RESPONSE",
            state: {
              isSubscribed: Boolean(journeyData?.monetization?.hasActiveSubscription),
              lang:
                selectedLangCode ||
                user?.preferredLanguage ||
                journeyData?.activity?.selectedLanguage?.languageCode ||
                "en",
              demoLimit: journeyData?.activity?.demoCheckpoints ?? 1,
              checkpoint: journeyData?.progress?.currentCheckpoint || 1,
              maxCompleted: journeyData?.progress?.maxCompletedCheckpoint || 0,
              lastVisitedUrl: isPlayingGame ? journeyData?.progress?.lastVisitedUrl || null : null,
              cmiCache,
            },
          },
          event.origin === "null" ? "*" : event.origin
        );
      } else if (isPlayingGame && msgType === "EDUCATION_GAME_SCORM_COMMIT" && event.data.cmiCache) {
        const cmiCache = event.data.cmiCache as Record<string, string>;
        const completed = Number(cmiCache["cmi.custom.completed_checkpoint"]) || undefined;
        api.saveScormState({
          lastVisitedUrl:
            cmiCache["cmi.core.lesson_location"] || cmiCache["cmi.location"] || null,
          lessonLocation: cmiCache["cmi.core.lesson_location"] || null,
          suspendData: cmiCache["cmi.suspend_data"] || null,
          ...(completed ? { completedCheckpoint: completed, nextCheckpoint: completed + 1 } : {}),
        });
      }
    }

    window.addEventListener("message", handleGameMessage);
    return () => window.removeEventListener("message", handleGameMessage);
  }, [journeyData, user, selectedLangCode, platformLanguages, showToast, isPlayingGame]);

  // Prevent browser back/refresh during active gameplay
  useEffect(() => {
    if (!isPlayingGame) return;
    window.history.pushState({ playingGame: true }, "", window.location.href);

    function handlePopState() {
      window.history.pushState({ playingGame: true }, "", window.location.href);
      showToast("⚠️ Please use the top-right 'Exit' button to safely save and exit your game.", 3500);
    }

    function handleBeforeUnload(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = "";
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "F5" || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "r")) {
        e.preventDefault();
        showToast("⚠️ Refresh is disabled while playing to protect your progress.", 3500);
      }
    }

    window.addEventListener("popstate", handlePopState);
    window.addEventListener("beforeunload", handleBeforeUnload);
    window.addEventListener("keydown", handleKeyDown, true);
    return () => {
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [isPlayingGame, showToast]);

  // Derived journey & language values
  const currentCp = journeyData?.progress?.currentCheckpoint || 1;
  const maxCp = journeyData?.progress?.maxCompletedCheckpoint || 0;
  const totalCp = journeyData?.activity?.totalCheckpoints || 3;
  const demoCp = journeyData?.activity?.demoCheckpoints ?? 1;
  const hasActiveSubscription = journeyData?.monetization?.hasActiveSubscription ?? false;
  const isDemoCompleted = journeyData?.monetization?.isDemoCompleted ?? maxCp >= demoCp;
  const subscriptionRequired =
    journeyData?.monetization?.subscriptionRequired ?? (!hasActiveSubscription && isDemoCompleted);

  const availableLanguages =
    journeyData?.activity?.languages && journeyData.activity.languages.length > 0
      ? journeyData.activity.languages
      : platformLanguages.map((l, idx) => ({
          languageCode: l.code,
          languageName: l.name,
          isDefault: idx === 0,
          hasDemo: false,
          hasFull: false,
          playUrl: null,
          checkpointNames: [] as string[],
        }));

  const activeLangCode =
    selectedLangCode ||
    user?.preferredLanguage ||
    journeyData?.activity?.selectedLanguage?.languageCode ||
    availableLanguages[0]?.languageCode ||
    "en";

  const activeLangOption =
    availableLanguages.find((l) => l.languageCode === activeLangCode) || availableLanguages[0];
  const rawPlayUrl = activeLangOption?.playUrl ?? journeyData?.activity?.playUrl ?? null;

  const iframeSrcUrl = buildActivityIframeUrl(rawPlayUrl, {
    checkpoint: currentCp,
    demoLimit: demoCp,
    isSubscribed: hasActiveSubscription,
    lang: activeLangCode,
  });

  const playerIframeSrcUrl = buildActivityIframeUrl(rawPlayUrl, {
    checkpoint: currentCp,
    demoLimit: demoCp,
    isSubscribed: hasActiveSubscription,
    lang: activeLangCode,
  });
  activeOriginRef.current = getSafeOrigin(playerIframeSrcUrl);

  const progressPercent = Math.min(100, Math.round((maxCp / totalCp) * 100));
  const displayClass = user?.classGrade
    ? user.classGrade.toLowerCase().startsWith("class")
      ? user.classGrade
      : `Class ${user.classGrade}`
    : "Class 1";

  const handleLanguageSwitch = useCallback(
    async (code: string) => {
      if (!code || code === activeLangCode) return;
      setSwitchingLang(true);
      setSelectedLangCode(code);
      const res = await api.setStudentActivityLanguage(code);
      setUser((prev) => (prev ? { ...prev, preferredLanguage: code } : prev));
      await loadJourney(code);
      setSwitchingLang(false);
      const langLabel =
        res.data?.languageName ||
        availableLanguages.find((l) => l.languageCode === code)?.languageName ||
        code.toUpperCase();
      showToast(`Language changed to ${langLabel}`, 2200);
    },
    [activeLangCode, availableLanguages, loadJourney, showToast]
  );

  const hasSavedResumeState = Boolean(
    journeyData?.progress?.lastVisitedUrl ||
      journeyData?.progress?.lessonLocation ||
      journeyData?.progress?.suspendData
  );

  const launchGame = useCallback(() => {
    api.trackEvent(
      hasActiveSubscription ? "PREMIUM_STAGE_STARTED" : "DEMO_STARTED",
      journeyData?.class?.id || null,
      { checkpoint: currentCp, language: activeLangCode }
    );
    setShowResumeModal(false);
    setIsPlayingGame(true);
  }, [hasActiveSubscription, journeyData, currentCp, activeLangCode]);

  const handleStartGame = useCallback(async () => {
    const trackRes = await api.getTrackingStatus();
    if (trackRes.success && trackRes.data?.activity) {
      if (
        !trackRes.data.activity.canProceed ||
        trackRes.data.activity.lockReason === "SUBSCRIPTION_REQUIRED"
      ) {
        setShowPaywall(true);
        return;
      }
    } else if (subscriptionRequired) {
      setShowPaywall(true);
      return;
    }

    if (!iframeSrcUrl) {
      if (!hasActiveSubscription) {
        setShowPaywall(true);
      } else {
        showToast("Activity link for this language is being updated.", 3500);
      }
      return;
    }

    if (hasSavedResumeState) {
      setShowResumeModal(true);
      return;
    }

    launchGame();
  }, [subscriptionRequired, iframeSrcUrl, hasActiveSubscription, hasSavedResumeState, launchGame, showToast]);

  const handleResumeGame = useCallback(() => {
    launchGame();
  }, [launchGame]);

  const handleRestartGame = useCallback(async () => {
    setResettingProgress(true);
    try {
      await api.saveScormState({
        lastVisitedUrl: null,
        lessonLocation: null,
        suspendData: null,
      });
      setJourneyData((prev) => {
        if (!prev || !prev.progress) return prev;
        return {
          ...prev,
          progress: {
            ...prev.progress,
            lastVisitedUrl: null,
            lessonLocation: null,
            suspendData: null,
          },
        };
      });
    } catch (err) {
      console.error("Failed to reset saved progress:", err);
    } finally {
      setResettingProgress(false);
    }
    launchGame();
  }, [launchGame]);

  const handleExitGame = useCallback(() => {
    setIsPlayingGame(false);
    loadJourney();
  }, [loadJourney]);

  const handleLogout = useCallback(async () => {
    await api.logout();
    window.location.href = "/login";
  }, []);

  const handleSubscriptionActivated = useCallback(async () => {
    setShowPaywall(false);
    await loadJourney();
    const [meRes, refRes] = await Promise.all([api.getMe(), api.getMyReferralStats()]);
    if (meRes.success && meRes.data?.user) setUser(meRes.data.user);
    if (refRes.success && refRes.data) setReferralStats(refRes.data);
    showToast("🎉 Premium Subscription Activated! All stages are now unlocked.", 5000);
  }, [loadJourney, showToast]);

  return {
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
    handleResumeGame,
    handleRestartGame,
    handleExitGame,
    handleLogout,
    handleSubscriptionActivated,
  };
}
