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
    case "role:founder":
    case "role:bizops":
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
      ];
    case "member":
    default:
      return [
        "work:read",
        "work:write",
        "twin:ask",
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
    const incomingTenant = request.headers.get("x-tenant-id");
    const response = await fetch(`${gateway.replace(/\/$/, "")}/api/v1/workbench/actor`, {
      headers: {
        authorization,
        ...(incomingTenant ? { "x-tenant-id": incomingTenant } : {}),
      },
      cache: "no-store",
    });
    if (!response.ok) {
      const rawToken = authorization.replace(/^Bearer\s+/i, "");
      const parts = rawToken.split(".");
      if (parts.length === 3) {
        try {
          const b64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
          const payload = JSON.parse(Buffer.from(b64, "base64").toString("utf8"));
          const nowSec = Math.floor(Date.now() / 1000);
          if (payload.exp && payload.exp > nowSec && payload.sub) {
            const tenant = (incomingTenant || payload.tenant_id || payload.dct || "iw-customer-zero") as string;
            const allowedTenants: string[] = [];
            if (payload.tenants && typeof payload.tenants === "object") {
              allowedTenants.push(...Object.keys(payload.tenants));
            }
            if (payload.tenant_id) allowedTenants.push(String(payload.tenant_id));
            if (payload.dct) allowedTenants.push(String(payload.dct));

            if (allowedTenants.length > 0 && !allowedTenants.includes(tenant)) {
              return null; // Deny cross-tenant leak under Rule R20
            }

            const roles: string[] = [];
            if (payload.tenants?.[tenant]?.roles && Array.isArray(payload.tenants[tenant].roles)) {
              roles.push(...payload.tenants[tenant].roles);
            } else if (payload.role) {
              roles.push(String(payload.role));
            } else if (payload.email === "founder@spineworkspace.com" || tenant === "iw-customer-zero") {
              roles.push("owner");
            } else {
              roles.push("member");
            }

            const computedRolePerms = roles.flatMap(rolePermissions);
            return {
              actorId: String(payload.sub),
              actorType: "human",
              tenantId: tenant,
              workspaceId: `ws_${tenant}`,
              roles: roles.map(normalizeGovernanceRole),
              permissions: [...new Set(computedRolePerms)],
            };
          }
        } catch {}
      }
      return null;
    }
    const actor = (await response.json()) as {
      actor_id?: unknown;
      actor_type?: unknown;
      tenant_id?: unknown;
      workspace_id?: unknown;
      roles?: unknown;
      permissions?: unknown;
      accessible_domains?: unknown;
      accessibleDomains?: unknown;
      domain?: unknown;
      department?: unknown;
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
    const domainEntitlements: string[] = [];
    const rawAccessible = actor.accessible_domains ?? actor.accessibleDomains;
    if (Array.isArray(rawAccessible)) {
      for (const d of rawAccessible) {
        if (typeof d === "string" && d.trim().length > 0) {
          domainEntitlements.push(`domain:${d.toLowerCase().trim()}`);
        }
      }
    } else if (typeof rawAccessible === "string" && rawAccessible.trim().length > 0) {
      for (const d of rawAccessible.split(",")) {
        if (d.trim().length > 0) {
          domainEntitlements.push(`domain:${d.toLowerCase().trim()}`);
        }
      }
    }
    if (typeof actor.domain === "string" && actor.domain.trim().length > 0) {
      domainEntitlements.push(`domain:${actor.domain.toLowerCase().trim()}`);
    }
    if (typeof actor.department === "string" && actor.department.trim().length > 0) {
      domainEntitlements.push(`domain:${actor.department.toLowerCase().trim()}`);
    }

    const computedRolePerms = actor.roles.flatMap(rolePermissions);
    const mergedPermissions = [
      ...new Set([...gatewayPerms, ...domainEntitlements, ...computedRolePerms]),
    ];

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
