/** Hybrid D1: legacy tenants use `id`/`slug`; context-fetch FKs use `tenant_id`. */
export async function resolveActiveTenant(
  db: D1Database,
  tenantId: string
): Promise<{ status: string; registryTenantId: string } | null> {
  const row = await db
    .prepare(
      `SELECT status, tenant_id, id, slug
         FROM tenants
        WHERE tenant_id = ?1 OR id = ?1 OR slug = ?1
        LIMIT 1`
    )
    .bind(tenantId)
    .first<{ status: string; tenant_id: string | null; id: string; slug: string }>();
  if (!row) return null;
  const registryTenantId =
    tenantId === row.id || tenantId === row.slug
      ? tenantId
      : row.tenant_id?.trim() || row.id;
  return { status: row.status, registryTenantId };
}
