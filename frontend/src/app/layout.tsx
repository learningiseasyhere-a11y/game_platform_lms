import type { Metadata } from "next";
import { Geist, Geist_Mono, Nunito, Spline_Sans_Mono } from "next/font/google";
import "./globals.css";
import { DesktopGuard } from "@/components/DesktopGuard";
import { WebMcpProvider } from "@/components/WebMcpProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const nunito = Nunito({
  variable: "--font-nunito",
  weight: ["500", "600", "700", "800"],
  subsets: ["latin"],
});

const splineMono = Spline_Sans_Mono({
  variable: "--font-spline-mono",
  weight: ["500", "600", "700"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://lms.xyzsoftware.in"),
  title: "XYZSoftware | Interactive Learning Platform",
  description:
    "Interactive game-based learning platform for school students with single-device security, multi-language activities, and instant progress tracking.",
  alternates: {
    canonical: "/",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://lms.xyzsoftware.in/#organization",
      name: "XYZSoftware",
      url: "https://lms.xyzsoftware.in",
      email: "support@xyzsoftware.in",
      description:
        "Interactive game-based learning platform for school students with single-device security, multi-language activities, and instant progress tracking.",
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: "support@xyzsoftware.in",
        url: "https://lms.xyzsoftware.in/contact",
        availableLanguage: ["English", "Hindi"],
      },
      sameAs: [
        "https://xyzsoftware.in",
        "https://github.com/learningiseasyhere-ally/game_platform_lms",
        "https://www.linkedin.com/company/xyzsoftware",
      ],
    },
    {
      "@type": "WebSite",
      "@id": "https://lms.xyzsoftware.in/#website",
      url: "https://lms.xyzsoftware.in",
      name: "XYZSoftware Interactive Learning Platform",
      publisher: {
        "@id": "https://lms.xyzsoftware.in/#organization",
      },
    },
    {
      "@type": "WebApplication",
      "@id": "https://lms.xyzsoftware.in/#app",
      name: "XYZSoftware LMS",
      url: "https://lms.xyzsoftware.in",
      applicationCategory: "EducationalApplication",
      operatingSystem: "Web",
      provider: {
        "@id": "https://lms.xyzsoftware.in/#organization",
      },
    },
    {
      "@type": "WebPage",
      "@id": "https://lms.xyzsoftware.in/#webpage",
      url: "https://lms.xyzsoftware.in",
      name: "XYZSoftware | Interactive Learning Platform",
      description:
        "Interactive game-based learning platform for school students with single-device security, multi-language activities, and instant progress tracking.",
      isPartOf: {
        "@id": "https://lms.xyzsoftware.in/#website",
      },
      about: {
        "@id": "https://lms.xyzsoftware.in/#organization",
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${nunito.variable} ${splineMono.variable} ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-light-background text-light-on-background font-body selection:bg-light-primary selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <WebMcpProvider />
        <DesktopGuard>{children}</DesktopGuard>
      </body>
    </html>
  );
}
