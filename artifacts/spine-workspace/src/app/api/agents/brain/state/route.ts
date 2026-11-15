/**
 * GET /api/agents/brain/state — TenantBrainDO snapshot (executions, approvals, signals).
 */

import { NextRequest, NextResponse } from "next/server";

import { fetchTenantBrainState } from "@/lib/agents/agent-durable-gateway";
import { resolveSessionPrincipal } from "@/lib/gateway/session-principal";
import { bearerFromRequestHeaders } from "@/lib/session";
import { getCorrelationId } from "@/lib/trace";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const bearer = bearerFromRequestHeaders(request.headers);
  if (!bearer) {
    return NextResponse.json({ error: "authentication_required" }, { status: 401 });
  }

  const correlationId = request.headers.get("x-correlation-id") || getCorrelationId();
  const principal = await resolveSessionPrincipal(bearer, correlationId);
  if (!principal) {
    return NextResponse.json({ error: "principal_unresolved" }, { status: 401 });
  }

  const brain = await fetchTenantBrainState({
    bearer,
    tenantId: principal.tenantId,
    userId: principal.userId,
    correlationId,
  });

  if (!brain.ok) {
    return NextResponse.json(
      { error: "tenant_brain_unavailable", status: brain.status },
      { status: brain.status === 502 ? 502 : 503 }
    );
  }

  return NextResponse.json({ source: "tenant_brain_do", state: brain.state });
}
