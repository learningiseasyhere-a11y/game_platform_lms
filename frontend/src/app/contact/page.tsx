import type { Metadata } from "next";
import Link from "next/link";
import { Rocket, Mail, LifeBuoy, ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact | XYZSoftware Interactive Learning Platform",
  description:
    "Contact XYZSoftware support via email or our public Helpdesk for student account, device binding, or subscription assistance.",
  alternates: {
    canonical: "/contact",
  },
};

export default function ContactPage() {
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
            Contact XYZSoftware
          </h1>
          <p className="text-base text-light-on-surface-variant font-semibold">
            Reach out to our team for student onboarding, device reset requests, or billing
            support.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-light-surface border border-light-outline-variant space-y-3">
            <Mail className="w-6 h-6 text-light-primary" />
            <h2 className="text-lg font-extrabold text-light-on-surface">Email Support</h2>
            <p className="text-sm text-light-on-surface-variant">
              For general inquiries, institutional partnerships, or account questions:
            </p>
            <a
              href="mailto:support@xyzsoftware.in"
              className="inline-block text-sm font-extrabold text-light-primary hover:underline"
            >
              support@xyzsoftware.in
            </a>
          </div>

          <div className="p-6 rounded-2xl bg-light-surface border border-light-outline-variant space-y-3">
            <LifeBuoy className="w-6 h-6 text-emerald-600" />
            <h2 className="text-lg font-extrabold text-light-on-surface">Support Helpdesk</h2>
            <p className="text-sm text-light-on-surface-variant">
              Submit a support ticket or track live status anytime—even without logging in.
            </p>
            <Link
              href="/helpdesk"
              className="inline-block text-sm font-extrabold text-light-primary hover:underline"
            >
              Open Helpdesk Portal →
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
