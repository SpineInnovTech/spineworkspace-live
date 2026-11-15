/**
 * Session identity for any signed-in person.
 *
 * Flow: authenticated principal → verified membership → that tenant.
 * Email domain is not a tenant. Customer Zero is not a fallback.
 */

import { safeWorkspacePath } from "@spineworkspace/workbench-config";

import {
  FORBIDDEN_TENANT_FALLBACKS,
  membershipTenantIdsFromClaims,
  resolveActiveTenantFromMembership,
} from "@spineworkspace/types";

export const CUSTOMER_ZERO_TENANT_ID = "iw-customer-zero";

export interface SessionIdentity {
  userId: string | null;
  email: string | null;
  name: string | null;
  tenantId: string | null;
  roles: string[];
  /** True when the person is authenticated and has no workspace yet. */
  needsWorkspace: boolean;
  /** True when membership exists on more than one tenant and none is selected. */
  needsTenantSelection: boolean;
}

function stringClaim(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : null;
}

export function externalWorkspaceTenantId(userId: string): string {
  const slug = userId
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  const tenantId = `tenant-${slug || "user"}`;
  if ((FORBIDDEN_TENANT_FALLBACKS as readonly string[]).includes(tenantId)) {
    return "tenant-external-user";
  }
  return tenantId;
}

export function resolveSessionIdentity(claims: Record<string, unknown> | null): SessionIdentity {
  if (!claims) {
    return {
      userId: null,
      email: null,
      name: null,
      tenantId: null,
      roles: [],
      needsWorkspace: false,
      needsTenantSelection: false,
    };
  }
  const email = stringClaim(claims.email)?.toLowerCase() ?? null;
  const userId = stringClaim(claims.sub) ?? stringClaim(claims.userId);
  const name = stringClaim(claims.name) ?? stringClaim(claims.given_name);
  const roles = Array.isArray(claims.roles)
    ? claims.roles.filter((role): role is string => typeof role === "string" && role.length > 0)
    : typeof claims.role === "string" && claims.role
      ? [claims.role]
      : [];
  const membershipTenantIds = membershipTenantIdsFromClaims(claims);
  const selectedTenantId =
    stringClaim(claims.dct) ?? stringClaim(claims.tenant_id) ?? stringClaim(claims.tenantId);
  const active = resolveActiveTenantFromMembership({
    membershipTenantIds,
    selectedTenantId,
  });
  return {
    userId,
    email,
    name,
    tenantId: active.tenantId,
    roles,
    needsWorkspace: Boolean(userId) && !active.tenantId && !active.needsTenantSelection,
    needsTenantSelection: active.needsTenantSelection,
  };
}

export function workspaceEntryPath(nextPath: string | null | undefined): string {
  return safeWorkspacePath(nextPath) ?? "/workspace/my-work";
}
