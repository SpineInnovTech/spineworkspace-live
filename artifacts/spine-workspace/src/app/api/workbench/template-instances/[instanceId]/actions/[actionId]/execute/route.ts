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

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ instanceId: string; actionId: string }> }
) {
  const bearer = bearerFromRequestHeaders(request.headers);
  if (!bearer) {
    return NextResponse.json({ error: "authentication_required" }, { status: 401 });
  }

  const { instanceId, actionId } = await params;
  const body = await request.text();

  const response = await (await resolveGatewayFetcher())(
    `${GATEWAY_URL}/api/v1/workbench/template-instances/${encodeURIComponent(instanceId)}/actions/${encodeURIComponent(actionId)}/execute`,
    {
      method: "POST",
      headers: {
        Authorization: bearer,
        "Content-Type": "application/json",
        "x-correlation-id": request.headers.get("x-correlation-id") || getCorrelationId(),
      },
      body,
      cache: "no-store",
    }
  );

  const data = await response.json().catch(() => ({}));
  return NextResponse.json(data, { status: response.status });
}
