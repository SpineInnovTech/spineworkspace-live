import { selectedTenantHint } from "@/lib/auth/tenant-selection";
import { NextRequest, NextResponse } from "next/server";
import { bearerFromRequestHeaders } from "@/lib/session";
import { resolveGatewayFetcher } from "@/lib/server/gateway-transport";

function gatewayOrigin(): string {
  return (
    process.env.IW_GATEWAY_URL ||
    process.env.GATEWAY_URL ||
    process.env.NEXT_PUBLIC_IW_API_URL ||
    "http://localhost:8786"
  );
}

type RouteContext = { params: Promise<{ path: string[] }> };

async function forwardToGateway(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  const subPath = path.join("/");
  const authorization = bearerFromRequestHeaders(request.headers);

  const target = new URL(`${gatewayOrigin()}/api/v1/workbench/${subPath}`);
  request.nextUrl.searchParams.forEach((value, key) => {
    target.searchParams.set(key, value);
  });

  const headers: Record<string, string> = {
    "Content-Type": request.headers.get("content-type") ?? "application/json",
    ...(authorization ? { Authorization: authorization } : {}),
  };
  const tenant = authorization ? await selectedTenantHint(request.headers, authorization) : null;
  if (tenant) headers["x-tenant-id"] = tenant;
  const correlationId = request.headers.get("x-correlation-id");
  if (correlationId) headers["x-correlation-id"] = correlationId;

  let body: string | undefined;
  if (request.method !== "GET" && request.method !== "HEAD") {
    body = await request.text();
  }

  const gatewayRes = await (await resolveGatewayFetcher(undefined, { tenantSelection: false }))(target.toString(), {
    method: request.method,
    headers,
    body,
    signal: AbortSignal.timeout(30_000),
  });

  const text = await gatewayRes.text();
  let payload: unknown = {};
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = { message: text };
    }
  }

  if (gatewayRes.status === 401 || gatewayRes.status === 403) {
    return NextResponse.json({ error: "projection_not_authorized" }, { status: gatewayRes.status, headers: { "Cache-Control": "private, no-store" } });
  }

  return NextResponse.json(payload, { status: gatewayRes.status, headers: { "Cache-Control": "private, no-store" } });
}

export async function GET(request: NextRequest, context: RouteContext) {
  return forwardToGateway(request, context);
}

export async function POST(request: NextRequest, context: RouteContext) {
  return forwardToGateway(request, context);
}

export async function PUT(request: NextRequest, context: RouteContext) {
  return forwardToGateway(request, context);
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  return forwardToGateway(request, context);
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  return forwardToGateway(request, context);
}
