"use client";

/**
 * use-hydrate-projection stub — returns null projection with loading: false
 * so that L1 domain views render without the full Spine SSOT infrastructure.
 */

export function useHydrateProjection<T = unknown>(
  _domain: string
): { data: T | null; loading: boolean; error: null } {
  return { data: null, loading: false, error: null };
}

/**
 * Compatibility seam for the PR #3 domain views. The standalone Workbench
 * does not own the Projection Engine, so table hydration intentionally
 * resolves to an empty collection until the Gateway supplies a projection.
 */
export function useHydrateDomainTable<T = unknown>(
  _domain: string,
  _table: string
): { data: T[]; loading: boolean; error: null } {
  return { data: [], loading: false, error: null };
}
