import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    {
      error: {
        message:
          "Direct workspace MCP is unavailable. Connect to the governed MCP runtime on Cloudflare.",
        data: { state: "unavailable", owner: "mcp.spineworkspace.com" },
      },
    },
    { status: 503 }
  );
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({ id: null }))) as any;
  return NextResponse.json(
    {
      jsonrpc: "2.0",
      id: body?.id ?? null,
      error: {
        code: -32003,
        message:
          "Direct browser JSON-RPC tool execution is disabled. All MCP execution must pass through the Governed Agent Runtime.",
        data: { state: "unavailable", owner: "mcp.spineworkspace.com" },
      },
    },
    { status: 503 }
  );
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
  });
}
