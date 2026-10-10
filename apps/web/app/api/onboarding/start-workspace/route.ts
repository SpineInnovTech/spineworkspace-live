/**
 * Start a workspace for the signed-in person.
 * The tenant id is decided by the gateway from the session, not by the browser.
 */

import { NextRequest, NextResponse } from "next/server";
import { bearerFromRequestHeaders } from "@/lib/session";
import { workspaceEntryPath } from "@/lib/auth/session-identity";
import { resolveGatewayFetcher } from "@/lib/server/gateway-transport";

export const runtime = "nodejs";

function gatewayOrigin(): string {
  return (
    process.env.IW_GATEWAY_URL ||
    process.env.GATEWAY_URL ||
    process.env.NEXT_PUBLIC_IW_API_URL ||
    "https://gateway.spineworkspace.com"
  );
}

export async function POST(request: NextRequest) {
  const bearer = bearerFromRequestHeaders(request.headers);
  if (!bearer) {
    return NextResponse.json({ error: "authentication_required" }, { status: 401 });
  }
  const next = workspaceEntryPath(request.nextUrl.searchParams.get("next"));
  try {
    const response = await (await resolveGatewayFetcher())(`${gatewayOrigin()}/api/v1/onboarding/workspace`, {
      method: "POST",
      headers: {
        Authorization: bearer,
        "Content-Type": "application/json",
      },
      body: "{}",
      signal: AbortSignal.timeout(8000),
    });
    const body = (await response.json().catch(() => null)) as { tenant_id?: string; error?: string } | null;
    if (!response.ok || !body?.tenant_id) {
      return NextResponse.json(
        { error: body?.error || "workspace_not_started", next },
        { status: response.status || 502 }
      );
    }
    return NextResponse.json({ tenantId: body.tenant_id, next }, { status: response.status });
  } catch {
    return NextResponse.json({ error: "workspace_unavailable", next }, { status: 503 });
  }
}
