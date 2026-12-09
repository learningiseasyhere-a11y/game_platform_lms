"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

interface ModelContextTool {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (args: Record<string, unknown>) => Promise<unknown> | unknown;
}

interface NavigatorWithModelContext extends Navigator {
  modelContext?: {
    registerTool?: (tool: ModelContextTool) => void;
    unregisterTool?: (name: string) => void;
  };
}

const ROUTE_MAP: Record<string, string> = {
  home: "/",
  about: "/about",
  contact: "/contact",
  terms: "/terms",
  privacy: "/privacy",
  helpdesk: "/helpdesk",
  login: "/login",
  register: "/register",
};

export function WebMcpProvider() {
  const router = useRouter();

  useEffect(() => {
    const nav = typeof navigator !== "undefined" ? (navigator as NavigatorWithModelContext) : null;
    const modelContext = nav?.modelContext;
    const registerTool = modelContext?.registerTool;
    if (!modelContext || typeof registerTool !== "function") {
      return;
    }

    const tools: ModelContextTool[] = [
      {
        name: "get_platform_info",
        description:
          "Get overview, key features, and public page URLs for the XYZSoftware Interactive Learning Platform.",
        inputSchema: {
          type: "object",
          properties: {},
        },
        execute: async () => ({
          name: "XYZSoftware Interactive Learning Platform",
          url: "https://lms.xyzsoftware.in",
          features: [
            "Free Stage 1 demo activities",
            "Multi-language interactive game player",
            "Automatic checkpoint progress syncing",
            "Single-device student account security",
            "Public Helpdesk support",
          ],
          pages: {
            home: "https://lms.xyzsoftware.in/",
            about: "https://lms.xyzsoftware.in/about",
            contact: "https://lms.xyzsoftware.in/contact",
            terms: "https://lms.xyzsoftware.in/terms",
            privacy: "https://lms.xyzsoftware.in/privacy",
            helpdesk: "https://lms.xyzsoftware.in/helpdesk",
            login: "https://lms.xyzsoftware.in/login",
            register: "https://lms.xyzsoftware.in/register",
          },
        }),
      },
      {
        name: "navigate_to_page",
        description:
          "Navigate the browser to a public page on XYZSoftware LMS (home, about, contact, terms, privacy, helpdesk, login, register).",
        inputSchema: {
          type: "object",
          properties: {
            page: {
              type: "string",
              enum: Object.keys(ROUTE_MAP),
              description: "Target page identifier to navigate to.",
            },
          },
          required: ["page"],
        },
        execute: async (args) => {
          const pageKey = typeof args?.page === "string" ? args.page : "home";
          const targetPath = ROUTE_MAP[pageKey] ?? "/";
          router.push(targetPath);
          return { navigatedTo: targetPath };
        },
      },
      {
        name: "get_support_contact",
        description: "Get official XYZSoftware support email and Helpdesk URL.",
        inputSchema: {
          type: "object",
          properties: {},
        },
        execute: async () => ({
          email: "support@xyzsoftware.in",
          contactUrl: "https://lms.xyzsoftware.in/contact",
          helpdeskUrl: "https://lms.xyzsoftware.in/helpdesk",
        }),
      },
    ];

    for (const tool of tools) {
      try {
        registerTool.call(modelContext, tool);
      } catch {
        // Ignore duplicate registration or browser-specific modelContext errors
      }
    }
  }, [router]);

  return null;
}
