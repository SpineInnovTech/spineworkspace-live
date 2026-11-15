/**
 * Platform Console interaction quality bar. ADR-2026-11-13-04.
 * Vercel informs density, scope, and status. It is not the product model.
 */

export const PLATFORM_UX_PHRASE =
  "Vercel is the Platform Console quality bar. SpineWorkspace remains the operating model.";

/** Scope deepens. The shell does not change. */
export const PLATFORM_SCOPE_CHAIN = ["tenant", "workspace", "account", "work"] as const;

export const PLATFORM_SCOPE_TOOLTIP =
  "Tenant, then workspace, then account, then work. The shell stays the same. Only the scope and the available controls change.";

export function platformScopeLabel(tenantId: string, workspaceId: string): string {
  return `${tenantId} / ${workspaceId}`;
}
