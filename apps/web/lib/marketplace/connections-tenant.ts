/**
 * Marketplace connection reads use the authenticated tenant.
 * A query value may only confirm that tenant.
 */
export function assertedConnectionsTenant(
  authTenantId: string,
  requestedTenant: string | null | undefined
): { ok: true; tenantId: string } | { ok: false; code: "TENANT_MISMATCH" } {
  const requested = requestedTenant?.trim() || "";
  if (requested && requested !== authTenantId) {
    return { ok: false, code: "TENANT_MISMATCH" };
  }
  return { ok: true, tenantId: authTenantId };
}
