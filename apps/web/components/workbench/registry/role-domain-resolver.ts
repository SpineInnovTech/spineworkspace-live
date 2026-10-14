/**
 * Role & Domain Authorization Resolver
 *
 * Implements role-based domain access boundaries before rendering Workbench surfaces.
 * Policy:
 * - Regular user / Specialist: exactly one assigned primary domain (domainAccessMode: 'single_domain').
 * - Department Manager: one assigned primary domain (domainAccessMode: 'single_domain').
 * - Founder: all configured domain views (domainAccessMode: 'all_domains').
 * - Business Operations: all configured domain views (domainAccessMode: 'all_domains').
 *
 * "A hidden sidebar item is not a security boundary."
 * This filtering applies to the projection loader, canvas bindings, template library,
 * Twin context retrieval, and MCP capability exposure.
 */

import type { AuthorizedWorkbenchContext } from "@spineworkspace/contracts";

export const ALL_CANONICAL_DOMAINS = [
  { id: "account_success", label: "Account Success", department: "Customer Success" },
  { id: "sales", label: "Sales & Revenue", department: "Sales" },
  { id: "marketing", label: "Marketing & Growth", department: "Marketing" },
  { id: "revops", label: "Revenue Operations", department: "RevOps" },
  { id: "support", label: "Customer Support", department: "Support" },
  { id: "product", label: "Product Management", department: "Product" },
  { id: "engineering", label: "Engineering & Platform", department: "Engineering" },
  { id: "finance", label: "Finance & Accounting", department: "Finance" },
  { id: "bizops", label: "Business Operations", department: "BizOps" },
  { id: "legal", label: "Legal & Compliance", department: "Legal" },
  { id: "hr", label: "People & Talent", department: "People" },
  { id: "founderops", label: "Founder & Executive", department: "Executive" },
  { id: "platform", label: "Platform & Ecosystem", department: "Platform" },
] as const;

export type CanonicalDomainId = (typeof ALL_CANONICAL_DOMAINS)[number]["id"];

export class TenantAccessDeniedError extends Error {
  constructor(public tenantId: string, public targetTenantId: string) {
    super(
      `Tenant access denied: current tenant '${tenantId}' is quarantined from target tenant '${targetTenantId}' (Rule R20: Strict Tenant Isolation).`
    );
    this.name = "TenantAccessDeniedError";
  }
}

/**
 * Validates cross-tenant boundaries before querying or mutating state.
 * Throws TenantAccessDeniedError if cross-tenant leakage is attempted.
 */
export function validateTenantAccess(
  context: AuthorizedWorkbenchContext,
  targetTenantId: string
): void {
  if (context.tenantId !== targetTenantId) {
    throw new TenantAccessDeniedError(context.tenantId, targetTenantId);
  }
}

export interface ResolveAuthorizedContextParams {
  principalId: string;
  role?: string;
  membershipRoleId?: "owner" | "admin" | "member";
  entitlements?: string[];
  assignedDomainId?: CanonicalDomainId;
  department?: string;
  tenantId?: string;
  workspaceId?: string;
}

/**
 * Resolves the authorized workbench context for a given user principal and role.
 *
 * SECURITY INVARIANT (SEC-01):
 * Role display strings (e.g., "Founder & CEO") MUST NEVER elevate privileges.
 * Elevated privileges (domainAccessMode: 'all_domains') require an immutable
 * server-verified membershipRoleId ('owner' | 'admin') or explicit 'domain:all' entitlement.
 */
export function resolveAuthorizedWorkbenchContext(
  params: ResolveAuthorizedContextParams
): AuthorizedWorkbenchContext {
  const {
    principalId,
    role = "Account Success Lead",
    membershipRoleId,
    entitlements = [],
    assignedDomainId,
    department = "General",
    tenantId = "spineworkspace",
    workspaceId = "ws_default",
  } = params;

  // 1. Explicit server-signed entitlement claim for universal domain access
  const hasExplicitAllDomainsEntitlement =
    entitlements.includes("domain:all") || entitlements.includes("*");

  // Normalized role string used only for single-domain routing, NEVER for elevation
  const normalizedRole = role.toLowerCase().replace(/[\s-_]+/g, "");

  // 2. Founder Authority:
  // STRICT SECURITY REQUIREMENT (SEC-01 / P0-2):
  // Requires verified tenant owner (membershipRoleId === "owner") or explicit server-signed entitlement 'role:founder'.
  // Cosmetic role strings (e.g. "Founder & CEO") MUST NEVER elevate to all_domains!
  const isFounder =
    membershipRoleId === "owner" || entitlements.includes("role:founder");

  // 3. Business Operations Authority:
  // STRICT SECURITY REQUIREMENT (SEC-01 / P0-2):
  // Requires explicit server-signed entitlement 'role:bizops'.
  // Cosmetic role strings (e.g. "BizOps Manager") MUST NEVER elevate to all_domains!
  const isBizOps = entitlements.includes("role:bizops");

  // POLICY RULE (Canon & Review Direction):
  // Founder → All domain views (requires owner membership or role:founder entitlement).
  // Business Operations → All domain views (requires role:bizops entitlement).
  // Admin (Org / IT Administrator) → Single domain (platform) unless explicit 'domain:all'.
  // Other roles / Unverified titles → One primary domain (fail-closed single_domain).
  const isAllDomainsAuthorized =
    hasExplicitAllDomainsEntitlement || isFounder || isBizOps;

  if (isAllDomainsAuthorized) {
    const primaryDomainId: CanonicalDomainId =
      assignedDomainId || (isBizOps ? "bizops" : "founderops");

    return {
      principalId,
      tenantId,
      workspaceId,
      primaryDomainId,
      domainAccessMode: "all_domains",
      allowedDomainIds: ALL_CANONICAL_DOMAINS.map((d) => d.id),
      allowedCapabilities: [
        "workbench.read",
        "workbench.write",
        "workbench.switch_domain",
        "canvas.edit",
        "twin.assign",
        "hermes.approve",
      ],
      permissionsRef: `perm:${principalId}:all_domains`,
    };
  }

  // Map regular user / Admin role/department to their single assigned domain
  const deptLower = department.toLowerCase();
  let primaryDomainId: CanonicalDomainId = assignedDomainId || (membershipRoleId === "admin" ? "platform" : "account_success");

  if (!assignedDomainId) {
    if (membershipRoleId === "admin" || normalizedRole.includes("admin") || deptLower.includes("platform")) primaryDomainId = "platform";
    else if (normalizedRole.includes("sales") || deptLower.includes("sales")) primaryDomainId = "sales";
    else if (normalizedRole.includes("market") || normalizedRole.includes("growth") || deptLower.includes("market")) primaryDomainId = "marketing";
    else if (normalizedRole.includes("revops") || deptLower.includes("revops")) primaryDomainId = "revops";
    else if (normalizedRole.includes("support") || deptLower.includes("support")) primaryDomainId = "support";
    else if (normalizedRole.includes("product") || deptLower.includes("product")) primaryDomainId = "product";
    else if (normalizedRole.includes("eng") || normalizedRole.includes("developer") || deptLower.includes("engineering")) primaryDomainId = "engineering";
    else if (normalizedRole.includes("finance") || normalizedRole.includes("accounting") || deptLower.includes("finance")) primaryDomainId = "finance";
    else if (normalizedRole.includes("legal") || normalizedRole.includes("counsel") || normalizedRole.includes("compliance") || deptLower.includes("legal")) primaryDomainId = "legal";
    else if (normalizedRole.includes("people") || normalizedRole.includes("hr") || normalizedRole.includes("talent") || deptLower.includes("people") || deptLower.includes("hr")) primaryDomainId = "hr";
    else if (normalizedRole.includes("bizops") || deptLower.includes("bizops")) primaryDomainId = "bizops";
    else if (normalizedRole.includes("founder") || deptLower.includes("founder") || deptLower.includes("executive")) primaryDomainId = "founderops";
    else if (normalizedRole.includes("success") || deptLower.includes("success")) primaryDomainId = "account_success";
  }

  return {
    principalId,
    tenantId,
    workspaceId,
    primaryDomainId,
    domainAccessMode: "single_domain",
    allowedDomainIds: [primaryDomainId],
    allowedCapabilities: [
      "workbench.read",
      "canvas.edit",
      "twin.ask",
    ],
    permissionsRef: `perm:${principalId}:${primaryDomainId}`,
  };
}

/**
 * Checks if a specific domain is permitted by the authorized context.
 */
export function isDomainPermitted(
  context: AuthorizedWorkbenchContext,
  domainId: string
): boolean {
  if (context.domainAccessMode === "all_domains") {
    return true;
  }
  return context.allowedDomainIds.includes(domainId);
}
