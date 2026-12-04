import { BACKEND_BASE_URL } from "@/lib/api";

export function buildActivityIframeUrl(
  rawPlayUrl: string | null | undefined,
  params: {
    checkpoint: number;
    demoLimit: number;
    isSubscribed: boolean;
    lang?: string | null;
    isPreview?: boolean;
  }
): string | null {
  if (!rawPlayUrl) return null;
  const base =
    rawPlayUrl.startsWith("http://") || rawPlayUrl.startsWith("https://")
      ? rawPlayUrl
      : `${BACKEND_BASE_URL}${rawPlayUrl}`;
  const sep = base.includes("?") ? "&" : "?";
  const qs = new URLSearchParams({
    isSubscribed: params.isSubscribed ? "1" : "0",
    checkpoint: String(params.checkpoint),
    demoLimit: String(params.demoLimit),
  });
  if (params.lang) qs.set("lang", params.lang);
  if (params.isPreview) qs.set("preview", "1");
  return `${base}${sep}${qs.toString()}`;
}

export function getSafeOrigin(url: string | null): string | null {
  if (!url || typeof window === "undefined") return null;
  try {
    return new URL(url, window.location.origin).origin;
  } catch {
    return null;
  }
}

export interface ProfileFormState {
  fullName: string;
  mobileNumber: string;
  schoolName: string;
  city: string;
  state: string;
}
