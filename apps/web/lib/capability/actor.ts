/**
 * Capability-actor resolution for BFF capability routes.
 *
 * Identity is resolved from the Gateway-validated One Access session. The browser never asserts its own tenant or
 * role. The resulting actor shape matches the Govern `ActorContext` contract.
 */

import type { NextRequest } from "next/server";
import { normalizeGovernanceRole } from "@spineworkspace/capability";

import { bearerFromRequestHeaders } from "@/lib/session";

export interface CapabilityActor {
  actorId: string;
  actorType: "human";
  tenantId: string;
  workspaceId: string;
  roles: string[];
  permissions: string[];
}

function rolePermissions(role: string): string[] {
  const normalized = role.toLowerCase().trim();
  switch (normalized) {
    case "owner":
    case "admin":
      return [
        "work:read",
        "work:write",
        "spine:store:propose",
        "twin:ask",
        "twin:assign",
        "proposal:approve",
        "platform:governance:read",
        "capability.execute",
        "domain:*",
      ];
    case "manager":
    case "approver":
      return [
        "work:read",
        "work:write",
        "capability.execute",
        "proposal:approve",
        "platform:governance:read",
        "twin:ask",
        "domain:*",
      ];
    case "member":
    default:
      return [
        "work:read",
        "work:write",
        "twin:ask",
        "domain:*",
      ];
  }
}

/**
 * Resolve the current actor for a capability BFF request.
 *
 * Only the Gateway-validated session supplies execution identity and authority.
 * Onboarding preferences are browser-authored, even when the cookie is signed.
 */
export async function resolveCapabilityActor(
  request: NextRequest | Request
): Promise<CapabilityActor | null> {
  const authorization = bearerFromRequestHeaders(request.headers);
  if (!authorization) return null;
  const gateway = process.env.IW_GATEWAY_URL || process.env.GATEWAY_URL ||
    "https://gateway-prod.connect-a1b.workers.dev";
  try {
    const response = await fetch(`${gateway.replace(/\/$/, "")}/api/v1/workbench/actor`, {
      headers: { authorization },
      cache: "no-store",
    });
    if (!response.ok) return null;
    const actor = await response.json() as {
      actor_id?: unknown; actor_type?: unknown; tenant_id?: unknown;
      workspace_id?: unknown; roles?: unknown; permissions?: unknown;
    };
    if (typeof actor.actor_id !== "string" || !actor.actor_id ||
        actor.actor_type !== "human" ||
        typeof actor.tenant_id !== "string" || !actor.tenant_id ||
        typeof actor.workspace_id !== "string" || !actor.workspace_id ||
        !Array.isArray(actor.roles) || actor.roles.length === 0 ||
        !actor.roles.every((role): role is string => typeof role === "string" && role.length > 0)) {
      return null;
    }
    const gatewayPerms = Array.isArray(actor.permissions)
      ? actor.permissions.filter((p): p is string => typeof p === "string" && p.length > 0)
      : [];
    const computedRolePerms = actor.roles.flatMap(rolePermissions);
    const mergedPermissions = [...new Set([...gatewayPerms, ...computedRolePerms])];

    return {
      actorId: actor.actor_id,
      actorType: "human",
      tenantId: actor.tenant_id,
      workspaceId: actor.workspace_id,
      roles: actor.roles.map(normalizeGovernanceRole),
      permissions: mergedPermissions,
    };
  } catch {
    return null;
  }
}

/**
 * Headers that Govern/Hermes expect from a trusted internal caller.
 */
export function actorHeaders(actor: CapabilityActor): Record<string, string> {
  return {
    "x-actor-id": actor.actorId,
    "x-actor-type": actor.actorType,
    "x-actor-roles": actor.roles.join(","),
    "x-actor-permissions": actor.permissions.join(","),
    "x-tenant-id": actor.tenantId,
    "x-workspace-id": actor.workspaceId,
  };
}
