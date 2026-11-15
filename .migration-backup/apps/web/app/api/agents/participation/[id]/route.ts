/**
 * GET /api/agents/participation/:id — TenantBrainDO participation run (resume / audit).
 */

import { NextRequest, NextResponse } from "next/server";

import { fetchAgentParticipationFromBrain } from "@/lib/agents/agent-durable-gateway";
import { verifyParticipationForSession } from "@/lib/agents/agent-staging-authority";
import { resolveSessionPrincipal } from "@/lib/gateway/session-principal";
import { bearerFromRequestHeaders } from "@/lib/session";
import { getCorrelationId } from "@/lib/trace";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, context: RouteContext) {
  const bearer = bearerFromRequestHeaders(request.headers);
  if (!bearer) {
    return NextResponse.json({ error: "authentication_required" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!id?.trim()) {
    return NextResponse.json({ error: "participation_id_required" }, { status: 400 });
  }

  const correlationId = request.headers.get("x-correlation-id") || getCorrelationId();
  const principal = await resolveSessionPrincipal(bearer, correlationId);
  if (!principal) {
    return NextResponse.json({ error: "principal_unresolved" }, { status: 401 });
  }

  const authorized = await verifyParticipationForSession({
    bearer,
    tenantId: principal.tenantId,
    userId: principal.userId,
    correlationId,
    participationId: id.trim(),
  });

  if (!authorized.ok) {
    return NextResponse.json({ error: authorized.error }, { status: authorized.status });
  }

  const loaded = await fetchAgentParticipationFromBrain({
    bearer,
    tenantId: principal.tenantId,
    userId: principal.userId,
    correlationId,
    participationId: id.trim(),
  });

  if (!loaded.ok) {
    return NextResponse.json(
      { error: "participation_unavailable", status: loaded.status },
      { status: loaded.status === 404 ? 404 : loaded.status === 502 ? 502 : 503 }
    );
  }

  return NextResponse.json({ source: "tenant_brain_do", participation: loaded.record });
}
