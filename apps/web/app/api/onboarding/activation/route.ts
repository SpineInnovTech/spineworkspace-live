/**
 * Agent Activation & Configuration Fabric (ADR-2026-11-02-01).
 *
 *   POST /api/onboarding/activation → role-authorize agents, then persist via Gateway
 *   GET  /api/onboarding/activation → current activation for the session's workspace
 *
 * Agents are limited to the role-resolved fleet; core system agents are always
 * included. Tenant and workspace scope are resolved by the Gateway from the
 * session, never from this body.
 */

import { NextRequest, NextResponse } from "next/server";
import { resolveAgentsForRole } from "@/lib/agents/role-agent-resolver";
import { gatewayFetchJson, requireMarketplaceBffAuth } from "@/lib/marketplace/gateway-bff";

export const runtime = "nodejs";

export interface ActivationRecord {
  activationId: string;
  version: number;
  status: "active";
  contentHash: string;
  config: {
    governancePosture: string;
    projectionDepth: string;
    agents: string[];
    memory: {
      personalMemory: boolean;
      workingMemoryRetentionDays: number;
      organizationalPromotion: { mode: "review_required"; approver: string };
    };
  };
  createdAt: string;
}

interface ActivationRequest {
  role?: string;
  governancePosture?: string;
  projectionDepth?: string;
  agents?: unknown;
  memory?: {
    personalMemory?: unknown;
    workingMemoryRetentionDays?: unknown;
    promotionApprover?: unknown;
  };
}

export async function GET(request: NextRequest) {
  const auth = await requireMarketplaceBffAuth(request);
  if (!auth.ok || !auth.bearer) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status ?? 401 });
  }
  const result = await gatewayFetchJson<{ record: ActivationRecord }>(
    auth.bearer,
    auth.tenantId,
    "/api/v1/onboarding/activation",
    { method: "GET", cache: "no-store" }
  );
  if (!result.ok || !result.data?.record) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  }
  return NextResponse.json({ ok: true, record: result.data.record });
}

export async function POST(request: NextRequest) {
  const auth = await requireMarketplaceBffAuth(request);
  if (!auth.ok || !auth.bearer) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status ?? 401 });
  }

  const body = (await request.json().catch(() => null)) as ActivationRequest | null;
  const fleet = resolveAgentsForRole(body?.role ?? null);
  const allowed = new Set(fleet.map((agent) => agent.id));
  const core = fleet.filter((agent) => agent.category === "core").map((agent) => agent.id);

  const requested = Array.isArray(body?.agents)
    ? body.agents.filter((id): id is string => typeof id === "string")
    : [];
  const unauthorized = requested.filter((id) => !allowed.has(id));
  if (unauthorized.length > 0) {
    return NextResponse.json(
      { ok: false, error: "agents_not_authorized_for_role", unauthorized },
      { status: 403 }
    );
  }

  const config = {
    governancePosture: body?.governancePosture,
    projectionDepth: body?.projectionDepth,
    agents: [...new Set([...core, ...requested])],
    memory: {
      personalMemory: body?.memory?.personalMemory,
      workingMemoryRetentionDays: body?.memory?.workingMemoryRetentionDays,
      organizationalPromotion: {
        mode: "review_required",
        approver: body?.memory?.promotionApprover,
      },
    },
  };

  const result = await gatewayFetchJson<{
    idempotent?: boolean;
    record?: ActivationRecord;
    issues?: string[];
  }>(auth.bearer, auth.tenantId, "/api/v1/onboarding/activation", {
    method: "POST",
    body: JSON.stringify({ config }),
  });

  if (!result.ok || !result.data?.record) {
    return NextResponse.json(
      { ok: false, error: result.error ?? "activation_not_saved", issues: result.data?.issues },
      { status: result.ok ? 502 : result.status }
    );
  }
  return NextResponse.json({
    ok: true,
    idempotent: result.data.idempotent === true,
    record: result.data.record,
  });
}
