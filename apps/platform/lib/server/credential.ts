/**
 * Platform credential check.
 *
 * Identity and authority come from the Gateway session. This module does not
 * decode a JWT, fall back to Clerk, or accept a credential because it is
 * non-empty. The platform profile is derived from Gateway-verified membership
 * roles — never defaulted.
 */

import type { UserProfile } from "../env";
import type { TenantSelectionHint } from "./tenant-selection";

export type VerifyCredentialResult =
  | { ok: true; userId: string; tenantId: string; workspaceId: string; profile: UserProfile }
  | { ok: false; error: string; status?: number };

function gatewayOrigin(): string {
  return (
    process.env.IW_GATEWAY_URL ||
    process.env.GATEWAY_URL ||
    process.env.NEXT_PUBLIC_IW_API_URL ||
    ""
  ).replace(/\/$/, "");
}

export interface TenantChoice {
  id: string;
  name: string;
}

/**
 * Organizations the Gateway reports for this credential, offered when the
 * person belongs to more than one. A choice is a hint the Gateway re-checks.
 */
export async function tenantChoices(credential: string): Promise<TenantChoice[] | null> {
  const gateway = gatewayOrigin();
  if (!gateway) return null;
  const authorization = credential.startsWith("Bearer ") ? credential : `Bearer ${credential}`;
  try {
    const response = await fetch(`${gateway}/api/v1/auth/me`, {
      headers: { authorization },
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) return null;
    const identity = (await response.json().catch(() => null)) as { tenants?: unknown } | null;
    if (!identity || !Array.isArray(identity.tenants)) return [];
    return identity.tenants
      .filter(
        (tenant): tenant is TenantChoice =>
          Boolean(tenant) &&
          typeof (tenant as TenantChoice).id === "string" &&
          (tenant as TenantChoice).id.trim().length > 0 &&
          (tenant as TenantChoice).id.length <= 200 &&
          typeof (tenant as TenantChoice).name === "string"
      )
      .slice(0, 50)
      .map(({ id, name }) => ({ id, name: name.slice(0, 200) }));
  } catch {
    return null;
  }
}

/**
 * Platform profile from Gateway-verified membership roles.
 * Only a tenant owner or admin reaches "admin". Everything else — including
 * an unknown role — is an ordinary member.
 */
export function profileFromGatewayRoles(roles: readonly unknown[]): UserProfile {
  return roles.some((role) => role === "owner" || role === "admin") ? "admin" : "member";
}

export async function verifyCredential(credential: string, selection?: TenantSelectionHint | null): Promise<VerifyCredentialResult> {
  const gateway = gatewayOrigin();
  if (!gateway) {
    return { ok: false, error: "Identity authority is not configured", status: 503 };
  }
  const authorization = credential.startsWith("Bearer ") ? credential : `Bearer ${credential}`;
  let response: Response;
  try {
    response = await fetch(`${gateway}/api/v1/workbench/actor`, {
      headers: { authorization, ...(selection ? { "x-tenant-id": selection.tenantId } : {}) },
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    return { ok: false, error: "Identity authority is unreachable", status: 503 };
  }
  if (!response.ok) {
    if (response.status === 401)
      return { ok: false, error: "Invalid or expired credential.", status: 401 };
    if (response.status === 403)
      return { ok: false, error: "Workspace access was denied", status: 403 };
    if (response.status === 409)
      return { ok: false, error: "Workspace selection could not be resolved", status: 409 };
    if (response.status === 429)
      return { ok: false, error: "Identity checks are temporarily rate limited. Try again shortly.", status: 429 };
    return { ok: false, error: "Identity authority is temporarily unavailable", status: 503 };
  }
  const actor = (await response.json().catch(() => null)) as {
    actor_id?: unknown;
    tenant_id?: unknown;
    workspace_id?: unknown;
    roles?: unknown;
  } | null;
  if (!actor || typeof actor.actor_id !== "string" || !actor.actor_id) {
    return { ok: false, error: "Identity authority returned an invalid response", status: 503 };
  }
  if (selection && (actor.actor_id !== selection.principalId || actor.tenant_id !== selection.tenantId)) {
    return { ok: false, error: "Selected tenant was not verified", status: 403 };
  }
  if (typeof actor.tenant_id !== "string" || !actor.tenant_id) {
    return { ok: false, error: "No tenant context", status: 403 };
  }
  if (typeof actor.workspace_id !== "string" || !actor.workspace_id) {
    return { ok: false, error: "No workspace context", status: 403 };
  }
  const roles = Array.isArray(actor.roles) ? actor.roles : [];
  return {
    ok: true,
    userId: actor.actor_id,
    tenantId: actor.tenant_id,
    workspaceId: actor.workspace_id,
    profile: profileFromGatewayRoles(roles),
  };
}
