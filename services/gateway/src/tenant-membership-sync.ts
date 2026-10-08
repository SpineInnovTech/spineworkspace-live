/**
 * Runtime membership projection for any verified tenant.
 *
 * Identity (Descope tenants claim) is the membership authority.
 * D1 `tenants` / `tenant_users` is a projection, not a YAML tenant list.
 * Customer Zero is not a special case — same path as every other tenant.
 */

export interface MembershipSyncDb {
  prepare(sql: string): {
    bind(...args: unknown[]): {
      run(): Promise<{ meta?: { changes?: number } }>;
    };
  };
}

function roleFromClaims(roles?: readonly string[]): "owner" | "admin" | "member" {
  if (roles?.includes("owner")) return "owner";
  if (roles?.includes("admin")) return "admin";
  return "member";
}

/**
 * Ensure the verified membership exists in the edge store.
 * Does not grant a tenant. Does not invent Customer Zero.
 */
export async function ensureVerifiedTenantMembership(
  env: { DB?: MembershipSyncDb },
  input: {
    tenantId?: string | null;
    principalId: string;
    email?: string;
    roles?: readonly string[];
  }
): Promise<void> {
  const tenantId = input.tenantId?.trim();
  if (!tenantId || !env.DB || !input.principalId) return;

  const now = new Date().toISOString();
  const email = input.email?.trim() || `${input.principalId}@no-email.invalid`;
  const displayName = email.split("@")[0] || input.principalId;
  const role = roleFromClaims(input.roles);
  const metadata = JSON.stringify({ membership_source: "verified_identity" });

  try {
    await env.DB.prepare(
      `INSERT OR IGNORE INTO tenants (id, name, slug, plan, status, settings, metadata, created_at, updated_at)
       VALUES (?, ?, ?, 'free', 'active', '{}', '{}', ?, ?)`
    )
      .bind(tenantId, tenantId, tenantId, now, now)
      .run();

    const updated = await env.DB.prepare(
      `UPDATE tenant_users SET id = ?, role = ?, status = 'active', metadata = ?, updated_at = ?
        WHERE tenant_id = ? AND email = ?`
    )
      .bind(input.principalId, role, metadata, now, tenantId, email)
      .run();

    if (!updated.meta?.changes) {
      await env.DB.prepare(
        `INSERT INTO tenant_users (id, tenant_id, email, name, role, status, metadata, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, 'active', ?, ?, ?)`
      )
        .bind(input.principalId, tenantId, email, displayName, role, metadata, now, now)
        .run();
    }
  } catch (err) {
    console.error("[tenant-membership-sync] failed:", err, { tenantId });
  }
}
