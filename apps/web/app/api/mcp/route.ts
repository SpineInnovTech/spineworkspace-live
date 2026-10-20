import { NextResponse } from "next/server";

const MCP_GATEWAY_URL =
  process.env.MCP_GATEWAY_URL ||
  process.env.NEXT_PUBLIC_MCP_GATEWAY_URL ||
  "https://mcp-gateway.spineworkspace.com/mcp";

export async function GET(request?: Request) {
  try {
    const res = await fetch(MCP_GATEWAY_URL, {
      method: "GET",
      headers: {
        ...(request?.headers?.get("authorization") ? { authorization: request.headers.get("authorization")! } : {}),
        ...(request?.headers?.get("content-type") ? { "content-type": request.headers.get("content-type")! } : {}),
      },
    });
    const data = await res.json().catch(() => null);
    return NextResponse.json(data ?? { status: res.statusText }, { status: res.status });
  } catch {
    return NextResponse.json(
      {
        error: {
          message: "Governed MCP Gateway currently unreachable. Check https://mcp-gateway.spineworkspace.com",
          data: { state: "degraded", owner: "mcp-gateway.spineworkspace.com" },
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
        ...(request.headers.get("authorization") ? { authorization: request.headers.get("authorization")! } : {}),
        ...(request.headers.get("mcp-protocol-version") ? { "mcp-protocol-version": request.headers.get("mcp-protocol-version")! } : {}),
        ...(request.headers.get("x-account-id") ? { "x-account-id": request.headers.get("x-account-id")! } : {}),
        ...(request.headers.get("x-work-id") ? { "x-work-id": request.headers.get("x-work-id")! } : {}),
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
          message: "Governed MCP Gateway unreachable at https://mcp-gateway.spineworkspace.com/mcp",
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
        "Authorization, Content-Type, Mcp-Session-Id, MCP-Protocol-Version, x-account-id, x-work-id",
    },
  });
}
