import type { Metadata } from "next";
import Link from "next/link";
import { Rocket, ShieldCheck, Globe, Trophy, ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "About | XYZSoftware Interactive Learning Platform",
  description:
    "Learn about XYZSoftware, our interactive game-based learning platform for school students, multi-language activities, and single-device security.",
  alternates: {
    canonical: "/about",
  },
};

export default function AboutPage() {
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

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-12 space-y-8">
        <div className="space-y-3">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-light-on-surface">
            About XYZSoftware
          </h1>
          <p className="text-base text-light-on-surface-variant font-semibold leading-relaxed">
            XYZSoftware builds interactive, game-based learning experiences for school students. Our
            platform pairs curriculum-aligned activities with automatic checkpoint progress tracking,
            multi-language support, and single-device account security.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="p-6 rounded-2xl bg-light-surface border border-light-outline-variant space-y-2">
            <Trophy className="w-6 h-6 text-light-primary" />
            <h2 className="text-lg font-extrabold text-light-on-surface">Free Stage 1 Demo</h2>
            <p className="text-sm text-light-on-surface-variant">
              Students can explore Stage 1 activities immediately after registration before unlocking
              full class access.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-light-surface border border-light-outline-variant space-y-2">
            <Globe className="w-6 h-6 text-sky-600" />
            <h2 className="text-lg font-extrabold text-light-on-surface">Multi-Language Support</h2>
            <p className="text-sm text-light-on-surface-variant">
              Learners can switch supported languages directly inside the interactive game player.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-light-surface border border-light-outline-variant space-y-2">
            <ShieldCheck className="w-6 h-6 text-emerald-600" />
            <h2 className="text-lg font-extrabold text-light-on-surface">Device Security</h2>
            <p className="text-sm text-light-on-surface-variant">
              Single-device binding protects student accounts while our Helpdesk assists with
              authorized device transfers.
            </p>
          </div>
        </div>

        <div className="pt-4 flex flex-wrap gap-4 text-sm font-bold">
          <Link href="/contact" className="text-light-primary hover:underline">
            Contact Us
          </Link>
          <Link href="/terms" className="text-light-primary hover:underline">
            Terms &amp; Conditions
          </Link>
          <Link href="/privacy" className="text-light-primary hover:underline">
            Privacy Policy
          </Link>
          <Link href="/helpdesk" className="text-light-primary hover:underline">
            Support Helpdesk
          </Link>
        </div>
      </main>
    </div>
  );
}
