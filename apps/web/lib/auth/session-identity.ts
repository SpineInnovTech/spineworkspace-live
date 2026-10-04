/**
 * Session identity for any signed-in person.
 * Customer Zero is one tenant. Every other person keeps their own tenant,
 * or is marked as needing a workspace before they can start work.
 */

export const CUSTOMER_ZERO_TENANT_ID = "iw-customer-zero";
const CUSTOMER_ZERO_DOMAIN = "spineworkspace.com";

export interface SessionIdentity {
  userId: string | null;
  email: string | null;
  name: string | null;
  tenantId: string | null;
  roles: string[];
  /** True when the person is authenticated and has no workspace yet. */
  needsWorkspace: boolean;
}

function stringClaim(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : null;
}

function tenantFromClaim(value: unknown): string | null {
  if (typeof value === "string") {
    const tenant = value.trim();
    if (!tenant || tenant.includes("://") || tenant.includes(".")) return null;
    return tenant;
  }
  if (!value || typeof value !== "object") return null;
  const id = stringClaim((value as { id?: unknown; tenantId?: unknown }).id)
    ?? stringClaim((value as { tenantId?: unknown }).tenantId);
  return id;
}

function firstTenant(claims: Record<string, unknown>): string | null {
  const direct = tenantFromClaim(claims.tenant_id) ?? tenantFromClaim(claims.tenantId);
  if (direct) return direct;
  const tenants = claims.tenants;
  if (!Array.isArray(tenants)) return null;
  for (const entry of tenants) {
    const tenant = tenantFromClaim(entry);
    if (tenant) return tenant;
  }
  return null;
}

export function externalWorkspaceTenantId(userId: string): string {
  const slug = userId
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  const tenantId = `tenant-${slug || "user"}`;
  return tenantId === CUSTOMER_ZERO_TENANT_ID ? "tenant-external-user" : tenantId;
}

export function resolveSessionIdentity(claims: Record<string, unknown> | null): SessionIdentity {
  if (!claims) {
    return { userId: null, email: null, name: null, tenantId: null, roles: [], needsWorkspace: false };
  }
  const email = stringClaim(claims.email)?.toLowerCase() ?? null;
  const userId = stringClaim(claims.sub) ?? stringClaim(claims.userId);
  const name = stringClaim(claims.name) ?? stringClaim(claims.given_name);
  const roles = Array.isArray(claims.roles)
    ? claims.roles.filter((role): role is string => typeof role === "string" && role.length > 0)
    : typeof claims.role === "string" && claims.role
      ? [claims.role]
      : [];
  const domain = email?.split("@")[1];
  if (domain === CUSTOMER_ZERO_DOMAIN) {
    return {
      userId,
      email,
      name,
      tenantId: CUSTOMER_ZERO_TENANT_ID,
      roles,
      needsWorkspace: false,
    };
  }
  const tenantId = firstTenant(claims);
  return {
    userId,
    email,
    name,
    tenantId,
    roles,
    needsWorkspace: Boolean(userId) && !tenantId,
  };
}

export function workspaceEntryPath(nextPath: string | null | undefined): string {
  if (nextPath && nextPath.startsWith("/workspace") && !nextPath.startsWith("//")) return nextPath;
  return "/workspace/my-work";
}
