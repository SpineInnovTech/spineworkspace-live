import { resolveGatewayFetcher } from "@/lib/server/gateway-transport";
/**
 * Authenticated Gateway calls for marketplace / plugin BFF routes.
 * Tenant and actor come from the session — never from the request body.
 */

import type { NextRequest } from "next/server";
import { resolveCapabilityActor } from "@/lib/capability/actor";
import { selectedTenantHint } from "@/lib/auth/tenant-selection";
import { bearerFromRequestHeaders } from "@/lib/session";
import { defaultGatewayOrigin } from "@/lib/gateway/default-origin";

export function gatewayOrigin(): string {
  return (
    process.env.IW_GATEWAY_URL ||
    process.env.GATEWAY_URL ||
    process.env.NEXT_PUBLIC_IW_API_URL || defaultGatewayOrigin()
  ).replace(/\/$/, "");
}

export type BffAuth = {
  ok: boolean;
  bearer?: string;
  tenantId?: string;
  actorId?: string;
  workspaceId?: string;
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
  let verifiedPersonId: string | undefined;
  let expectedTenantId: string | undefined;
  let expectedWorkspaceId: string | undefined;
  if (options?.provisionWorkspaceIfMissing) {
    // Inspect a verified identity before attempting actor resolution. A null
    // actor conflates denied authority, missing membership and service failure;
    // none of those is permission to create a workspace.
    const identity = await gatewayFetchJson<{
      user?: { id?: unknown; role?: unknown };
      tenant?: unknown;
      tenant_id?: unknown;
      needsTenantSelection?: unknown;
    }>(bearer, (await selectedTenantHint(request.headers, bearer)) ?? undefined,
      "/api/v1/auth/me", { method: "GET", cache: "no-store" });
    if (!identity.ok) return { ok: false, status: identity.status, error: identity.error };
    const person = identity.data?.user;
    if (typeof person?.id !== "string" || !person.id.trim()) {
      return { ok: false, status: 502, error: "identity_unavailable" };
    }
    verifiedPersonId = person.id;
    if (typeof person.role === "string" && person.role.toLowerCase() === "host") {
      return { ok: false, status: 403, error: "human_session_required" };
    }
    if (identity.data.needsTenantSelection === true) {
      return { ok: false, status: 409, error: "tenant_selection_required" };
    }
    if (identity.data.needsTenantSelection !== false) {
      return { ok: false, status: 502, error: "identity_unavailable" };
    }
    if (identity.data.tenant_id === null && identity.data.tenant === null) {
      // This is Gateway's explicit authenticated-new-user contract, not an
      // inference from an omitted tenant/workspace field or decoded JWT.
      const ensured = await ensureGatewayTenant(bearer);
      if (!ensured.ok) return { ok: false, status: ensured.status, error: ensured.error };
      expectedTenantId = ensured.tenantId;
      expectedWorkspaceId = ensured.workspaceId;
    } else if (typeof identity.data.tenant_id === "string" && identity.data.tenant_id.trim()) {
      expectedTenantId = identity.data.tenant_id;
    } else {
      return { ok: false, status: 502, error: "identity_unavailable" };
    }
  }
  const actor = await resolveCapabilityActor(request);
  if (!actor) {
    return { ok: false, status: 401, error: "session_not_resolved" };
  }
  if ((verifiedPersonId && actor.actorId !== verifiedPersonId) ||
      (expectedTenantId && actor.tenantId !== expectedTenantId) ||
      (expectedWorkspaceId && actor.workspaceId !== expectedWorkspaceId)) {
    return { ok: false, status: 403, error: "identity_context_mismatch" };
  }
  return {
    ok: true,
    bearer,
    tenantId: actor.tenantId,
    actorId: actor.actorId,
    workspaceId: actor.workspaceId,
  };
}

/** Provision workspace when the session has identity but no tenant yet (external signup). */
export async function ensureGatewayTenant(bearer: string): Promise<{
  ok: boolean;
  tenantId?: string;
  workspaceId?: string;
  created?: boolean;
  status?: number;
  error?: string;
}> {
  const response = await (await resolveGatewayFetcher())(`${gatewayOrigin()}/api/v1/onboarding/workspace`, {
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
    workspace_id?: string;
    created?: boolean;
    error?: string;
  } | null;
  if (!response.ok || typeof body?.tenant_id !== "string" || !body.tenant_id.trim() ||
      typeof body?.workspace_id !== "string" || !body.workspace_id.trim()) {
    return {
      ok: false,
      status: response.ok ? 502 : response.status,
      error: body?.error || "workspace_not_started",
    };
  }
  return {
    ok: true,
    tenantId: body.tenant_id,
    workspaceId: body.workspace_id,
    created: typeof body.created === "boolean" ? body.created : response.status === 201,
  };
}

export async function gatewayFetchJson<T>(
  bearer: string,
  tenantId: string | undefined,
  path: string,
  init: RequestInit = {}
): Promise<{ ok: boolean; status: number; data?: T; error?: string }> {
  const headers: Record<string, string> = {
    Authorization: bearer,
    "Content-Type": "application/json",
    ...(tenantId ? { "x-tenant-id": tenantId } : {}),
    ...(init.headers as Record<string, string> | undefined),
  };
  const response = await (await resolveGatewayFetcher())(`${gatewayOrigin()}${path}`, {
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
