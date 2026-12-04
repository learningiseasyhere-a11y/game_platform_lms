import type { Metadata } from "next";
import { Geist, Geist_Mono, Nunito, Spline_Sans_Mono } from "next/font/google";
import "./globals.css";
import { DesktopGuard } from "@/components/DesktopGuard";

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
  title: "EduQuest Kids | Interactive Learning Platform",
  description:
    "Interactive game-based learning platform for school students with single-device security, multi-language activities, and instant progress tracking.",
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
        <DesktopGuard>{children}</DesktopGuard>
      </body>
    </html>
  );
}
