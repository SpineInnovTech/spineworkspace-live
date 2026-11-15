/**
 * Twin Proposal — proxies the Gateway's contextual proposer
 * (POST /api/v1/twin/propose) for a bound Work entity.
 *
 * The proposal is Spine-derived: the Gateway resolves the Work, its
 * finding/last execution, and the tenant's activated managed capability
 * routes. The browser supplies only `work_id` — tenant identity, route
 * authority, and governance posture are resolved server-side.
 *
 * Auth: the caller's session credential (iw_session/DS cookie or explicit
 * Authorization) is forwarded as Bearer.
 */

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

export async function POST(request: NextRequest) {
  const bearer = bearerFromRequestHeaders(request.headers);
  if (!bearer) {
    return NextResponse.json({ error: "authentication_required" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as { work_id?: string } | null;
  const workId = typeof body?.work_id === "string" ? body.work_id.trim() : "";
  if (!workId) {
    return NextResponse.json({ error: "work_id required" }, { status: 400 });
  }

  try {
    const response = await (await resolveGatewayFetcher())(`${GATEWAY_URL}/api/v1/twin/propose`, {
      method: "POST",
      headers: {
        Authorization: bearer,
        "Content-Type": "application/json",
        "x-correlation-id": request.headers.get("x-correlation-id") || getCorrelationId(),
      },
      body: JSON.stringify({ work_id: workId }),
      cache: "no-store",
    });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("[Twin Proposal Proxy] Error:", error);
    return NextResponse.json({ error: "twin_proposal_unavailable" }, { status: 502 });
  }
}
