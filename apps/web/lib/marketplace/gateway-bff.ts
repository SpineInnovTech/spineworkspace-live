import { createSelectedTenantFetcher } from "@/lib/server/gateway-transport";
/**
 * Authenticated Gateway calls for marketplace / plugin BFF routes.
 * Tenant and actor come from the session — never from the request body.
 */

import type { NextRequest } from "next/server";
import { readSessionSubject, resolveCapabilityActor } from "@/lib/capability/actor";
import { bearerFromRequestHeaders } from "@/lib/session";

export function gatewayOrigin(): string {
  return (
    process.env.IW_GATEWAY_URL ||
    process.env.GATEWAY_URL ||
    process.env.NEXT_PUBLIC_IW_API_URL ||
    "https://gateway.spineworkspace.com"
  ).replace(/\/$/, "");
}

export type BffAuth = {
  ok: boolean;
  bearer?: string;
  tenantId?: string;
  actorId?: string;
  status?: number;
  error?: string;
};

export async function requireMarketplaceBffAuth(
  request: NextRequest | Request,
  options?: { provisionWorkspaceIfMissing?: boolean }
): Promise<BffAuth> {
  const bearer = bearerFromRequestHeaders(request.headers);
  if (!bearer) {
    return { ok: false, status: 401, error: "authentication_required" };
  }
  let actor = await resolveCapabilityActor(request);
  if (!actor && options?.provisionWorkspaceIfMissing) {
    const ensured = await ensureGatewayTenant(bearer);
    if (ensured.ok) {
      actor = await resolveCapabilityActor(request);
      if (!actor) {
        const actorId = readSessionSubject(bearer);
        if (!actorId || !ensured.tenantId) {
          return { ok: false, status: 401, error: "session_not_resolved" };
        }
        return { ok: true, bearer, tenantId: ensured.tenantId, actorId };
      }
    }
  }
  if (!actor) {
    return { ok: false, status: 401, error: "session_not_resolved" };
  }
  return {
    ok: true,
    bearer,
    tenantId: actor.tenantId,
    actorId: actor.actorId,
  };
}

/** Provision workspace when the session has identity but no tenant yet (external signup). */
export async function ensureGatewayTenant(bearer: string): Promise<{
  ok: boolean;
  tenantId?: string;
  created?: boolean;
  status?: number;
  error?: string;
}> {
  const response = await createSelectedTenantFetcher(fetch)(`${gatewayOrigin()}/api/v1/onboarding/workspace`, {
    method: "POST",
    headers: {
      Authorization: bearer,
      "Content-Type": "application/json",
    },
    body: "{}",
    signal: AbortSignal.timeout(12_000),
  });
  const body = (await response.json().catch(() => null)) as {
    tenant_id?: string;
    created?: boolean;
    error?: string;
  } | null;
  if (!response.ok || !body?.tenant_id) {
    return {
      ok: false,
      status: response.status || 502,
      error: body?.error || "workspace_not_started",
    };
  }
  return {
    ok: true,
    tenantId: body.tenant_id,
    created: typeof body.created === "boolean" ? body.created : response.status === 201,
  };
}

export async function gatewayFetchJson<T>(
  bearer: string,
  tenantId: string,
  path: string,
  init: RequestInit = {}
): Promise<{ ok: boolean; status: number; data?: T; error?: string }> {
  const headers: Record<string, string> = {
    Authorization: bearer,
    "Content-Type": "application/json",
    "x-tenant-id": tenantId,
    ...(init.headers as Record<string, string> | undefined),
  };
  const response = await createSelectedTenantFetcher(fetch)(`${gatewayOrigin()}${path}`, {
    ...init,
    headers,
    signal: init.signal ?? AbortSignal.timeout(12_000),
  });
  const data = (await response.json().catch(() => null)) as T | { error?: string } | null;
  if (!response.ok) {
    const error =
      data && typeof data === "object" && "error" in data && typeof data.error === "string"
        ? data.error
        : `gateway_${response.status}`;
    return { ok: false, status: response.status, error };
  }
  return { ok: true, status: response.status, data: data as T };
}
