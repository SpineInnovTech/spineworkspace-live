/**
 * One Access role → domain grants (membership-v1).
 *
 * Single source for the authority resolver (projection claims) and the
 * universal entry response (`allowed_domains`). A subdomain never grants
 * authority: these grants alone decide which domains a principal may project.
 *
 * Unchanged semantics from the inline map in index.ts (pre-topology-C):
 * owner/admin get every listed department; member gets account-success +
 * personal. NOTE: owner/admin = "all listed domains" regardless of tenant
 * config, and the list omits technical-account-success and brandstore.
 */

import {
  DOMAIN_REQUEST_HEADER,
  DOMAIN_REQUEST_PARAM,
  canonicalDomainIds,
  resolveRequestedDomain,
  type RequestedDomain,
} from "@spineworkspace/workbench-config";

/** Web proxy host hint (apps/web lib/entry-context.ts PROJECTION_HINT_HEADER). */
export const PROJECTION_HINT_HEADER = "x-iw-projection-hint";

export const ALL_DEPARTMENTS: readonly string[] = [
  "account-success", "sales", "founder", "founderops", "operations",
  "businessops", "bizops", "ops", "finance", "revops", "marketing",
  "content", "campaigns", "engineering", "productengineering", "product",
  "support", "service", "legal", "humanresources", "personal",
  "business-intelligence", "book-of-records", "knowledge-management",
];

const ELEVATED_PERMISSIONS = [
  "work:read", "work:write", "spine:store:propose", "twin:ask", "twin:assign", "proposal:approve", "platform:governance:read",
];

export interface RoleGrant {
  departments: string[];
  permissions: string[];
}

export const ROLE_GRANTS: Readonly<Record<string, RoleGrant>> = {
  owner: { departments: [...ALL_DEPARTMENTS], permissions: [...ELEVATED_PERMISSIONS] },
  admin: { departments: [...ALL_DEPARTMENTS], permissions: [...ELEVATED_PERMISSIONS] },
  member: { departments: ["account-success", "personal"], permissions: ["work:read"] },
};

export function roleGrantFor(role: string | null | undefined): RoleGrant {
  const grant = role && Object.hasOwn(ROLE_GRANTS, role) ? ROLE_GRANTS[role] : ROLE_GRANTS.member;
  return { departments: [...grant.departments], permissions: [...grant.permissions] };
}

/** Canonical domain ids a role may project into (aliases collapsed). */
export function allowedDomainsForRole(role: string | null | undefined): string[] {
  return canonicalDomainIds(roleGrantFor(role).departments);
}

function hostnameOf(origin: string | null): string | null {
  if (!origin) return null;
  try {
    return new URL(origin).hostname;
  } catch {
    return null;
  }
}

/**
 * The domain a request *asks* for: `?domain=` > `x-spine-domain` (or the web
 * proxy's projection hint) > the browser Origin's `<domain>.spineworkspace.com`.
 * Pass `param` to override the query source (e.g. `?projection=`).
 */
export function requestedDomainFromRequest(
  request: Request,
  options: { param?: string | null; host?: string | null } = {}
): RequestedDomain {
  const url = new URL(request.url);
  return resolveRequestedDomain({
    param: options.param ?? url.searchParams.get(DOMAIN_REQUEST_PARAM),
    header: request.headers.get(DOMAIN_REQUEST_HEADER) ?? request.headers.get(PROJECTION_HINT_HEADER),
    host: options.host ?? hostnameOf(request.headers.get("Origin")),
  });
}

/**
 * Internal-company tenants (IW's own). Configured, never inferred from a host,
 * a request header or a tenant name. Unset ⇒ no tenant is internal.
 */
export function isInternalCompanyTenant(
  env: { INTERNAL_COMPANY_TENANT_IDS?: string } | null | undefined,
  tenantId: string | null | undefined
): boolean {
  if (!tenantId) return false;
  const configured = (env?.INTERNAL_COMPANY_TENANT_IDS ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);
  return configured.includes(tenantId);
}
