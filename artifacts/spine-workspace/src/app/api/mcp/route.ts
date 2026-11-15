import { NextResponse } from "next/server";

const MCP_GATEWAY_URL =
  process.env.MCP_GATEWAY_URL ||
  process.env.NEXT_PUBLIC_MCP_GATEWAY_URL ||
  "https://mcp.spineworkspace.com/mcp";

function extractForwardHeaders(request?: Request): Record<string, string> {
  if (!request?.headers) return {};
  const h: Record<string, string> = {};
  const forwardKeys = [
    "authorization",
    "content-type",
    "mcp-protocol-version",
    "x-tenant-id",
    "x-organization-id",
    "x-client-id",
    "x-account-id",
    "x-work-id",
  ];
  for (const key of forwardKeys) {
    const val = request.headers.get(key);
    if (val) h[key] = val;
  }
  return h;
}

export async function GET(request?: Request) {
  try {
    const res = await fetch(MCP_GATEWAY_URL, {
      method: "GET",
      headers: extractForwardHeaders(request),
    });
    const data = await res.json().catch(() => null);
    return NextResponse.json(
      data ?? {
        status: res.statusText,
        spinenetworkMCP: {
          endpoint: MCP_GATEWAY_URL,
          requiredScopeHeaders: ["x-tenant-id", "x-organization-id", "x-client-id"],
          optionalScopeHeaders: ["x-account-id", "x-work-id"],
        },
      },
      { status: res.status }
    );
  } catch {
    return NextResponse.json(
      {
        error: {
          message: "Governed MCP Gateway currently unreachable. Check https://mcp.spineworkspace.com",
          data: {
            state: "degraded",
            owner: "mcp.spineworkspace.com",
            requiredScopeHeaders: ["x-tenant-id", "x-organization-id", "x-client-id"],
            optionalScopeHeaders: ["x-account-id", "x-work-id"],
          },
        },
      },
      { status: 502 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.text();
    const res = await fetch(MCP_GATEWAY_URL, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...extractForwardHeaders(request),
      },
      body,
    });
    const data = await res.json().catch(() => null);
    return NextResponse.json(data ?? {}, { status: res.status });
  } catch {
    return NextResponse.json(
      {
        jsonrpc: "2.0",
        id: null,
        error: {
          code: -32603,
          message: "Governed MCP Gateway unreachable at https://mcp.spineworkspace.com/mcp",
        },
      },
      { status: 502 }
    );
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers":
        "Authorization, Content-Type, Mcp-Session-Id, MCP-Protocol-Version, x-tenant-id, x-organization-id, x-client-id, x-account-id, x-work-id",
    },
  });
}
