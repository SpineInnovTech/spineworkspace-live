/**
 * Customer Zero membership sync — verified Descope tenant claim only.
 * Email domain is not a tenant and does not grant owner/admin.
 */

import { CUSTOMER_ZERO_TENANT_ID } from "@spineworkspace/types";
import type { Env } from "./index";

export interface CustomerZeroProfile {
  tenant_id: string;
  org_id: string;
  team_id: string;
  role: "owner" | "admin" | "member";
  department: string;
  awareness_profile_id: string;
}

function roleFromClaims(roles?: readonly string[]): "owner" | "admin" | "member" {
  if (roles?.includes("owner")) return "owner";
  if (roles?.includes("admin")) return "admin";
  return "member";
}

export function resolveCustomerZeroProfile(
  email: string,
  roles?: readonly string[]
): CustomerZeroProfile {
  return {
    tenant_id: CUSTOMER_ZERO_TENANT_ID,
    org_id: "org-iw-customer-zero",
    team_id: "team-iw-customer-zero",
    role: roleFromClaims(roles),
    department: "bizops",
    awareness_profile_id: "awareness-cz-founder",
  };
}

/**
 * Ensure a Customer Zero member exists in tenant_users when the verified
 * identity already carries the CZ tenant claim. Email domain alone is not
 * membership. Idempotent.
 */
export async function ensureCustomerZeroMembership(
  env: Env,
  email: string,
  principalId: string,
  opts?: { tenantId?: string | null; roles?: readonly string[] }
): Promise<void> {
  if (opts?.tenantId !== CUSTOMER_ZERO_TENANT_ID || !env.DB || !principalId) return;

  const profile = resolveCustomerZeroProfile(email, opts.roles);
  const now = new Date().toISOString();
  const displayName = email?.split("@")[0] || principalId;
  const metadata = JSON.stringify({
    customer_zero: true,
    department: profile.department,
  });

  try {
    await env.DB.prepare(
      `INSERT OR IGNORE INTO tenants (id, name, slug, plan, status, settings, metadata, created_at, updated_at)
       VALUES (?, 'SpineWorkspace (Customer Zero)', 'iw-customer-zero', 'enterprise', 'active',
         '{"customer_zero":true,"promoted":true,"twin_enabled":true}', '{}', ?, ?)`
    )
      .bind(CUSTOMER_ZERO_TENANT_ID, now, now)
      .run();

    const updated = await env.DB.prepare(
      `UPDATE tenant_users SET id = ?, role = ?, status = 'active', metadata = ?, updated_at = ?
        WHERE tenant_id = ? AND email = ?`
    )
      .bind(principalId, profile.role, metadata, now, CUSTOMER_ZERO_TENANT_ID, email)
      .run();

    if (!updated.meta.changes) {
      await env.DB.prepare(
        `INSERT INTO tenant_users (id, tenant_id, email, name, role, status, metadata, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, 'active', ?, ?, ?)`
      )
        .bind(
          principalId,
          CUSTOMER_ZERO_TENANT_ID,
          email,
          displayName,
          profile.role,
          metadata,
          now,
          now
        )
        .run();
    }
  } catch (err) {
    console.error("[customer-zero] membership sync failed:", err, { email });
  }
}

export function customerZeroHasTwinEntitlement(tenantId: string): boolean {
  return tenantId === CUSTOMER_ZERO_TENANT_ID;
}
