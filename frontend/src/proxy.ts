import { NextRequest, NextResponse } from "next/server";
import { getMarkdownForPath } from "@/lib/markdownPages";

export function proxy(request: NextRequest) {
  const method = request.method.toUpperCase();
  if (method !== "GET" && method !== "HEAD") {
    return NextResponse.next();
  }

  const accept = request.headers.get("accept") || "";
  if (!accept.toLowerCase().includes("text/markdown")) {
    return NextResponse.next();
  }

  const markdown = getMarkdownForPath(request.nextUrl.pathname);
  if (!markdown) {
    return NextResponse.next();
  }

  return new NextResponse(method === "HEAD" ? null : markdown, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      Vary: "Accept",
      "Cache-Control": "public, max-age=300",
    },
  });
}

export const config = {
  matcher: ["/", "/about", "/contact", "/terms", "/privacy", "/helpdesk", "/login", "/register"],
};
