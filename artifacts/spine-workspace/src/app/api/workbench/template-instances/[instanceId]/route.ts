import { NextRequest, NextResponse } from "next/server";
import { bearerFromRequestHeaders } from "@/lib/session";
import { getCorrelationId } from "@/lib/trace";
import { resolveGatewayFetcher } from "@/lib/server/gateway-transport";
import { defaultGatewayOrigin } from "@/lib/gateway/default-origin";

export const dynamic = "force-dynamic";

const GATEWAY_URL =
  process.env.IW_GATEWAY_URL ||
  process.env.GATEWAY_URL ||
  process.env.NEXT_PUBLIC_IW_API_URL || defaultGatewayOrigin();

async function proxy(request: NextRequest, path: string, init?: RequestInit) {
  const bearer = bearerFromRequestHeaders(request.headers);
  if (!bearer) {
    return NextResponse.json({ error: "authentication_required" }, { status: 401 });
  }

  const response = await (await resolveGatewayFetcher())(`${GATEWAY_URL}${path}`, {
    ...init,
    headers: {
      Authorization: bearer,
      "Content-Type": "application/json",
      "x-correlation-id": request.headers.get("x-correlation-id") || getCorrelationId(),
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });
  const data = await response.json().catch(() => ({}));
  return NextResponse.json(data, { status: response.status });
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ instanceId: string }> }
) {
  const { instanceId } = await params;
  return proxy(request, `/api/v1/workbench/template-instances/${encodeURIComponent(instanceId)}`);
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ instanceId: string }> }
) {
  const { instanceId } = await params;
  const body = await request.text();
  return proxy(request, `/api/v1/workbench/template-instances/${encodeURIComponent(instanceId)}`, {
    method: "PATCH",
    body,
  });
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ instanceId: string }> }
) {
  const { instanceId } = await params;
  const transition = request.nextUrl.searchParams.get("transition");
  const suffix = transition ? `?transition=${encodeURIComponent(transition)}` : "";
  const body = await request.text();
  return proxy(
    request,
    `/api/v1/workbench/template-instances/${encodeURIComponent(instanceId)}${suffix}`,
    {
      method: "POST",
      body: body || undefined,
    }
  );
}
