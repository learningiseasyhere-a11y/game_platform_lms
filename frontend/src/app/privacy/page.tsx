import type { Metadata } from "next";
import Link from "next/link";
import { Rocket, ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy | XYZSoftware Interactive Learning Platform",
  description:
    "Privacy Policy describing how XYZSoftware collects, uses, and protects student account and learning progress data.",
  alternates: {
    canonical: "/privacy",
  },
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-light-background text-light-on-background flex flex-col font-body">
      <header className="border-b border-light-outline-variant bg-light-surface">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-light-primary text-white flex items-center justify-center">
              <Rocket className="w-4 h-4" />
            </div>
            <span className="font-extrabold text-light-on-surface text-base">XYZSoftware</span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-light-primary hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Home
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-12 space-y-6">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-light-on-surface">
          Privacy Policy
        </h1>
        <p className="text-sm text-light-on-surface-variant font-semibold">
          Last updated: December 2026
        </p>

        <section className="space-y-3 text-sm text-light-on-surface-variant leading-relaxed">
          <h2 className="text-lg font-extrabold text-light-on-surface">1. Information We Collect</h2>
          <p>
            We collect student profile details (name, email, mobile number, class, school, city,
            state), learning checkpoint progress, and authorized device identifiers solely to operate
            the learning platform and protect student accounts.
          </p>

          <h2 className="text-lg font-extrabold text-light-on-surface">2. How We Use Data</h2>
          <p>
            Data is used to deliver class-appropriate activities, save learning progress, process
            subscriptions, and respond to support requests. We do not sell student personal data.
          </p>

          <h2 className="text-lg font-extrabold text-light-on-surface">3. Contact</h2>
          <p>
            For privacy inquiries, contact{" "}
            <a
              href="mailto:support@xyzsoftware.in"
              className="text-light-primary font-bold hover:underline"
            >
              support@xyzsoftware.in
            </a>
            .
          </p>
        </section>
      </main>
    </div>
  );
}
