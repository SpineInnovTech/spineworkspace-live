/**
 * Module Resolver — Dynamic Navigation Resolution
 *
 * Replaces hardcoded DOMAIN_CONTENT_MAP with dynamic resolution from:
 *   tenant_spine_config x product_catalog x user role/permissions
 *
 * Ensures each user sees 8-15 modules, never 132 domain x industry combinations.
 */

import type { UserContext, TenantContext, ProjectedModule } from "./use-projection";

// ─── Role-Based Module Filtering ───────────────────────────────────────────────

const ROLE_MODULE_PERMISSIONS: Record<string, string[]> = {
  owner: ["*"],
  admin: ["*"],
  manager: ["workspace", "connectors", "knowledge", "goals", "workflows", "analytics"],
  member: ["workspace", "connectors", "knowledge", "goals"],
  viewer: ["workspace", "knowledge"],
};

function roleCanAccessModule(role: string, moduleCategory: string): boolean {
  const perms = ROLE_MODULE_PERMISSIONS[role] || [];
  if (perms.includes("*")) return true;
  return perms.includes(moduleCategory);
}

// ─── Depth-Based Rendering Mode ────────────────────────────────────────────────

export type RenderMode = "tile" | "card" | "table" | "canvas";

export function getRenderMode(depth: number): RenderMode {
  if (depth <= 1) return "tile";
  if (depth <= 2) return "card";
  if (depth <= 3) return "table";
  return "canvas";
}

// ─── Two Views Resolution ────────────────────────────────────────────────────
//
// Role-specific view rule:
// - work: modules for the user's single primary department only
// - personal: user-scoped modules not tied to department

export interface ViewModules {
  work: ProjectedModule[];
  personal: ProjectedModule[];
}

export function resolveViews(
  projectedModules: ProjectedModule[],
  user: UserContext,
  tenant: TenantContext
): ViewModules {
  const workModules: ProjectedModule[] = [];
  const personalModules: ProjectedModule[] = [];
  const seen = new Set<string>();

  for (const mod of projectedModules) {
    if (seen.has(mod.id)) continue;
    seen.add(mod.id);

    // Department modules belong to the single primary work view when
    // they match the user's department by entity type or module id.
    if (
      mod.entityTypes.some((et) => et.startsWith(user.department)) ||
      mod.id.includes(user.department)
    ) {
      workModules.push(mod);
      continue;
    }

    // Personal modules are non-department user-scoped modules.
    if (mod.id.includes("personal") || mod.id.includes("task") || mod.id.includes("calendar")) {
      personalModules.push(mod);
    }
  }

  return { work: workModules, personal: personalModules };
}

// ─── Module Resolver from Raw Data ─────────────────────────────────────────────

export interface RawProduct {
  id: string;
  name: string;
  surface: string;
  twin_tier: number;
  entity_types?: string[];
  nav_items?: RawNavItem[];
}

export interface RawNavItem {
  id: string;
  label: string;
  path: string;
  icon?: string;
  category?: string;
  min_depth?: number;
  max_depth?: number;
}

export function resolveModules(
  products: RawProduct[],
  entitledProductIds: Set<string>,
  user: UserContext,
  tenant: TenantContext
): ProjectedModule[] {
  const modules: ProjectedModule[] = [];
  const seen = new Set<string>();

  const depth = tenant.depthMatrix[tenant.industryVertical]?.[user.department] || 1;

  for (const product of products) {
    if (!entitledProductIds.has(product.id)) continue;

    // Twin tier check
    const userTwinLevel =
      tenant.twinTier === "full_twin" ? 3 : tenant.twinTier === "basic_twin" ? 2 : 1;
    if (product.twin_tier > userTwinLevel) continue;

    for (const nav of product.nav_items || []) {
      // Deduplicate
      if (seen.has(nav.id)) continue;
      seen.add(nav.id);

      // Depth filter
      if ((nav.min_depth || 1) > depth) continue;
      if (nav.max_depth && depth > nav.max_depth) continue;

      // Role filter
      if (nav.category && !roleCanAccessModule(user.role, nav.category)) continue;

      modules.push({
        id: nav.id,
        label: nav.label,
        path: nav.path,
        icon: nav.icon || "box",
        entityTypes: product.entity_types || [],
        depth,
      });
    }
  }

  // Sort by depth (shallow first), then label
  modules.sort((a, b) => {
    if (a.depth !== b.depth) return a.depth - b.depth;
    return a.label.localeCompare(b.label);
  });

  // Cap at 15 modules
  return modules.slice(0, 15);
}
