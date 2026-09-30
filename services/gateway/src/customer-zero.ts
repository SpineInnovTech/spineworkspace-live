/**
 * Customer Zero provisioning — JIT membership for @spineworkspace.com users.
 */

import {
  CUSTOMER_ZERO_TENANT_ID,
  CUSTOMER_ZERO_FOUNDER_EMAILS,
  isCustomerZeroEmail,
} from "@spineworkspace/types";
import type { Env } from "./index";

export interface CustomerZeroProfile {
  tenant_id: string;
  org_id: string;
  team_id: string;
  role: "owner" | "admin" | "member";
  department: string;
  awareness_profile_id: string;
}

export function resolveCustomerZeroProfile(email: string): CustomerZeroProfile {
  const isFounder = (CUSTOMER_ZERO_FOUNDER_EMAILS as readonly string[]).includes(email);
  return {
    tenant_id: CUSTOMER_ZERO_TENANT_ID,
    org_id: "org-iw-customer-zero",
    team_id: "team-iw-customer-zero",
    role: isFounder ? "owner" : "admin",
    department: "bizops",
    awareness_profile_id: "awareness-cz-founder",
  };
}

/**
 * Ensure a Customer Zero member exists in tenant_users. Membership is keyed
 * by the authenticated principal id (the identity authority's user id — for
 * Descope sessions, the JWT `sub`), which is what downstream resolvers query.
 * Allowed when the email is on the Customer Zero domain OR when the verified
 * Descope tenant membership already resolves to the CZ tenant.
 * Idempotent — safe on every authenticated request.
 */
export async function ensureCustomerZeroMembership(
  env: Env,
  email: string,
  principalId: string,
  opts?: { tenantId?: string | null }
): Promise<void> {
  const isMember =
    isCustomerZeroEmail(email) || opts?.tenantId === CUSTOMER_ZERO_TENANT_ID;
  if (!isMember || !env.DB || !principalId) return;

  const profile = resolveCustomerZeroProfile(email);
  const now = new Date().toISOString();
  const displayName = email.split("@")[0];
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

    // Portable upsert: the dev and test tenant stores enforce different unique
    // constraints (tenant_id+email vs email), so UPDATE first and INSERT only
    // when no row matched. `id` is re-keyed to the authenticated principal id
    // so downstream resolvers can find the member by identity-authority id.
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
    console.error("[customer-zero] JIT membership failed:", err, { email });
  }
}

export function customerZeroHasTwinEntitlement(tenantId: string): boolean {
  return tenantId === CUSTOMER_ZERO_TENANT_ID;
}
