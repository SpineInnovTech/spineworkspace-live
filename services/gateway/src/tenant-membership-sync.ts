/**
 * Runtime membership projection for any verified tenant.
 *
 * Identity (Descope tenants claim) is the membership authority.
 * D1 `tenants` / `tenant_users` is a projection, not a YAML tenant list.
 * Customer Zero is not a special case — same path as every other tenant.
 *
 * Persistence is many-to-many: one principal, many tenants, independent roles.
 * Fail closed when a required projection write does not land.
 */

import {
  SQL_TENANT_PRINCIPAL_MATCH,
  tenantMembershipRowId,
} from "@spineworkspace/types";

export interface MembershipSyncDb {
  prepare(sql: string): {
    bind(...args: unknown[]): {
      run(): Promise<{ meta?: { changes?: number } }>;
      first<T = Record<string, unknown>>(): Promise<T | null>;
    };
  };
}

export type MembershipSyncResult =
  | {
      ok: true;
      skipped: true;
    }
  | {
      ok: true;
      skipped?: false;
      tenantId: string;
      principalId: string;
      membershipId: string;
      role: "owner" | "admin" | "member";
    }
  | {
      ok: false;
      code: "MEMBERSHIP_SYNC_FAILED";
      message: string;
    };

function roleFromClaims(roles?: readonly string[]): "owner" | "admin" | "member" {
  if (roles?.includes("owner")) return "owner";
  if (roles?.includes("admin")) return "admin";
  return "member";
}

/**
 * Ensure the verified membership exists in the edge store.
 * Does not grant a tenant. Does not invent Customer Zero.
 * Returns an explicit result; callers must not continue as if the
 * projection succeeded when `ok` is false.
 */
export async function ensureVerifiedTenantMembership(
  env: { DB?: MembershipSyncDb },
  input: {
    tenantId?: string | null;
    principalId: string;
    email?: string;
    roles?: readonly string[];
  }
): Promise<MembershipSyncResult> {
  const tenantId = input.tenantId?.trim();
  const principalId = input.principalId?.trim();
  if (!tenantId || !principalId) return { ok: true, skipped: true };
  if (!env.DB) {
    return { ok: false, code: "MEMBERSHIP_SYNC_FAILED", message: "membership_store_unavailable" };
  }

  const now = new Date().toISOString();
  const email = input.email?.trim() || `${principalId}@no-email.invalid`;
  const displayName = email.split("@")[0] || principalId;
  const role = roleFromClaims(input.roles);
  const metadata = JSON.stringify({ membership_source: "verified_identity" });
  const membershipId = tenantMembershipRowId(tenantId, principalId);

  try {
    await env.DB.prepare(
      `INSERT OR IGNORE INTO tenants (id, name, slug, plan, status, settings, metadata, created_at, updated_at)
       VALUES (?, ?, ?, 'free', 'active', '{}', '{}', ?, ?)`
    )
      .bind(tenantId, tenantId, tenantId, now, now)
      .run();

    const byPrincipal = await env.DB.prepare(
      `SELECT id FROM tenant_users WHERE ${SQL_TENANT_PRINCIPAL_MATCH}`
    )
      .bind(tenantId, principalId, principalId)
      .first<{ id?: string }>();

    if (byPrincipal?.id) {
      await env.DB.prepare(
        `UPDATE tenant_users
            SET principal_id = ?, role = ?, status = 'active', email = ?, metadata = ?, updated_at = ?
          WHERE id = ?`
      )
        .bind(principalId, role, email, metadata, now, byPrincipal.id)
        .run();
    } else {
      const byEmail = await env.DB.prepare(
        `SELECT id FROM tenant_users WHERE tenant_id = ? AND lower(email) = lower(?)`
      )
        .bind(tenantId, email)
        .first<{ id?: string }>();

      if (byEmail?.id) {
        await env.DB.prepare(
          `UPDATE tenant_users
              SET principal_id = ?, role = ?, status = 'active', metadata = ?, updated_at = ?
            WHERE id = ?`
        )
          .bind(principalId, role, metadata, now, byEmail.id)
          .run();
      } else {
        await env.DB.prepare(
          `INSERT INTO tenant_users (id, tenant_id, principal_id, email, name, role, status, metadata, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, 'active', ?, ?, ?)`
        )
          .bind(membershipId, tenantId, principalId, email, displayName, role, metadata, now, now)
          .run();
      }
    }

    const persisted = await env.DB.prepare(
      `SELECT id, role FROM tenant_users WHERE ${SQL_TENANT_PRINCIPAL_MATCH} AND status = 'active'`
    )
      .bind(tenantId, principalId, principalId)
      .first<{ id?: string; role?: string }>();

    if (!persisted?.id) {
      return { ok: false, code: "MEMBERSHIP_SYNC_FAILED", message: "membership_row_missing_after_write" };
    }

    return {
      ok: true,
      tenantId,
      principalId,
      membershipId: persisted.id,
      role: (persisted.role as "owner" | "admin" | "member") || role,
    };
  } catch (err) {
    console.error("[tenant-membership-sync] failed:", err, { tenantId });
    return {
      ok: false,
      code: "MEMBERSHIP_SYNC_FAILED",
      message: err instanceof Error ? err.message : "membership_write_failed",
    };
  }
}
