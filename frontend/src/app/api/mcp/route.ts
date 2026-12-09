import { NextRequest, NextResponse } from "next/server";

const SERVER_INFO = {
  name: "xyzsoftware-lms",
  version: "1.0.0",
};

const TOOLS = [
  {
    name: "get_platform_info",
    description:
      "Get overview, features, and public URLs for the XYZSoftware Interactive Learning Platform.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
  {
    name: "get_support_contact",
    description:
      "Get official customer support contact email and helpdesk links for XYZSoftware LMS.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
];

export async function GET() {
  return NextResponse.json({
    serverInfo: SERVER_INFO,
    protocolVersion: "2025-03-26",
    capabilities: { tools: { listChanged: false } },
    tools: TOOLS,
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const id = body?.id ?? null;
    const method = body?.method;

    if (method === "initialize") {
      return NextResponse.json({
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: "2025-03-26",
          capabilities: { tools: { listChanged: false } },
          serverInfo: SERVER_INFO,
        },
      });
    }

    if (method === "tools/list") {
      return NextResponse.json({
        jsonrpc: "2.0",
        id,
        result: { tools: TOOLS },
      });
    }

    if (method === "tools/call") {
      const toolName = body?.params?.name;
      if (toolName === "get_platform_info") {
        return NextResponse.json({
          jsonrpc: "2.0",
          id,
          result: {
            content: [
              {
                type: "text",
                text: JSON.stringify({
                  name: "XYZSoftware Interactive Learning Platform",
                  url: "https://lms.xyzsoftware.in",
                  features: [
                    "Free Stage 1 demo",
                    "Multi-language interactive activities",
                    "Automatic checkpoint progress tracking",
                    "Single-device security",
                    "Public helpdesk support",
                  ],
                  pages: {
                    home: "https://lms.xyzsoftware.in/",
                    about: "https://lms.xyzsoftware.in/about",
                    contact: "https://lms.xyzsoftware.in/contact",
                    terms: "https://lms.xyzsoftware.in/terms",
                    privacy: "https://lms.xyzsoftware.in/privacy",
                    helpdesk: "https://lms.xyzsoftware.in/helpdesk",
                  },
                }),
              },
            ],
          },
        });
      }

      if (toolName === "get_support_contact") {
        return NextResponse.json({
          jsonrpc: "2.0",
          id,
          result: {
            content: [
              {
                type: "text",
                text: JSON.stringify({
                  email: "support@xyzsoftware.in",
                  contactPage: "https://lms.xyzsoftware.in/contact",
                  helpdeskPage: "https://lms.xyzsoftware.in/helpdesk",
                }),
              },
            ],
          },
        });
      }

      return NextResponse.json(
        {
          jsonrpc: "2.0",
          id,
          error: { code: -32601, message: `Unknown tool: ${String(toolName)}` },
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        jsonrpc: "2.0",
        id,
        error: { code: -32601, message: `Method not found: ${String(method)}` },
      },
      { status: 400 }
    );
  } catch {
    return NextResponse.json(
      {
        jsonrpc: "2.0",
        id: null,
        error: { code: -32700, message: "Parse error" },
      },
      { status: 400 }
    );
  }
}
