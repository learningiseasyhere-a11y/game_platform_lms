import type { Metadata } from "next";
import Link from "next/link";
import { Rocket, ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms & Conditions | XYZSoftware Interactive Learning Platform",
  description:
    "Terms and Conditions for using the XYZSoftware Interactive Learning Platform, student accounts, single-device binding, and subscriptions.",
  alternates: {
    canonical: "/terms",
  },
};

export default function TermsPage() {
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
          Terms &amp; Conditions
        </h1>
        <p className="text-sm text-light-on-surface-variant font-semibold">
          Last updated: December 2026
        </p>

        <section className="space-y-3 text-sm text-light-on-surface-variant leading-relaxed">
          <h2 className="text-lg font-extrabold text-light-on-surface">
            1. Account &amp; Single-Device Policy
          </h2>
          <p>
            Student accounts on XYZSoftware (lms.xyzsoftware.in) are licensed for individual student
            use and bound to an authorized study device. If you change your laptop, you can request
            a device reset through our Helpdesk.
          </p>

          <h2 className="text-lg font-extrabold text-light-on-surface">
            2. Free Demo &amp; Subscriptions
          </h2>
          <p>
            Registered students receive free access to Stage 1 demo activities. Full class access
            can be unlocked via Razorpay checkout using applicable coupon or referral discounts.
          </p>

          <h2 className="text-lg font-extrabold text-light-on-surface">3. Acceptable Use</h2>
          <p>
            Users agree not to share credentials, circumvent device security controls, or disrupt
            platform services.
          </p>

          <h2 className="text-lg font-extrabold text-light-on-surface">4. Support &amp; Contact</h2>
          <p>
            For questions regarding these terms, email{" "}
            <a
              href="mailto:support@xyzsoftware.in"
              className="text-light-primary font-bold hover:underline"
            >
              support@xyzsoftware.in
            </a>{" "}
            or visit our{" "}
            <Link href="/helpdesk" className="text-light-primary font-bold hover:underline">
              Helpdesk
            </Link>
            .
          </p>
        </section>
      </main>
    </div>
  );
}
