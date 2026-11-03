/**
 * Proxies agent participation state to iw-agent-runtime Durable Objects via Gateway.
 *
 * TenantBrainDO — tenant-scoped executions, approvals, participation runs.
 * TwinAgent DO — per tenant+user (named `${tenantId}_${userId}`).
 */

import type { AgentParticipationRecord } from "@/components/iw/contracts/agent-work-contract";
import { resolveGatewayFetcher } from "@/lib/server/gateway-transport";
import { defaultGatewayOrigin } from "@/lib/gateway/default-origin";

const GATEWAY_URL =
  process.env.IW_GATEWAY_URL ||
  process.env.GATEWAY_URL ||
  process.env.NEXT_PUBLIC_IW_API_URL || defaultGatewayOrigin();

export type DurableObjectAnchors = {
  tenantBrainNamespace: "TENANT_BRAIN";
  tenantBrainInstanceKey: string;
  twinAgentNamespace: "TWIN_AGENT";
  twinAgentInstanceKey: string;
  participationId: string;
};

function authHeaders(input: {
  bearer: string;
  tenantId: string;
  userId: string;
  correlationId: string;
}): HeadersInit {
  const token = input.bearer.startsWith("Bearer ") ? input.bearer : `Bearer ${input.bearer}`;
  return {
    Authorization: token,
    "Content-Type": "application/json",
    "x-tenant-id": input.tenantId,
    "x-user-id": input.userId,
    "x-correlation-id": input.correlationId,
  };
}

export function buildDurableObjectAnchors(
  tenantId: string,
  userId: string,
  participationId: string
): DurableObjectAnchors {
  return {
    tenantBrainNamespace: "TENANT_BRAIN",
    tenantBrainInstanceKey: tenantId,
    twinAgentNamespace: "TWIN_AGENT",
    twinAgentInstanceKey: `${tenantId}_${userId}`,
    participationId,
  };
}

export async function registerAgentParticipationInBrain(input: {
  bearer: string;
  tenantId: string;
  userId: string;
  correlationId: string;
  participation: AgentParticipationRecord;
  anchors: DurableObjectAnchors;
}): Promise<{ ok: boolean; status: number; body?: unknown }> {
  try {
    const res = await (await resolveGatewayFetcher())(`${GATEWAY_URL}/api/v1/cognitive/brain/participation`, {
      method: "POST",
      headers: authHeaders(input),
      body: JSON.stringify({
        participation: input.participation,
        durable_objects: input.anchors,
      }),
      cache: "no-store",
    });
    const body = await res.json().catch(() => null);
    return { ok: res.ok, status: res.status, body };
  } catch {
    return { ok: false, status: 502 };
  }
}

export async function registerExecutionInBrain(input: {
  bearer: string;
  tenantId: string;
  userId: string;
  correlationId: string;
  execution: {
    id: string;
    proposal_id?: string;
    title: string;
    action_type: string;
  };
}): Promise<{ ok: boolean; status: number }> {
  try {
    const res = await (await resolveGatewayFetcher())(`${GATEWAY_URL}/api/v1/cognitive/brain/execution`, {
      method: "POST",
      headers: authHeaders(input),
      body: JSON.stringify(input.execution),
      cache: "no-store",
    });
    return { ok: res.ok, status: res.status };
  } catch {
    return { ok: false, status: 502 };
  }
}

export async function registerApprovalInBrain(input: {
  bearer: string;
  tenantId: string;
  userId: string;
  correlationId: string;
  approval: {
    proposal_id: string;
    title: string;
    summary: string;
    confidence: number;
  };
}): Promise<{ ok: boolean; status: number; approvalId?: string }> {
  try {
    const res = await (await resolveGatewayFetcher())(`${GATEWAY_URL}/api/v1/cognitive/brain/approval`, {
      method: "POST",
      headers: authHeaders(input),
      body: JSON.stringify(input.approval),
      cache: "no-store",
    });
    const body = (await res.json().catch(() => null)) as { id?: string } | null;
    return { ok: res.ok, status: res.status, approvalId: body?.id };
  } catch {
    return { ok: false, status: 502 };
  }
}

export async function fetchTenantBrainState(input: {
  bearer: string;
  tenantId: string;
  userId: string;
  correlationId: string;
}): Promise<{ ok: boolean; status: number; state?: unknown }> {
  try {
    const res = await (await resolveGatewayFetcher())(`${GATEWAY_URL}/api/v1/cognitive/brain/state`, {
      method: "GET",
      headers: authHeaders(input),
      cache: "no-store",
    });
    const state = await res.json().catch(() => null);
    return { ok: res.ok, status: res.status, state };
  } catch {
    return { ok: false, status: 502 };
  }
}

export async function fetchAgentParticipationFromBrain(input: {
  bearer: string;
  tenantId: string;
  userId: string;
  correlationId: string;
  participationId: string;
}): Promise<{ ok: boolean; status: number; record?: unknown }> {
  try {
    const res = await (await resolveGatewayFetcher())(
      `${GATEWAY_URL}/api/v1/cognitive/brain/participation/${encodeURIComponent(input.participationId)}`,
      {
        method: "GET",
        headers: authHeaders(input),
        cache: "no-store",
      }
    );
    const record = await res.json().catch(() => null);
    return { ok: res.ok, status: res.status, record };
  } catch {
    return { ok: false, status: 502 };
  }
}
