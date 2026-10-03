/**
 * A person who is not Customer Zero gets their own workspace tenant.
 * The id is derived from the authenticated principal, never from the request body.
 */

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
  return tenantId === CUSTOMER_ZERO_TENANT_ID ? "tenant-external-user" : tenantId;
}

export async function findExternalWorkspace(
  db: WorkspaceDb,
  userId: string
): Promise<{ tenantId: string; role: string } | null> {
  const row = await db
    .prepare("SELECT tenant_id, role FROM tenant_users WHERE id = ? AND status = 'active' LIMIT 1")
    .bind(userId)
    .first<{ tenant_id?: string; role?: string }>();
  if (!row?.tenant_id || row.tenant_id === CUSTOMER_ZERO_TENANT_ID) return null;
  return { tenantId: row.tenant_id, role: row.role || "member" };
}

export async function provisionExternalWorkspace(
  db: WorkspaceDb,
  input: { userId: string; email: string }
): Promise<{ tenantId: string; created: boolean; role: "owner" }> {
  const existing = await db
    .prepare("SELECT tenant_id FROM tenant_users WHERE id = ? AND status = 'active' LIMIT 1")
    .bind(input.userId)
    .first<{ tenant_id?: string }>();
  if (existing?.tenant_id && existing.tenant_id !== CUSTOMER_ZERO_TENANT_ID) {
    return { tenantId: existing.tenant_id, created: false, role: "owner" };
  }

  const tenantId = externalWorkspaceTenantId(input.userId);
  const now = new Date().toISOString();
  await db
    .prepare(
      `INSERT OR IGNORE INTO tenants (id, name, slug, plan, status, created_at, updated_at)
       VALUES (?, ?, ?, 'free', 'active', ?, ?)`
    )
    .bind(tenantId, input.email || tenantId, tenantId, now, now)
    .run();
  await db
    .prepare(
      `INSERT OR IGNORE INTO tenant_spine_config (tenant_id, domains, industry, schema_version, subscription_tier, created_at, updated_at)
       VALUES (?, ?, 'unknown', '1', 'free', ?, ?)`
    )
    .bind(tenantId, JSON.stringify(["personal"]), now, now)
    .run();
  await db
    .prepare(
      `INSERT OR IGNORE INTO tenant_users (id, tenant_id, email, role, status, created_at, updated_at)
       VALUES (?, ?, ?, 'owner', 'active', ?, ?)`
    )
    .bind(input.userId, tenantId, input.email, now, now)
    .run();
  return { tenantId, created: true, role: "owner" };
}
