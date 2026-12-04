"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiUser, SupportTicketItem, TicketCategory } from "@/lib/api";
import { EduDoodleBackground } from "@/components/EduDoodleBackground";
import {
  LifeBuoy,
  Send,
  Search,
  CheckCircle2,
  Clock,
  AlertCircle,
  ArrowLeft,
  Gamepad2,
  User,
  Mail,
  Phone,
  MessageSquare,
  Copy,
  Check,
  Loader2,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";

const CATEGORY_OPTIONS: { value: TicketCategory; label: string }[] = [
  { value: "LOGIN_DEVICE_LOCK", label: "Login / Single-Device Lock Reset" },
  { value: "PASSWORD_RESET", label: "Password Reset Request" },
  { value: "REGISTRATION_OTP", label: "Registration / Email OTP Issue" },
  { value: "PAYMENT_SUBSCRIPTION", label: "Payment / Subscription / Referral" },
  { value: "ACTIVITY_BUG", label: "Game / Activity Technical Problem" },
  { value: "OTHER", label: "Other Query" },
];

export default function HelpdeskPage() {
  const [user, setUser] = useState<ApiUser | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState<"submit" | "track">("submit");

  // Submit Form State
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [category, setCategory] = useState<TicketCategory>("OTHER");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [createdTicket, setCreatedTicket] = useState<SupportTicketItem | null>(null);
  const [copiedTicketNo, setCopiedTicketNo] = useState(false);

  // Student My Tickets State
  const [myTickets, setMyTickets] = useState<SupportTicketItem[]>([]);
  const [loadingMyTickets, setLoadingMyTickets] = useState(false);

  // Public Guest Track State
  const [trackTicketNo, setTrackTicketNo] = useState("");
  const [trackEmail, setTrackEmail] = useState("");
  const [tracking, setTracking] = useState(false);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [trackedTicket, setTrackedTicket] = useState<SupportTicketItem | null>(null);

  useEffect(() => {
    async function init() {
      const me = await api.getMe();
      if (me.success && me.data?.user) {
        setUser(me.data.user);
        setName(me.data.user.fullName || "");
        setEmail(me.data.user.email || "");
        setMobile(me.data.user.mobileNumber || "");
        loadMyTickets();
      }
      setCheckingAuth(false);
    }
    init();
  }, []);

  async function loadMyTickets() {
    setLoadingMyTickets(true);
    const res = await api.getMyHelpdeskTickets();
    if (res.success && res.data?.tickets) {
      setMyTickets(res.data.tickets);
    }
    setLoadingMyTickets(false);
  }

  async function handleSubmitTicket(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);

    const res = await api.submitHelpdeskTicket({
      name: name.trim(),
      email: email.trim(),
      mobile: mobile.trim() || undefined,
      category,
      subject: subject.trim(),
      description: description.trim(),
    });

    setSubmitting(false);

    if (res.success && res.data?.ticket) {
      setCreatedTicket(res.data.ticket);
      setSubject("");
      setDescription("");
      if (user) {
        loadMyTickets();
      }
    } else {
      setSubmitError(res.error?.message || "Failed to submit support ticket.");
    }
  }

  async function handleTrackGuest(e: React.FormEvent) {
    e.preventDefault();
    setTracking(true);
    setTrackError(null);
    setTrackedTicket(null);

    const res = await api.trackHelpdeskTicket(trackTicketNo.trim(), trackEmail.trim());
    setTracking(false);

    if (res.success && res.data?.ticket) {
      setTrackedTicket(res.data.ticket);
    } else {
      setTrackError(res.error?.message || "Ticket not found.");
    }
  }

  function handleCopyTicketNumber(tktNo: string) {
    navigator.clipboard.writeText(tktNo);
    setCopiedTicketNo(true);
    setTimeout(() => setCopiedTicketNo(false), 2000);
  }

  function renderStatusBadge(status: SupportTicketItem["status"]) {
    switch (status) {
      case "RESOLVED":
      case "CLOSED":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-mint-tint text-on-success-container border border-success/20">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Resolved</span>
          </span>
        );
      case "IN_PROGRESS":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-yellow-tint text-light-on-tertiary-container border border-sunny-yellow/30">
            <Clock className="w-3.5 h-3.5" />
            <span>In Progress</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-purple-tint text-light-on-primary-container border border-light-primary/20">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Open (Pending Admin)</span>
          </span>
        );
    }
  }

  return (
    <div className="relative min-h-screen text-light-on-background flex flex-col font-body">
      <EduDoodleBackground />

      {/* Top Navbar */}
      <header className="relative z-20 sticky top-0 border-b border-light-outline-variant bg-light-surface/90 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href={
                user
                  ? user.role === "ADMIN"
                    ? "/admin"
                    : user.role === "SALES"
                      ? "/sales"
                      : "/dashboard"
                  : "/"
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-light-surface-variant hover:bg-purple-tint text-light-on-surface text-xs font-extrabold border border-light-outline-variant transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{user ? "Back to Dashboard" : "Back to Home"}</span>
            </Link>

            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-light-primary text-white flex items-center justify-center shadow-xs">
                <Gamepad2 className="w-4 h-4" />
              </div>
              <span className="font-extrabold text-light-on-surface text-sm hidden sm:inline">
                Education Game Helpdesk
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            {checkingAuth ? null : user ? (
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-mint-tint border border-success/25 text-on-success-container font-extrabold">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{user.fullName}</span>
              </span>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="px-3.5 py-2 rounded-xl text-light-on-surface hover:bg-light-surface-variant font-bold transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-2 rounded-xl bg-light-primary hover:bg-purple-hover text-white font-extrabold border-b-2 border-[#4C1D95] transition-all"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-3xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 flex-1">
        {/* Hero */}
        <div className="text-center mb-8">
          <div className="inline-flex w-14 h-14 items-center justify-center rounded-2xl bg-purple-tint border border-light-primary/20 text-light-primary mb-4 shadow-xs">
            <LifeBuoy className="w-7 h-7" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-light-on-surface tracking-tight">
            Admin &amp; Student Helpdesk
          </h1>
          <p className="text-light-on-surface-variant text-sm font-semibold mt-2 max-w-xl mx-auto leading-relaxed">
            Need help signing in, unlocking your study device, resetting a password, or reporting a game issue? Submit a ticket or track your request below.
          </p>
        </div>

        {/* Mode Tabs */}
        <div className="flex p-1.5 rounded-2xl bg-light-surface border border-light-outline-variant max-w-md mx-auto mb-8 shadow-xs">
          <button
            onClick={() => setActiveTab("submit")}
            className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer flex items-center justify-center gap-2 ${
              activeTab === "submit"
                ? "bg-light-primary text-white shadow-sm"
                : "text-light-on-surface-variant hover:text-light-on-surface"
            }`}
          >
            <Send className="w-4 h-4" />
            <span>Submit a Problem</span>
          </button>
          <button
            onClick={() => setActiveTab("track")}
            className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer flex items-center justify-center gap-2 ${
              activeTab === "track"
                ? "bg-light-primary text-white shadow-sm"
                : "text-light-on-surface-variant hover:text-light-on-surface"
            }`}
          >
            <Search className="w-4 h-4" />
            <span>
              {user ? `My Tickets (${myTickets.length})` : "Track Ticket Status"}
            </span>
          </button>
        </div>

        {activeTab === "submit" ? (
          createdTicket ? (
            <div className="bg-light-surface border border-success/30 rounded-3xl p-8 text-center shadow-xl shadow-light-primary/5">
              <div className="w-16 h-16 rounded-2xl bg-mint-tint border border-success/25 text-success flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-extrabold text-light-on-surface">
                Support Ticket Submitted!
              </h2>
              <p className="text-sm font-semibold text-light-on-surface-variant mt-2 max-w-md mx-auto">
                Your request has been sent to the Admin Priority Queue. Save your Ticket Number below to check live resolution updates:
              </p>

              <div className="my-6 inline-flex items-center gap-3 px-6 py-3.5 rounded-2xl bg-light-surface-variant border border-light-outline-variant">
                <span className="font-mono text-2xl font-bold text-light-primary tracking-wider">
                  {createdTicket.ticket_number}
                </span>
                <button
                  onClick={() => handleCopyTicketNumber(createdTicket.ticket_number)}
                  className="p-2 rounded-xl bg-light-surface border border-light-outline-variant text-light-on-surface-variant hover:text-light-primary cursor-pointer transition-colors"
                  title="Copy Ticket Number"
                >
                  {copiedTicketNo ? (
                    <Check className="w-4 h-4 text-success" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  onClick={() => {
                    setTrackTicketNo(createdTicket.ticket_number);
                    setTrackEmail(createdTicket.requester_email);
                    setTrackedTicket(createdTicket);
                    setCreatedTicket(null);
                    setActiveTab("track");
                  }}
                  className="px-6 py-3 rounded-xl bg-light-primary hover:bg-purple-hover text-white text-xs sm:text-sm font-extrabold border-b-4 border-[#4C1D95] cursor-pointer transition-all"
                >
                  View Ticket Status
                </button>
                <button
                  onClick={() => setCreatedTicket(null)}
                  className="px-6 py-3 rounded-xl bg-light-surface-variant hover:bg-purple-tint text-light-on-surface text-xs sm:text-sm font-extrabold border border-light-outline-variant cursor-pointer transition-colors"
                >
                  Submit Another Issue
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-light-surface border border-light-outline-variant rounded-3xl p-6 sm:p-8 shadow-xl shadow-light-primary/5">
              {submitError && (
                <div className="mb-5 p-4 rounded-2xl bg-light-error-container border border-light-error/25 text-light-on-error-container text-xs sm:text-sm font-bold flex items-center gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 text-light-error" />
                  <span>{submitError}</span>
                </div>
              )}

              <form onSubmit={handleSubmitTicket} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-extrabold text-light-on-surface mb-1.5">
                      Your Full Name <span className="text-light-error">*</span>
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        readOnly={!!user}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your full name"
                        className={`w-full pl-10 pr-3.5 py-3 rounded-xl border border-light-outline text-sm font-semibold text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:outline-none focus:border-light-primary focus:ring-4 focus:ring-purple-tint transition-all ${
                          user ? "bg-light-surface-variant text-light-on-surface-variant" : "bg-light-surface"
                        }`}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold text-light-on-surface mb-1.5">
                      Email Address <span className="text-light-error">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        readOnly={!!user}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="student@example.com"
                        className={`w-full pl-10 pr-3.5 py-3 rounded-xl border border-light-outline text-sm font-semibold text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:outline-none focus:border-light-primary focus:ring-4 focus:ring-purple-tint transition-all ${
                          user ? "bg-light-surface-variant text-light-on-surface-variant" : "bg-light-surface"
                        }`}
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-extrabold text-light-on-surface mb-1.5">
                      Mobile Number (Optional)
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        placeholder="10-digit mobile"
                        className="w-full pl-10 pr-3.5 py-3 rounded-xl border border-light-outline bg-light-surface text-sm font-semibold text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:outline-none focus:border-light-primary focus:ring-4 focus:ring-purple-tint transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold text-light-on-surface mb-1.5">
                      Problem Category <span className="text-light-error">*</span>
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as TicketCategory)}
                      className="w-full px-3.5 py-3 rounded-xl border border-light-outline bg-light-surface text-sm font-bold text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-4 focus:ring-purple-tint transition-all cursor-pointer"
                    >
                      {CATEGORY_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-light-on-surface mb-1.5">
                    Subject / Issue Title <span className="text-light-error">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. Need device lock reset for my new study laptop"
                    className="w-full px-4 py-3 rounded-xl border border-light-outline bg-light-surface text-sm font-semibold text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:outline-none focus:border-light-primary focus:ring-4 focus:ring-purple-tint transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-light-on-surface mb-1.5">
                    Describe Your Problem <span className="text-light-error">*</span>
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Please explain the problem you are facing in detail..."
                    className="w-full px-4 py-3 rounded-xl border border-light-outline bg-light-surface text-sm font-semibold text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:outline-none focus:border-light-primary focus:ring-4 focus:ring-purple-tint transition-all"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 px-6 rounded-2xl bg-light-primary hover:bg-purple-hover text-white text-sm font-extrabold border-b-4 border-[#4C1D95] active:translate-y-0.5 active:border-b-2 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Submitting Ticket...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Send Request to Admin</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          )
        ) : (
          <div className="space-y-6">
            {/* Guest Lookup Form */}
            <div className="bg-light-surface border border-light-outline-variant rounded-3xl p-6 sm:p-7 shadow-xl shadow-light-primary/5">
              <h3 className="text-base font-extrabold text-light-on-surface mb-1">
                Lookup Ticket by Number &amp; Email
              </h3>
              <p className="text-xs sm:text-sm font-semibold text-light-on-surface-variant mb-4">
                Check live resolution status and Admin replies without signing in.
              </p>

              <form onSubmit={handleTrackGuest} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <input
                  type="text"
                  required
                  value={trackTicketNo}
                  onChange={(e) => setTrackTicketNo(e.target.value.toUpperCase())}
                  placeholder="Ticket # (e.g. TKT-48219)"
                  className="sm:col-span-4 px-3.5 py-3 rounded-xl border border-light-outline bg-light-surface text-xs sm:text-sm font-mono font-bold uppercase text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-4 focus:ring-purple-tint"
                />
                <input
                  type="email"
                  required
                  value={trackEmail}
                  onChange={(e) => setTrackEmail(e.target.value)}
                  placeholder="Email used while submitting"
                  className="sm:col-span-5 px-3.5 py-3 rounded-xl border border-light-outline bg-light-surface text-xs sm:text-sm font-semibold text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-4 focus:ring-purple-tint"
                />
                <button
                  type="submit"
                  disabled={tracking}
                  className="sm:col-span-3 py-3 px-4 rounded-xl bg-light-primary hover:bg-purple-hover text-white text-xs sm:text-sm font-extrabold border-b-4 border-[#4C1D95] cursor-pointer disabled:opacity-50 transition-all"
                >
                  {tracking ? "Checking..." : "Check Status"}
                </button>
              </form>

              {trackError && (
                <div className="mt-4 p-3.5 rounded-xl bg-light-error-container border border-light-error/25 text-light-on-error-container text-xs font-bold">
                  {trackError}
                </div>
              )}

              {trackedTicket && (
                <div className="mt-5 p-5 rounded-2xl bg-light-surface-variant border border-light-outline-variant space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-light-primary text-sm">
                        {trackedTicket.ticket_number}
                      </span>
                      <span className="text-light-on-surface-variant">•</span>
                      <span className="text-xs font-semibold text-light-on-surface-variant">
                        Submitted {new Date(trackedTicket.created_at).toLocaleString()}
                      </span>
                    </div>
                    {renderStatusBadge(trackedTicket.status)}
                  </div>
                  <h4 className="text-sm font-extrabold text-light-on-surface">
                    {trackedTicket.subject}
                  </h4>
                  <p className="text-xs sm:text-sm font-medium text-light-on-surface-variant">
                    {trackedTicket.description}
                  </p>
                  {trackedTicket.admin_reply ? (
                    <div className="p-4 rounded-xl bg-mint-tint border border-success/25 text-xs sm:text-sm text-on-success-container font-semibold">
                      <strong className="block mb-1 flex items-center gap-1.5 font-extrabold">
                        <MessageSquare className="w-4 h-4" />
                        Admin Response:
                      </strong>
                      <span>{trackedTicket.admin_reply}</span>
                    </div>
                  ) : (
                    <div className="text-xs font-semibold text-light-on-surface-variant italic">
                      Waiting for admin review.
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Logged-in Student Tickets List */}
            {user && (
              <div className="bg-light-surface border border-light-outline-variant rounded-3xl p-6 sm:p-7 shadow-xl shadow-light-primary/5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-extrabold text-light-on-surface">
                    Your Submitted Tickets
                  </h3>
                  <button
                    onClick={loadMyTickets}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-tint text-light-on-primary-container text-xs font-extrabold hover:bg-light-primary hover:text-white transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Refresh</span>
                  </button>
                </div>

                {loadingMyTickets ? (
                  <div className="py-8 text-center text-xs font-bold text-light-on-surface-variant">
                    Loading your tickets...
                  </div>
                ) : myTickets.length === 0 ? (
                  <div className="py-8 text-center text-xs font-semibold text-light-on-surface-variant">
                    You have not submitted any helpdesk tickets yet.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {myTickets.map((t) => (
                      <div
                        key={t.id}
                        className="p-4 rounded-2xl border border-light-outline-variant bg-light-surface-variant/60 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-xs text-light-primary">
                              {t.ticket_number}
                            </span>
                            <span className="text-[11px] font-semibold text-light-on-surface-variant">
                              {new Date(t.created_at).toLocaleDateString()}
                            </span>
                          </div>
                          {renderStatusBadge(t.status)}
                        </div>
                        <p className="text-sm font-extrabold text-light-on-surface">{t.subject}</p>
                        <p className="text-xs font-medium text-light-on-surface-variant">
                          {t.description}
                        </p>
                        {t.admin_reply && (
                          <div className="p-3.5 rounded-xl bg-mint-tint border border-success/25 text-xs font-semibold text-on-success-container">
                            <strong className="block mb-0.5 font-extrabold">Admin Reply:</strong>
                            {t.admin_reply}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
