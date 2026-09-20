/**
 * Descope auth adapter — Gateway backend validation only.
 *
 * Frontend/vis-ui ownership: browser session acquisition is handled elsewhere.
 * This module owns server-side session validation and principal mapping only.
 */

import { isCustomerZeroEmail } from "@integratewise/types";

export type Surface = "integratewise-web" | "integratewise-api" | "iw-mcp";

export interface VerifiedPrincipal {
  userId: string;
  email?: string;
  name?: string;
  roles: readonly string[];
  tenantId: string;
  organizationId?: string;
  surface: Surface;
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
}

export interface MapDescopePrincipalOptions {
  surface: Surface;
  now?: number;
  /** Deployment's Customer Zero domain — defaults to the canonical
   *  integratewise.ai; other deployments pass their own (env-driven). */
  customerZeroDomain?: string;
}

export interface ValidateDescopeOptions {
  surface: Surface;
}

export function mapDescopePrincipal(
  input: DescopePrincipal,
  options: MapDescopePrincipalOptions = { surface: "integratewise-web" }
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
    organizationId = "integratewise";
    if (!roles.length) roles = ["owner"];
  } else if (domain && input.tenants?.length) {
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
    if (!tenantId && email) {
      tenantId = `tenant-${email.split("@")[0]}`;
    }
  } else if (email) {
    tenantId = `tenant-${email.split("@")[0]}`;
  }

  return {
    userId: input.userId || `user-${email?.split("@")[0] ?? "unknown"}`,
    email,
    name: input.name,
    roles,
    tenantId,
    organizationId,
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
    return { tenantId: "iw-customer-zero", organizationId: "integratewise", roles: ["owner"] };
  }
  return { tenantId: `tenant-${email.split("@")[0]}`, roles: ["member"] };
}
