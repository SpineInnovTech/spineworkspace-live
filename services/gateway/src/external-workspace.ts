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
 */

import { FORBIDDEN_TENANT_FALLBACKS } from "@spineworkspace/types";

export const CUSTOMER_ZERO_TENANT_ID = "iw-customer-zero";

export interface WorkspaceDb {
  prepare(sql: string): {
    bind(...args: unknown[]): {
      first<T = Record<string, unknown>>(): Promise<T | null>;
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

export async function findExternalWorkspace(
  db: WorkspaceDb,
  userId: string
): Promise<{ tenantId: string; role: string } | null> {
  const count = await db
    .prepare("SELECT COUNT(*) AS n FROM tenant_users WHERE id = ? AND status = 'active'")
    .bind(userId)
    .first<{ n?: number }>();
  if (Number(count?.n) !== 1) return null;
  const row = await db
    .prepare("SELECT tenant_id, role FROM tenant_users WHERE id = ? AND status = 'active'")
    .bind(userId)
    .first<{ tenant_id?: string; role?: string }>();
  if (!row?.tenant_id) return null;
  return { tenantId: row.tenant_id, role: row.role || "member" };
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
  const existing = await db
    .prepare("SELECT tenant_id FROM tenant_users WHERE id = ? AND status = 'active' LIMIT 1")
    .bind(input.userId)
    .first<{ tenant_id?: string }>();
  if (existing?.tenant_id) {
    // Tenants provisioned before the workspaces write existed get one now.
    const workspaceId = await ensurePrimaryWorkspace(db, existing.tenant_id, now);
    return { tenantId: existing.tenant_id, workspaceId, created: false, role: "owner" };
  }

  const tenantId = externalWorkspaceTenantId(input.userId);
  // tenant_users.email is globally UNIQUE and NOT NULL on the live stores.
  const email = input.email || `${input.userId}@no-email.invalid`;
  const name = input.name || email.split("@")[0] || input.userId;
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
      `INSERT OR IGNORE INTO tenant_users (id, tenant_id, email, name, role, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'owner', 'active', ?, ?)`
    )
    .bind(input.userId, tenantId, email, name, now, now)
    .run();

  const membership = await db
    .prepare("SELECT tenant_id FROM tenant_users WHERE id = ? AND status = 'active' LIMIT 1")
    .bind(input.userId)
    .first<{ tenant_id?: string }>();
  if (membership?.tenant_id !== tenantId) {
    // Most likely the email already belongs to another tenant (UNIQUE), or a
    // NOT NULL column is missing. Fail loudly instead of returning a tenant
    // the caller cannot be resolved into.
    throw new Error("onboarding_membership_not_created");
  }

  const workspaceId = await ensurePrimaryWorkspace(db, tenantId, now);
  return { tenantId, workspaceId, created: true, role: "owner" };
}
