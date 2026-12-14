"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Rocket,
  ShieldCheck,
  ArrowRight,
  Gamepad2,
  LayoutDashboard,
  CheckCircle2,
  Lock,
  Sparkles,
  Globe,
  Trophy,
  Gift,
  LifeBuoy,
  Play,
  Star,
  UserPlus,
  Volume2,
  VolumeX,
  Mail,
} from "lucide-react";
import { api, ApiUser } from "@/lib/api";
import { PromoCarousel } from "@/components/PromoCarousel";

export default function Home() {
  const [user, setUser] = useState<ApiUser | null>(null);
  const [isMuted, setIsMuted] = useState(true);
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);
  const userToggledMuteRef = useRef(false);

  function handleToggleSound() {
    userToggledMuteRef.current = true;
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (heroVideoRef.current) {
      heroVideoRef.current.muted = nextMuted;
      if (!nextMuted && heroVideoRef.current.paused) {
        heroVideoRef.current.play().catch(() => {});
      }
    }
  }

  useEffect(() => {
    let active = true;
    let lastAttemptAt = 0;

    const stopHeroAudio = () => {
      const video = heroVideoRef.current;
      if (video) {
        video.muted = true;
        video.pause();
      }
      if (active) setIsMuted(true);
    };

    const cleanup = () => {
      window.removeEventListener("scroll", tryAutoUnmute);
      window.removeEventListener("wheel", tryAutoUnmute);
      window.removeEventListener("touchstart", tryAutoUnmute);
      window.removeEventListener("touchmove", tryAutoUnmute);
      window.removeEventListener("touchend", tryAutoUnmute);
      window.removeEventListener("pointerdown", tryAutoUnmute);
      window.removeEventListener("pointerup", tryAutoUnmute);
      window.removeEventListener("keydown", tryAutoUnmute);
    };

    const handleVisibilityOrHide = () => {
      if (document.hidden) {
        stopHeroAudio();
      }
    };

    const handlePageHide = () => {
      stopHeroAudio();
    };

    const handleLinkClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && typeof target.closest === "function" && target.closest("a[href]")) {
        stopHeroAudio();
      }
    };

    const tryAutoUnmute = (event?: Event) => {
      if (!active || document.hidden || userToggledMuteRef.current) {
        cleanup();
        return;
      }

      // Do not start audio if the user is clicking a navigation link
      const target = event?.target as HTMLElement | null;
      if (target && typeof target.closest === "function" && target.closest("a[href]")) {
        stopHeroAudio();
        return;
      }

      const now = Date.now();
      if (now - lastAttemptAt < 250) return;
      lastAttemptAt = now;

      const video = heroVideoRef.current;
      if (!video || !video.muted) return;

      try {
        video.muted = false;
        const playPromise = video.play();
        if (playPromise && typeof playPromise.then === "function") {
          playPromise
            .then(() => {
              if (!active || document.hidden) {
                video.muted = true;
                video.pause();
                return;
              }
              if (video.paused) {
                video.muted = true;
                video.play().catch(() => {});
                setIsMuted(true);
              } else {
                setIsMuted(false);
                cleanup();
              }
            })
            .catch(() => {
              video.muted = true;
              video.play().catch(() => {});
              if (active) setIsMuted(true);
            });
        }
      } catch {
        video.muted = true;
        video.play().catch(() => {});
        if (active) setIsMuted(true);
      }
    };

    window.addEventListener("scroll", tryAutoUnmute, { passive: true });
    window.addEventListener("wheel", tryAutoUnmute, { passive: true });
    window.addEventListener("touchstart", tryAutoUnmute, { passive: true });
    window.addEventListener("touchmove", tryAutoUnmute, { passive: true });
    window.addEventListener("touchend", tryAutoUnmute, { passive: true });
    window.addEventListener("pointerdown", tryAutoUnmute, { passive: true });
    window.addEventListener("pointerup", tryAutoUnmute, { passive: true });
    window.addEventListener("keydown", tryAutoUnmute, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityOrHide);
    document.addEventListener("click", handleLinkClick, true);
    window.addEventListener("pagehide", handlePageHide);

    return () => {
      active = false;
      cleanup();
      document.removeEventListener("visibilitychange", handleVisibilityOrHide);
      document.removeEventListener("click", handleLinkClick, true);
      window.removeEventListener("pagehide", handlePageHide);
      const video = heroVideoRef.current;
      if (video) {
        video.muted = true;
        video.pause();
      }
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    api.getMe().then((res) => {
      if (isMounted && res.success && res.data?.user) {
        setUser(res.data.user);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const dashboardHref =
    user?.role === "ADMIN"
      ? "/admin"
      : user?.role === "SALES"
        ? "/sales"
        : "/dashboard";

  return (
    <div className="min-h-screen bg-light-background text-light-on-background flex flex-col font-body">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-light-outline-variant bg-light-surface/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 min-h-16 sm:min-h-22 py-2 flex items-center justify-between gap-2 sm:gap-4">
          <Link href="/" className="flex items-center gap-2 sm:gap-3 group min-w-0">
            <img
              src="/logo.jpeg"
              alt="DMNV Logo"
              className="w-12 h-12 sm:w-20 sm:h-20 rounded-xl object-contain bg-white border border-light-outline-variant p-0.5 shadow-sm group-hover:scale-105 transition-transform duration-150 shrink-0"
            />
            <div className="min-w-0">
              <span className="font-extrabold text-light-on-surface text-sm sm:text-lg tracking-tight block leading-none truncate">
                XYZSoftware
              </span>
              <span className="text-[10px] sm:text-[11px] font-bold text-light-on-surface-variant tracking-wide block truncate">
                Interactive Learning
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-bold text-light-on-surface-variant">
            <a
              href="#interactive-learning"
              className="hover:text-light-primary transition-colors"
            >
              Learning Path
            </a>
            <a
              href="#how-it-works"
              className="hover:text-light-primary transition-colors"
            >
              How It Works
            </a>
            <a
              href="#perks"
              className="hover:text-light-primary transition-colors"
            >
              Rewards &amp; Safety
            </a>
            <Link
              href="/helpdesk"
              className="hover:text-light-primary transition-colors"
            >
              Helpdesk
            </Link>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {user ? (
              <>
                <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold text-light-on-primary-container bg-purple-tint px-3.5 py-2 rounded-xl border border-light-primary/15">
                  Hi, {user.fullName.split(" ")[0]}!
                </span>
                <Link
                  href={dashboardHref}
                  className="px-3 sm:px-5 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-extrabold text-white bg-light-primary hover:bg-purple-hover border-b-4 border-[#4C1D95] active:translate-y-0.5 active:border-b-2 transition-all flex items-center gap-1.5 sm:gap-2 whitespace-nowrap"
                >
                  <LayoutDashboard className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span>Dashboard</span>
                  <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 hidden sm:inline" />
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-2.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-light-on-surface bg-light-surface hover:bg-light-surface-variant border border-light-outline-variant transition-colors whitespace-nowrap"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="px-2.5 sm:px-5 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-extrabold text-white bg-light-primary hover:bg-purple-hover border-b-4 border-[#4C1D95] active:translate-y-0.5 active:border-b-2 transition-all flex items-center gap-1 sm:gap-1.5 whitespace-nowrap"
                >
                  <span>Try Demo</span>
                  <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 hidden sm:inline" />
                </Link>
              </>
            )}
            <img
              src="/sub-logo.jpeg"
              alt="Partner Emblem"
              className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl object-contain bg-white border border-light-outline-variant p-0.5 shadow-xs shrink-0"
            />
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden py-12 sm:py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-yellow-tint border border-sunny-yellow/35 text-light-on-tertiary-container text-xs font-extrabold shadow-xs">
                <Sparkles className="w-4 h-4 text-sunny-yellow" />
                <span>Playful Learning Platform for Classes 1–8</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.25rem] font-extrabold text-light-on-surface tracking-tight leading-[1.12]">
                Play, Learn, and{" "}
                <span className="text-light-primary relative inline-block">
                  Level Up
                  <span className="absolute -bottom-1 left-0 right-0 h-2 bg-yellow-tint -z-10 rounded-full" />
                </span>{" "}
                Every Day!
              </h1>

              <p className="text-base sm:text-lg text-light-on-surface-variant font-semibold max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Interactive game-based lessons crafted for school students across Math, Words, and Logic. Start with a free demo stage, learn in your preferred language, and track every milestone safely on your own device.
              </p>

              {/* Primary Hero CTAs */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-1">
                {user ? (
                  <Link
                    href={dashboardHref}
                    className="w-full sm:w-auto px-7 py-4 bg-light-primary hover:bg-purple-hover text-white font-extrabold rounded-2xl text-sm sm:text-base border-b-4 border-[#4C1D95] active:translate-y-0.5 active:border-b-2 transition-all flex items-center justify-center gap-2.5 shadow-lg shadow-light-primary/20"
                  >
                    <LayoutDashboard className="w-5 h-5" />
                    <span>
                      Open{" "}
                      {user.role === "ADMIN"
                        ? "Admin Console"
                        : user.role === "SALES"
                          ? "Sales Portal"
                          : "Student Dashboard"}
                    </span>
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/register"
                      className="w-full sm:w-auto px-7 py-4 bg-light-primary hover:bg-purple-hover text-white font-extrabold rounded-2xl text-sm sm:text-base border-b-4 border-[#4C1D95] active:translate-y-0.5 active:border-b-2 transition-all flex items-center justify-center gap-2.5 shadow-lg shadow-light-primary/20"
                    >
                      <Play className="w-5 h-5 fill-current" />
                      <span>Start Free Demo Game</span>
                    </Link>
                    <Link
                      href="/login"
                      className="w-full sm:w-auto px-6 py-4 bg-light-surface hover:bg-light-surface-variant text-light-on-surface font-extrabold rounded-2xl text-sm sm:text-base border border-light-outline-variant border-b-4 border-b-light-outline active:translate-y-0.5 active:border-b-2 transition-all flex items-center justify-center gap-2"
                    >
                      <Lock className="w-4 h-4 text-light-primary" />
                      <span>Sign In to Play</span>
                    </Link>
                  </>
                )}
              </div>

              {/* Trust Badges */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 sm:gap-6 pt-2 text-xs font-bold text-light-on-surface-variant">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-success" />
                  <span>Free Demo Included</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-light-secondary" />
                  <span>Single-Device Safe</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Globe className="w-4 h-4 text-coral-orange" />
                  <span>Multi-Language Games</span>
                </div>
              </div>
            </div>

            {/* Hero Illustration Frame */}
            <div className="lg:col-span-6">
              <div className="relative bg-light-surface border border-light-outline-variant rounded-3xl p-3 sm:p-4 shadow-xl shadow-light-primary/10">
                <div className="relative rounded-2xl overflow-hidden bg-purple-tint/40">
                  <video
                    ref={heroVideoRef}
                    src="/intro_video.mp4"
                    poster="/stitch/landing-hero.png"
                    preload="metadata"
                    autoPlay
                    loop
                    muted={isMuted}
                    playsInline
                    className="w-full h-auto object-cover block"
                  />
                  <button
                    type="button"
                    onClick={handleToggleSound}
                    aria-label={isMuted ? "Unmute intro video" : "Mute intro video"}
                    title={isMuted ? "Turn Sound On" : "Mute Sound"}
                    className="absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-light-on-surface/75 hover:bg-light-on-surface/90 text-white backdrop-blur-md border border-white/25 shadow-md text-xs font-extrabold transition-all cursor-pointer"
                  >
                    {isMuted ? (
                      <>
                        <VolumeX className="w-4 h-4 text-sunny-yellow" />
                        <span>Sound Off</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-4 h-4 text-mint-green" />
                        <span>Sound On</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Floating cheerful badge */}
                <div className="mt-3 sm:mt-0 sm:absolute sm:-bottom-5 sm:left-6 bg-light-surface border border-light-outline-variant rounded-2xl px-4 py-2.5 shadow-lg flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-mint-tint text-success flex items-center justify-center shrink-0">
                    <Star className="w-5 h-5 fill-current" />
                  </div>
                  <div>
                    <div className="text-xs font-extrabold text-light-on-surface">
                      Checkpoint Progress Sync
                    </div>
                    <div className="text-[11px] font-semibold text-light-on-surface-variant">
                      Instant saving after every stage!
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Admin-Managed Highlights Carousel */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
          <PromoCarousel placement="landing" />
        </div>

        {/* Interactive Learning Path Showcase */}
        <section
          id="interactive-learning"
          className="bg-light-surface border-y border-light-outline-variant py-16 sm:py-20"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="inline-block px-3.5 py-1 rounded-full bg-purple-tint text-light-on-primary-container text-xs font-extrabold mb-3">
                Made for Curious Minds
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-light-on-surface tracking-tight">
                Step-by-Step Interactive Quests
              </h2>
              <p className="text-sm sm:text-base text-light-on-surface-variant font-semibold mt-2.5">
                Students explore activities stage by stage, earn completion badges, and unlock the next challenge right inside a kid-safe learning portal.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left: Learning Path Card Preview */}
              <div className="lg:col-span-6 bg-light-background border border-light-outline-variant rounded-3xl p-6 sm:p-7 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-purple-tint text-light-primary flex items-center justify-center">
                      <Gamepad2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-light-on-surface">
                        Your Learning Path
                      </h3>
                      <p className="text-xs font-semibold text-light-on-surface-variant">
                        Class 1 • Interactive Checkpoints
                      </p>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-sky-tint text-light-on-secondary-container text-xs font-extrabold font-mono">
                    1 / 3 Done
                  </span>
                </div>

                {/* Stage 1 Completed */}
                <div className="p-4 rounded-2xl bg-mint-tint/45 border border-success/25 flex items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-extrabold text-light-on-surface">
                        Stage 1 • Alphabet &amp; Words
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-sky-tint text-light-on-secondary-container text-[10px] font-extrabold uppercase">
                        Demo
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-light-on-surface-variant mt-0.5">
                      Great job! You completed the starter quest.
                    </p>
                  </div>
                  <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-success text-white text-[11px] font-extrabold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Completed
                  </span>
                </div>

                {/* Stage 2 Active */}
                <div className="p-4 rounded-2xl bg-light-surface border-2 border-light-primary shadow-sm flex items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-extrabold text-light-on-surface">
                        Stage 2 • Math &amp; Calculation
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-yellow-tint text-light-on-tertiary-container text-[10px] font-extrabold uppercase">
                        Active
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-light-on-surface-variant mt-0.5">
                      Ready to play! Finish this stage to unlock the next.
                    </p>
                  </div>
                  <span className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-light-primary text-white text-[11px] font-extrabold">
                    <Play className="w-3 h-3 fill-current" />
                    Play Now
                  </span>
                </div>

                {/* Stage 3 Locked */}
                <div className="p-4 rounded-2xl bg-light-surface/70 border border-light-outline-variant flex items-center justify-between gap-3 opacity-75">
                  <div>
                    <span className="text-sm font-extrabold text-light-on-surface">
                      Stage 3 • Shapes &amp; Logic Quest
                    </span>
                    <p className="text-xs font-semibold text-light-on-surface-variant mt-0.5">
                      Unlocks automatically after Stage 2!
                    </p>
                  </div>
                  <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-surface-variant text-light-on-surface-variant text-[11px] font-bold">
                    <Lock className="w-3 h-3" />
                    Locked
                  </span>
                </div>
              </div>

              {/* Right: Feature List */}
              <div className="lg:col-span-6 space-y-4">
                <div className="p-5 sm:p-6 rounded-2xl bg-light-background border border-light-outline-variant flex items-start gap-4 hover:border-light-primary/40 transition-colors">
                  <div className="w-12 h-12 rounded-2xl bg-sky-tint text-light-secondary flex items-center justify-center shrink-0">
                    <Globe className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-light-on-surface">
                      Learn in Your Preferred Language
                    </h3>
                    <p className="text-sm font-semibold text-light-on-surface-variant mt-1 leading-relaxed">
                      Switch between English and supported regional activity languages right from your dashboard without losing your current stage progress.
                    </p>
                  </div>
                </div>

                <div className="p-5 sm:p-6 rounded-2xl bg-light-background border border-light-outline-variant flex items-start gap-4 hover:border-light-primary/40 transition-colors">
                  <div className="w-12 h-12 rounded-2xl bg-purple-tint text-light-primary flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-light-on-surface">
                      Safe Single-Device Binding
                    </h3>
                    <p className="text-sm font-semibold text-light-on-surface-variant mt-1 leading-relaxed">
                      Each student account locks securely to their primary study computer or tablet so progress stays dedicated and accounts cannot be shared.
                    </p>
                  </div>
                </div>

                <div className="p-5 sm:p-6 rounded-2xl bg-light-background border border-light-outline-variant flex items-start gap-4 hover:border-light-primary/40 transition-colors">
                  <div className="w-12 h-12 rounded-2xl bg-yellow-tint text-light-on-tertiary-container flex items-center justify-center shrink-0">
                    <Trophy className="w-6 h-6 text-sunny-yellow" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-light-on-surface">
                      Seamless Checkpoint Progression
                    </h3>
                    <p className="text-sm font-semibold text-light-on-surface-variant mt-1 leading-relaxed">
                      Start with free demo checkpoints, see live stage status updates immediately, and unlock the full class curriculum in one click.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-16 sm:py-20 bg-light-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="inline-block px-3.5 py-1 rounded-full bg-sky-tint text-light-on-secondary-container text-xs font-extrabold mb-3">
                Quick Setup
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-light-on-surface tracking-tight">
                How It Works in 3 Easy Steps
              </h2>
              <p className="text-sm sm:text-base text-light-on-surface-variant font-semibold mt-2">
                Get up and playing in less than two minutes.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 sm:p-7 rounded-3xl bg-light-surface border border-light-outline-variant shadow-xs space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-sky-tint text-light-secondary font-mono text-lg font-extrabold flex items-center justify-center">
                  01
                </div>
                <h3 className="text-lg font-extrabold text-light-on-surface">
                  Create Your Student Account
                </h3>
                <p className="text-sm font-semibold text-light-on-surface-variant leading-relaxed">
                  Pick your class, school, and default activity language, then verify your email with a quick 6-digit OTP to bind your study device.
                </p>
              </div>

              <div className="p-6 sm:p-7 rounded-3xl bg-light-surface border border-light-outline-variant shadow-xs space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-purple-tint text-light-primary font-mono text-lg font-extrabold flex items-center justify-center">
                  02
                </div>
                <h3 className="text-lg font-extrabold text-light-on-surface">
                  Play the Free Demo Stages
                </h3>
                <p className="text-sm font-semibold text-light-on-surface-variant leading-relaxed">
                  Jump straight into the interactive demo checkpoints from your Student Dashboard and experience real-time progress tracking.
                </p>
              </div>

              <div className="p-6 sm:p-7 rounded-3xl bg-light-surface border border-light-outline-variant shadow-xs space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-mint-tint text-success font-mono text-lg font-extrabold flex items-center justify-center">
                  03
                </div>
                <h3 className="text-lg font-extrabold text-light-on-surface">
                  Unlock Full Class Adventures
                </h3>
                <p className="text-sm font-semibold text-light-on-surface-variant leading-relaxed">
                  Subscribe anytime with Razorpay checkout, apply coupon or referral discounts, and unlock every remaining stage for your class.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Perks & Support Cards */}
        <section
          id="perks"
          className="py-16 sm:py-20 bg-light-surface border-t border-light-outline-variant"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            <div className="p-7 sm:p-8 rounded-3xl bg-gradient-to-br from-purple-tint/70 via-light-surface to-sky-tint/50 border border-light-outline-variant flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-light-primary text-white flex items-center justify-center shadow-sm">
                  <Gift className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-extrabold text-light-on-surface">
                  Refer Friends &amp; Earn Rewards
                </h3>
                <p className="text-sm font-semibold text-light-on-surface-variant leading-relaxed">
                  Share your personal referral link with classmates! When friends sign up and unlock their class plan, both of you unlock special perks and bonus discounts.
                </p>
              </div>
              <div>
                <Link
                  href={user ? dashboardHref : "/register"}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-light-primary hover:bg-purple-hover text-white text-sm font-extrabold border-b-4 border-[#4C1D95] transition-all"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>{user ? "View My Referral Link" : "Join & Get Referral Code"}</span>
                </Link>
              </div>
            </div>

            <div className="p-7 sm:p-8 rounded-3xl bg-gradient-to-br from-mint-tint/65 via-light-surface to-yellow-tint/50 border border-light-outline-variant flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-success text-white flex items-center justify-center shadow-sm">
                  <LifeBuoy className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-extrabold text-light-on-surface">
                  Friendly Helpdesk Always Ready
                </h3>
                <p className="text-sm font-semibold text-light-on-surface-variant leading-relaxed">
                  Got a new laptop, forgot your password, or stuck on a tricky game issue? Submit a quick ticket or track live status with our admin support team—even without logging in.
                </p>
              </div>
              <div>
                <Link
                  href="/helpdesk"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-light-surface hover:bg-light-surface-variant text-light-on-surface text-sm font-extrabold border border-light-outline-variant border-b-4 border-b-light-outline transition-all"
                >
                  <LifeBuoy className="w-4 h-4 text-success" />
                  <span>Visit Support Helpdesk</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Final Purple Banner */}
        <section className="py-14 sm:py-16 px-4 sm:px-6 bg-light-background">
          <div className="max-w-5xl mx-auto rounded-3xl bg-light-primary text-white p-8 sm:p-12 text-center relative overflow-hidden shadow-xl shadow-light-primary/20">
            <div className="relative z-10 max-w-2xl mx-auto space-y-5">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                Ready to Start Learning?
              </h2>
              <p className="text-sm sm:text-base text-purple-tint font-semibold">
                Create your free student profile today, try Stage 1 right away, and watch every checkpoint turn green!
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <Link
                  href={user ? dashboardHref : "/register"}
                  className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-sunny-yellow hover:bg-[#D97706] text-[#1E1B4B] font-extrabold text-sm sm:text-base border-b-4 border-[#B45309] active:translate-y-0.5 transition-all inline-flex items-center justify-center gap-2"
                >
                  <span>{user ? "Go to My Dashboard" : "Create Free Account"}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                {!user && (
                  <Link
                    href="/login"
                    className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-extrabold text-sm sm:text-base border border-white/25 transition-all"
                  >
                    Sign In
                  </Link>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-light-outline-variant bg-light-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-sm">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/logo.jpeg"
                alt="DMNV Logo"
                className="w-14 h-14 rounded-xl object-contain bg-white border border-light-outline-variant p-0.5 shadow-xs"
              />
              <div>
                <span className="font-extrabold text-light-on-surface text-base block leading-tight">
                  XYZSoftware
                </span>
                <span className="text-xs font-bold text-light-on-surface-variant">
                  Interactive Learning
                </span>
              </div>
            </div>
            <p className="text-xs font-medium text-light-on-surface-variant leading-relaxed">
              Interactive game-based learning platform for school students with single-device
              security, multi-language activities, and instant progress tracking.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <img
                src="/sub-logo.jpeg"
                alt="Partner Emblem"
                className="w-9 h-9 rounded-lg object-contain bg-white border border-light-outline-variant p-0.5 shadow-xs"
              />
              <span className="text-[11px] font-bold text-light-on-surface-variant">
                Trusted School Learning Partner
              </span>
            </div>
          </div>

          {/* Platform Links */}
          <div className="space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-light-on-surface">
              Platform
            </h3>
            <ul className="space-y-2 text-xs font-bold text-light-on-surface-variant">
              <li>
                <Link href="/" className="hover:text-light-primary transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-light-primary transition-colors">
                  Student Login
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-light-primary transition-colors">
                  Create Free Account
                </Link>
              </li>
              <li>
                <Link href="/helpdesk" className="hover:text-light-primary transition-colors">
                  Support Helpdesk
                </Link>
              </li>
            </ul>
          </div>

          {/* Company & Legal */}
          <div className="space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-light-on-surface">
              Company &amp; Legal
            </h3>
            <ul className="space-y-2 text-xs font-bold text-light-on-surface-variant">
              <li>
                <Link href="/about" className="hover:text-light-primary transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-light-primary transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-light-primary transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-light-primary transition-colors">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Support & Contact */}
          <div className="space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-light-on-surface">
              Get in Touch
            </h3>
            <p className="text-xs font-medium text-light-on-surface-variant leading-relaxed">
              Need help with device binding, class plans, or student onboarding?
            </p>
            <a
              href="mailto:support@xyzsoftware.in"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-light-background border border-light-outline-variant text-xs font-extrabold text-light-primary hover:border-light-primary transition-colors"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>support@xyzsoftware.in</span>
            </a>
          </div>
        </div>

        <div className="border-t border-light-outline-variant bg-light-background/50 py-4">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-bold text-light-on-surface-variant">
            <span>&copy; 2026 XYZSoftware. All rights reserved.</span>
            <span>Interactive Learning Portal · lms.xyzsoftware.in</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
