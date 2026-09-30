/**
 * Descope auth adapter — Gateway backend validation only.
 *
 * Deny-by-default: authentication does NOT manufacture tenant membership,
 * workspace authority, or role. A valid token without a trusted tenant
 * binding returns empty tenantId — never a fabricated tenant from email.
 *
 * Customer Zero gets tenantId = "iw-customer-zero" but role is only
 * assigned when the Descope principal carries explicit roles.
 */

import { isCustomerZeroEmail } from "@spineworkspace/types";

export type Surface = "spineworkspace-web" | "spineworkspace-api" | "iw-mcp";

export interface VerifiedPrincipal {
  userId: string;
  email?: string;
  name?: string;
  roles: readonly string[];
  tenantId: string;
  organizationId?: string;
  surface: Surface;
  /** Immutable adapter identity minted into the access key (customClaims).
   *  Present only for host-class principals; never request-derived. */
  hostAdapter?: string;
  isAgent?: boolean;
  agentId?: string;
  delegationRef?: string;
  issuedAt?: number;
  expiresAt?: number;
}

export interface DescopePrincipal {
  userId: string;
  email?: string;
  name?: string;
  roles?: string[];
  tenants?: readonly (string | { id?: string })[];
  /** Access-key custom claim binding the credential to one host adapter. */
  hostAdapter?: string;
}

export interface MapDescopePrincipalOptions {
  surface: Surface;
  now?: number;
  /** Deployment's Customer Zero domain — defaults to the canonical
   *  spineworkspace.com; other deployments pass their own (env-driven). */
  customerZeroDomain?: string;
}

export interface ValidateDescopeOptions {
  surface: Surface;
}

export function mapDescopePrincipal(
  input: DescopePrincipal,
  options: MapDescopePrincipalOptions = { surface: "spineworkspace-web" }
): VerifiedPrincipal {
  const now = Math.floor((options.now ?? Date.now()) / 1000);
  const email = input.email?.toLowerCase();
  const domain = email?.split("@")[1]?.toLowerCase();
  const isCustomerZero = isCustomerZeroEmail(email, { domain: options.customerZeroDomain });

  let tenantId = "";
  let organizationId: string | undefined;
  let roles = input.roles?.filter(Boolean) ?? [];

  if (isCustomerZero) {
    tenantId = "iw-customer-zero";
    organizationId = "spineworkspace";
    // Do NOT auto-assign owner — only use roles the principal actually carries.
    // If Descope provides no roles, the principal gets no privileges.
  } else if (input.tenants?.length) {
    // The Descope `tenants` claim is the trusted membership binding — it is
    // server-issued, not email-derived. This covers host access keys (canon 26:
    // `dct`/tenants on the exchanged token, no email present) and federated
    // users alike.
    const matched = input.tenants.find((rawTenant) => {
      if (!rawTenant) return false;
      const tenantIdCandidate = typeof rawTenant === "string" ? rawTenant : rawTenant.id;
      return Boolean(tenantIdCandidate);
    });
    tenantId =
      typeof matched === "string"
        ? matched
        : matched?.id && matched.id.length > 0
          ? matched.id
          : "";
    if (tenantId === "iw-customer-zero") organizationId = "spineworkspace";
    // Host identity class (canon 26): a principal with no email carrying a
    // tenant binding is a Descope access key — a runtime, not a human.
    // "host" is an identity class, not a privilege: it is narrower than
    // member on human surfaces and only gates host-scoped capabilities
    // (e.g. fetch_secret_refs, whose adapter/package/tenant gates still run).
    if (!email && tenantId && !roles.length) roles = ["host"];
    // No email-based tenant fabrication. If no trusted tenant binding exists,
    // tenantId stays empty — the AuthorityResolver will deny.
  }
  // Non-Customer Zero without tenant bindings: tenantId stays "".
  // Authentication != tenant membership.

  return {
    userId: input.userId || `user-${email?.split("@")[0] ?? "unknown"}`,
    email,
    name: input.name,
    roles,
    tenantId,
    organizationId,
    hostAdapter: input.hostAdapter,
    surface: options.surface,
    issuedAt: now,
    expiresAt: now + 86400,
  };
}

export function classifyTenantFromDescope(email?: string, customerZeroDomain?: string): {
  tenantId: string;
  organizationId?: string;
  roles: string[];
} {
  if (!email) return { tenantId: "", roles: [] };
  if (isCustomerZeroEmail(email, { domain: customerZeroDomain })) {
    // Customer Zero: known tenant, but no auto-role from email alone.
    return { tenantId: "iw-customer-zero", organizationId: "spineworkspace", roles: [] };
  }
  // Non-Customer Zero: no email-based tenant fabrication.
  // Tenant must come from a trusted Descope tenant binding, not from email.
  return { tenantId: "", roles: [] };
}
