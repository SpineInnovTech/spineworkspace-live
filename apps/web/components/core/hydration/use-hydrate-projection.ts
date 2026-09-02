"use client";

/**
 * Hydration compatibility seam — NOT the product hydration path.
 *
 * The hydrated, governed projection path is: Workbench route →
 * projection-route-loader → domain-view-shell (AuthorizedProjectionPayload
 * from the Gateway). That path serves real Spine state and is the canonical
 * Work surface.
 *
 * These hooks serve the 200+ legacy domain views that predate the routed
 * Workbench. They return a stable empty contract so legacy views render
 * honest empty states instead of fabricated data — they intentionally do NOT
 * fetch, because migrating 200+ views to live reads is a dedicated migration
 * (see .opencode/plans/onboarding-canon-rebuild.md Phase 5+), not a side
 * effect of onboarding work.
 *
 * Migration rule: new surfaces must consume the routed projection path, never
 * this seam.
 */

export function useHydrateProjection<T = unknown>(
  _domain: string
): { data: T | null; loading: boolean; error: null } {
  return { data: null, loading: false, error: null };
}

/**
 * Compatibility seam for the PR #3 domain views. The standalone Workbench
 * does not own the Projection Engine, so table hydration intentionally
 * resolves to an empty collection until a view migrates to the routed
 * projection path.
 */
export function useHydrateDomainTable<T = unknown>(
  _domain: string,
  _table: string
): { data: T[]; loading: boolean; error: null } {
  return { data: [], loading: false, error: null };
}
