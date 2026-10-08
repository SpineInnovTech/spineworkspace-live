/**
 * One Access principal + tenant authority.
 *
 * Model: principal → tenant is many-to-many. `tenant_users` is the membership
 * projection. A user belonging to multiple tenants must explicitly select an
 * authorized active tenant.
 * - principalId is the authenticated user (JWT `sub` / identity user id)
 * - tenantId is the selected authorized tenant
 * They are independent identifiers. A user id is never a tenant id.
 *
 * Flow: authenticated principal → verified membership → active tenant.
 * `x-user-id` and `x-tenant-id` may only confirm those values. They never grant.
 * Missing membership is never Customer Zero, demo, or a user-derived tenant.
 * Customer Zero is an ordinary tenant when it is a verified membership.
 */

export const TENANT_HEADER_NAME = "x-tenant-id";
export const PRINCIPAL_HEADER_NAME = "x-user-id";

/** Tenant ids that must never be substituted when session membership is missing. */
export const FORBIDDEN_TENANT_FALLBACKS = [
  "iw-customer-zero",
  "tenant-demo",
  "tenant_demo",
  "tenant-a",
] as const;

/** Principal ids that must never be substituted when the session has no user. */
export const FORBIDDEN_PRINCIPAL_FALLBACKS = [
  "system",
  "system-agent",
  "system-twin",
  "principal-demo",
  "usr_preview",
] as const;

export type ForbiddenTenantFallback = (typeof FORBIDDEN_TENANT_FALLBACKS)[number];

export type TenantAuthorityDenialCode =
  | "UNAUTHENTICATED"
  | "PRINCIPAL_REQUIRED"
  | "PRINCIPAL_MISMATCH"
  | "TENANT_REQUIRED"
  | "TENANT_MISMATCH";

export type TenantAuthorityOk = {
  ok: true;
  principalId: string;
  tenantId: string;
};

export type TenantAuthorityDenial = {
  ok: false;
  code: TenantAuthorityDenialCode;
  httpStatus: 401 | 403;
  message: string;
};

export type TenantAuthorityResult = TenantAuthorityOk | TenantAuthorityDenial;

export function isNonEmptyTenantId(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export function normalizeSessionTenantId(value: unknown): string | null {
  if (!isNonEmptyTenantId(value)) return null;
  return value.trim();
}

export const normalizeSessionPrincipalId = normalizeSessionTenantId;

export function isForbiddenTenantFallback(value: unknown): boolean {
  const normalized = normalizeSessionTenantId(value);
  if (!normalized) return false;
  return (FORBIDDEN_TENANT_FALLBACKS as readonly string[]).includes(normalized);
}

export function isForbiddenPrincipalFallback(value: unknown): boolean {
  const normalized = normalizeSessionPrincipalId(value);
  if (!normalized) return false;
  return (FORBIDDEN_PRINCIPAL_FALLBACKS as readonly string[]).includes(normalized);
}

function claimTenantId(value: unknown): string | null {
  if (typeof value === "string") {
    const tenant = value.trim();
    if (!tenant || tenant.includes("://") || tenant.includes(".")) return null;
    return tenant;
  }
  if (!value || typeof value !== "object") return null;
  return (
    claimTenantId((value as { id?: unknown; tenantId?: unknown }).id) ??
    claimTenantId((value as { tenantId?: unknown }).tenantId)
  );
}

/**
 * Membership tenant ids from identity claims.
 * Descope sessions use `tenants` as an object map; some tokens use an array.
 * Email domain is not a tenant. A user id is not a tenant.
 */
export function membershipTenantIdsFromClaims(claims: {
  tenants?: unknown;
  tenant_id?: unknown;
  tenantId?: unknown;
  dct?: unknown;
}): string[] {
  const tenants = claims.tenants;
  const ids: string[] = [];
  const push = (value: unknown) => {
    const id = claimTenantId(value);
    if (id && !ids.includes(id)) ids.push(id);
  };
  if (Array.isArray(tenants)) {
    for (const entry of tenants) push(entry);
    return ids;
  }
  if (tenants && typeof tenants === "object") {
    for (const key of Object.keys(tenants as Record<string, unknown>)) push(key);
    return ids;
  }
  // Tokens without a `tenants` claim may still carry one bound tenant_id.
  // An explicit empty `tenants` list is not filled from tenant_id.
  const direct =
    claimTenantId(claims.tenant_id) ?? claimTenantId(claims.tenantId) ?? claimTenantId(claims.dct);
  return direct ? [direct] : [];
}

export type ActiveTenantResolution = {
  tenantId: string | null;
  needsTenantSelection: boolean;
};

/**
 * Active tenant from verified membership.
 * One membership → that tenant (Customer Zero included when it is the membership).
 * Many memberships → selected tenant only if it is in the set; otherwise no default.
 * Zero memberships → no tenant. Never Customer Zero.
 */
export function resolveActiveTenantFromMembership(input: {
  membershipTenantIds: readonly string[];
  selectedTenantId?: string | null;
}): ActiveTenantResolution {
  const membership = input.membershipTenantIds
    .map((id) => normalizeSessionTenantId(id))
    .filter((id): id is string => Boolean(id));
  if (membership.length === 0) {
    return { tenantId: null, needsTenantSelection: false };
  }
  if (membership.length === 1) {
    return { tenantId: membership[0], needsTenantSelection: false };
  }
  const selected = normalizeSessionTenantId(input.selectedTenantId);
  if (selected && membership.includes(selected)) {
    return { tenantId: selected, needsTenantSelection: false };
  }
  return { tenantId: null, needsTenantSelection: true };
}

function headerMismatch(
  sessionValue: string,
  headerValue: string | null,
  code: "PRINCIPAL_MISMATCH" | "TENANT_MISMATCH",
  message: string
): TenantAuthorityDenial | null {
  if (headerValue && headerValue !== sessionValue) {
    return { ok: false, code, httpStatus: 403, message };
  }
  return null;
}

/**
 * Resolve the membership pair from the verified session.
 *
 * One tenant, many users: principal and tenant are both required for
 * tenant-scoped work, and neither is derived from the other.
 *
 * - Unauthenticated → 401
 * - Authenticated without a principal id → 401
 * - Authenticated without membership → 403 (never a default tenant)
 * - Header present and different from session → 403
 */
export function assertTenantAuthority(input: {
  authenticated: boolean;
  sessionPrincipalId?: string | null;
  sessionTenantId?: string | null;
  headerPrincipalId?: string | null;
  headerTenantId?: string | null;
  requireTenant?: boolean;
}): TenantAuthorityResult {
  if (!input.authenticated) {
    return {
      ok: false,
      code: "UNAUTHENTICATED",
      httpStatus: 401,
      message: "Unauthorized",
    };
  }

  const principalId = normalizeSessionPrincipalId(input.sessionPrincipalId);
  if (!principalId) {
    return {
      ok: false,
      code: "PRINCIPAL_REQUIRED",
      httpStatus: 401,
      message: "Unauthorized",
    };
  }

  const headerPrincipal = headerMismatch(
    principalId,
    normalizeSessionPrincipalId(input.headerPrincipalId),
    "PRINCIPAL_MISMATCH",
    "Principal mismatch"
  );
  if (headerPrincipal) return headerPrincipal;

  const requireTenant = input.requireTenant !== false;
  const sessionTenantId = normalizeSessionTenantId(input.sessionTenantId);
  if (requireTenant && !sessionTenantId) {
    return {
      ok: false,
      code: "TENANT_REQUIRED",
      httpStatus: 403,
      message: "No tenant context",
    };
  }

  if (sessionTenantId) {
    const headerTenant = headerMismatch(
      sessionTenantId,
      normalizeSessionTenantId(input.headerTenantId),
      "TENANT_MISMATCH",
      "Tenant mismatch"
    );
    if (headerTenant) return headerTenant;
    return { ok: true, principalId, tenantId: sessionTenantId };
  }

  return { ok: true, principalId, tenantId: "" };
}

/** Canonical name for the membership-pair check. */
export const assertPrincipalAuthority = assertTenantAuthority;

/** Throw when a machine/runtime binding has no verified tenant. */
export function requireBoundTenantId(value: unknown, label = "runtime"): string {
  const tenantId = normalizeSessionTenantId(value);
  if (!tenantId) {
    throw new Error(`TENANT_REQUIRED: ${label} has no verified tenant binding`);
  }
  return tenantId;
}

/** Throw when a machine/runtime binding has no verified principal. */
export function requireBoundPrincipalId(value: unknown, label = "runtime"): string {
  const principalId = normalizeSessionPrincipalId(value);
  if (!principalId) {
    throw new Error(`PRINCIPAL_REQUIRED: ${label} has no verified principal binding`);
  }
  return principalId;
}
