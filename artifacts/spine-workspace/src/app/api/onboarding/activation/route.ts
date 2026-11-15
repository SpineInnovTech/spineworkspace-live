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
import { CORE_AGENT_IDS } from "@spineworkspace/workbench-config";
import { gatewayFetchJson, requireMarketplaceBffAuth } from "@/lib/marketplace/gateway-bff";

export const runtime = "nodejs";

export interface ActivationRecord {
  activationId: string;
  version: number;
  status: "active" | "configured";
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
  const result = await gatewayFetchJson<{ record: ActivationRecord; candidate?: ActivationRecord }>(
    auth.bearer,
    auth.tenantId,
    "/api/v1/onboarding/activation",
    { method: "GET", cache: "no-store" }
  );
  if (!result.ok || !result.data?.record) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  }
  return NextResponse.json({
    ok: true,
    record: result.data.record,
    ...(result.data.candidate ? { candidate: result.data.candidate } : {}),
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireMarketplaceBffAuth(request);
  if (!auth.ok || !auth.bearer) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status ?? 401 });
  }

  const body = (await request.json().catch(() => null)) as ActivationRequest | null;
  // The Gateway authorizes agents against the verified work profile and adds
  // core agents; a role sent from the browser carries no authority here.
  const requested = Array.isArray(body?.agents)
    ? body.agents.filter((id): id is string => typeof id === "string")
    : [];

  const config = {
    governancePosture: body?.governancePosture,
    projectionDepth: body?.projectionDepth,
    agents: [...new Set([...CORE_AGENT_IDS, ...requested])],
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
    unauthorized?: string[];
  }>(auth.bearer, auth.tenantId, "/api/v1/onboarding/activation", {
    method: "POST",
    body: JSON.stringify({ config }),
  });

  if (!result.ok || !result.data?.record) {
    return NextResponse.json(
      {
        ok: false,
        error: result.error ?? "activation_not_saved",
        issues: result.data?.issues,
        unauthorized: result.data?.unauthorized,
      },
      { status: result.ok ? 502 : result.status }
    );
  }
  return NextResponse.json({
    ok: true,
    idempotent: result.data.idempotent === true,
    record: result.data.record,
  });
}
