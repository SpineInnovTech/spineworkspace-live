/**
 * First-org onboarding for a principal with no verified membership yet.
 * The tenant id is derived from the authenticated principal, never from the
 * request body, and never from a default tenant constant.
 *
 * Provisioning writes, in order: tenants → tenant_spine_config → tenant_users
 * (owner) → workspaces (primary). Every write is INSERT OR IGNORE so re-running
 * onboarding is idempotent. The owner membership is verified after the writes:
 * `INSERT OR IGNORE` silently skips a row that violates NOT NULL (live test D1
 * `tenant_users.name` is NOT NULL), which previously left an orphan tenant and
 * a user stuck in onboarding.
 *
 * Membership is many-to-many. `id` is the membership row; `principal_id` is the
 * person. First-org minting runs only when the principal has zero memberships.
 */

import {
  FORBIDDEN_TENANT_FALLBACKS,
  SQL_PRINCIPAL_MATCH,
  tenantMembershipRowId,
} from "@spineworkspace/types";

export const CUSTOMER_ZERO_TENANT_ID = "iw-customer-zero";

export interface WorkspaceDb {
  prepare(sql: string): {
    bind(...args: unknown[]): {
      first<T = Record<string, unknown>>(): Promise<T | null>;
      all<T = Record<string, unknown>>(): Promise<{ results?: T[] }>;
      run(): Promise<{ meta?: { changes?: number } }>;
    };
  };
}

export function externalWorkspaceTenantId(userId: string): string {
  const slug = userId
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  const tenantId = `tenant-${slug || "user"}`;
  if ((FORBIDDEN_TENANT_FALLBACKS as readonly string[]).includes(tenantId)) {
    return "tenant-external-user";
  }
  return tenantId;
}

/**
 * Primary workspace id for a tenant. Deterministic so the provisioning write
 * is idempotent. Same rule for every tenant, including Customer Zero.
 */
export function externalPrimaryWorkspaceId(tenantId: string): string {
  return `ws-${tenantId}`;
}

export async function listPrincipalMemberships(
  db: WorkspaceDb,
  userId: string
): Promise<Array<{ tenantId: string; role: string }>> {
  const result = await db
    .prepare(
      `SELECT tenant_id, role FROM tenant_users
        WHERE ${SQL_PRINCIPAL_MATCH} AND status = 'active'`
    )
    .bind(userId, userId)
    .all<{ tenant_id?: string; role?: string }>();
  const seen = new Set<string>();
  const memberships: Array<{ tenantId: string; role: string }> = [];
  for (const row of result.results ?? []) {
    if (!row.tenant_id || seen.has(row.tenant_id)) continue;
    seen.add(row.tenant_id);
    memberships.push({ tenantId: row.tenant_id, role: row.role || "member" });
  }
  return memberships;
}

export async function findExternalWorkspace(
  db: WorkspaceDb,
  userId: string
): Promise<{ tenantId: string; role: string } | null> {
  const memberships = await listPrincipalMemberships(db, userId);
  if (memberships.length !== 1) return null;
  return memberships[0];
}

/**
 * Resolve the primary `workspaces` row for a tenant.
 */
export async function findTenantPrimaryWorkspaceId(
  db: WorkspaceDb,
  tenantId: string
): Promise<string | null> {
  if (!tenantId) return null;
  try {
    const row = await db
      .prepare("SELECT id FROM workspaces WHERE tenant_id = ? ORDER BY created_at ASC LIMIT 1")
      .bind(tenantId)
      .first<{ id?: string }>();
    return row?.id || null;
  } catch {
    return null;
  }
}

async function ensurePrimaryWorkspace(
  db: WorkspaceDb,
  tenantId: string,
  now: string
): Promise<string> {
  const workspaceId = externalPrimaryWorkspaceId(tenantId);
  await db
    .prepare(
      `INSERT OR IGNORE INTO workspaces (id, tenant_id, name, type, settings, created_at, updated_at)
       VALUES (?, ?, 'Primary', 'production', ?, ?, ?)`
    )
    .bind(workspaceId, tenantId, JSON.stringify({ provisioned_by: "onboarding" }), now, now)
    .run();
  return (await findTenantPrimaryWorkspaceId(db, tenantId)) ?? workspaceId;
}

export async function provisionExternalWorkspace(
  db: WorkspaceDb,
  input: { userId: string; email: string; name?: string }
): Promise<{ tenantId: string; workspaceId: string; created: boolean; role: "owner" }> {
  const now = new Date().toISOString();
  const memberships = await listPrincipalMemberships(db, input.userId);
  if (memberships.length > 1) {
    throw new Error("onboarding_membership_ambiguous");
  }
  if (memberships.length === 1) {
    const tenantId = memberships[0].tenantId;
    const workspaceId = await ensurePrimaryWorkspace(db, tenantId, now);
    return { tenantId, workspaceId, created: false, role: "owner" };
  }

  const tenantId = externalWorkspaceTenantId(input.userId);
  const email = input.email || `${input.userId}@no-email.invalid`;
  const name = input.name || email.split("@")[0] || input.userId;
  const membershipId = tenantMembershipRowId(tenantId, input.userId);
  await db
    .prepare(
      `INSERT OR IGNORE INTO tenants (id, name, slug, plan, status, created_at, updated_at)
       VALUES (?, ?, ?, 'free', 'active', ?, ?)`
    )
    .bind(tenantId, input.email || tenantId, tenantId, now, now)
    .run();
  // Best effort: stores that carry the canonical `tenants.tenant_id` alias
  // (context-fetch resolves tenants by it) get it populated. Stores without
  // the column ignore this.
  try {
    await db
      .prepare("UPDATE tenants SET tenant_id = ? WHERE id = ? AND tenant_id IS NULL")
      .bind(tenantId, tenantId)
      .run();
  } catch {
    // column absent on this store
  }
  await db
    .prepare(
      `INSERT OR IGNORE INTO tenant_spine_config (tenant_id, domains, industry, schema_version, subscription_tier, created_at, updated_at)
       VALUES (?, ?, 'unknown', '1', 'free', ?, ?)`
    )
    .bind(tenantId, JSON.stringify(["personal"]), now, now)
    .run();
  await db
    .prepare(
      `INSERT OR IGNORE INTO tenant_users (id, tenant_id, principal_id, email, name, role, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 'owner', 'active', ?, ?)`
    )
    .bind(membershipId, tenantId, input.userId, email, name, now, now)
    .run();

  const membership = await db
    .prepare(
      `SELECT tenant_id FROM tenant_users
        WHERE tenant_id = ? AND ${SQL_PRINCIPAL_MATCH} AND status = 'active'`
    )
    .bind(tenantId, input.userId, input.userId)
    .first<{ tenant_id?: string }>();
  if (membership?.tenant_id !== tenantId) {
    throw new Error("onboarding_membership_not_created");
  }

  const workspaceId = await ensurePrimaryWorkspace(db, tenantId, now);
  return { tenantId, workspaceId, created: true, role: "owner" };
}
