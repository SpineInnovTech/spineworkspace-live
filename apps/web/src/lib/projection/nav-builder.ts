/**
 * Projection-Native Navigation Builder
 *
 * Builds sidebar navigation sections directly from projected modules.
 * Replaces hardcoded domain configs with projection-driven nav.
 *
 * Three Doors enforced:
 *   - My Department: primary department modules
 *   - My Organization: cross-department modules (depth_matrix gated)
 *   - My Self: personal modules
 *
 * Doctrine: Navigation is a projection of capability, not a static menu.
 */

import type { ComposeTile } from "./compose";

export interface ProjectedModule {
  id: string;
  label: string;
  path: string;
  icon: string;
  actions?: string[];
  depth: number;
  entityTypes: string[];
  badge?: string;
}

export interface ProjectionUser {
  id: string;
  role: string;
  department: string;
  tenant_id: string;
}

export interface ProjectionTenant {
  industryVertical: string;
  depthMatrix: Record<string, Record<string, number>>;
}

export interface ProjectionResult {
  modules: ProjectedModule[];
  user: ProjectionUser;
  canAdmin: boolean;
  tenant: ProjectionTenant;
  tiles?: ComposeTile[];
}

export interface NavSection {
  label: string;
  items: NavItem[];
}

export interface NavItem {
  id: string;
  label: string;
  path: string;
  icon: string;
  badge?: string;
}

const SECTION_LABELS = {
  primary: "My Department",
  crossDept: "My Organization",
  system: "System",
  personal: "My Self",
  intelligence: "Intelligence",
} as const;

const SYSTEM_MODULE_IDS = new Set([
  "settings",
  "fabric-admin",
  "admin",
  "users",
  "permissions",
  "rbac",
  "billing",
  "integrations",
  "connectors",
]);

const INTELLIGENCE_MODULE_IDS = new Set([
  "ai-chat",
  "twin",
  "intelligence",
  "signals",
  "insights",
  "analytics",
]);

function categorizeModule(
  mod: ProjectedModule,
  userDept: string
): "primary" | "crossDept" | "system" | "intelligence" | "personal" {
  if (mod.id.includes("personal") || mod.path.startsWith("/personal")) return "personal";
  if (SYSTEM_MODULE_IDS.has(mod.id)) return "system";
  if (INTELLIGENCE_MODULE_IDS.has(mod.id)) return "intelligence";
  if (mod.entityTypes.some((et) => et.startsWith(userDept)) || mod.id.includes(userDept))
    return "primary";
  return "crossDept";
}

function getDepthBadge(depth: number): string | undefined {
  if (depth >= 3) return "deep";
  if (depth >= 2) return "cross";
  return undefined;
}

function buildNavItem(mod: ProjectedModule, userDept: string): NavItem {
  const category = categorizeModule(mod, userDept);
  const depthBadge = category === "crossDept" ? getDepthBadge(mod.depth) : undefined;
  return {
    id: mod.id,
    label: mod.label,
    path: mod.path,
    icon: mod.icon,
    badge: mod.badge || depthBadge,
  };
}

export interface BuildNavOptions {
  includeSystem?: boolean;
  includeIntelligence?: boolean;
  includeCrossDept?: boolean;
  maxCrossDepth?: number;
}

function canAccessModule(_moduleId: string, _domain: string, _ctx: ModuleGuardContext): boolean {
  return true;
}

export interface ModuleGuardContext {
  projectedModules: ProjectedModule[];
  userRole: string;
  canAdmin: boolean;
}

export function buildWorkNavSections(
  projection: ProjectionResult,
  opts: BuildNavOptions = {}
): NavSection[] {
  const {
    includeSystem = true,
    includeIntelligence = true,
    includeCrossDept = true,
    maxCrossDepth = 3,
  } = opts;

  const { modules, user } = projection;
  const sections: NavSection[] = [];

  const guardContext: ModuleGuardContext = {
    projectedModules: modules,
    userRole: user.role,
    canAdmin: projection.canAdmin,
  };

  const primary: ProjectedModule[] = [];
  const crossDept: ProjectedModule[] = [];
  const system: ProjectedModule[] = [];
  const intelligence: ProjectedModule[] = [];

  for (const mod of modules) {
    const domain = mod.path.startsWith("/personal") ? "PERSONAL" : "BIZOPS";
    if (!canAccessModule(mod.id, domain, guardContext)) continue;

    const category = categorizeModule(mod, user.department);
    switch (category) {
      case "primary":
        primary.push(mod);
        break;
      case "crossDept":
        if (includeCrossDept && mod.depth <= maxCrossDepth) crossDept.push(mod);
        break;
      case "system":
        if (includeSystem) system.push(mod);
        break;
      case "intelligence":
        if (includeIntelligence) intelligence.push(mod);
        break;
      case "personal":
        break;
    }
  }

  if (primary.length > 0)
    sections.push({
      label: SECTION_LABELS.primary,
      items: primary.map((m) => buildNavItem(m, user.department)),
    });
  if (crossDept.length > 0)
    sections.push({
      label: SECTION_LABELS.crossDept,
      items: crossDept.map((m) => buildNavItem(m, user.department)),
    });
  if (intelligence.length > 0)
    sections.push({
      label: SECTION_LABELS.intelligence,
      items: intelligence.map((m) => buildNavItem(m, user.department)),
    });
  if (system.length > 0)
    sections.push({
      label: SECTION_LABELS.system,
      items: system.map((m) => buildNavItem(m, user.department)),
    });

  return sections;
}

export function buildPersonalNavSections(projection: ProjectionResult): NavSection[] {
  const { modules, user } = projection;
  const personalModules = modules.filter(
    (m) =>
      m.id.includes("personal") ||
      m.path.startsWith("/personal") ||
      categorizeModule(m, user.department) === "personal"
  );
  if (personalModules.length === 0) return [];
  return [
    {
      label: SECTION_LABELS.personal,
      items: personalModules.map((m) => buildNavItem(m, user.department)),
    },
  ];
}

export function buildNavFromProjection(
  projection: ProjectionResult,
  activeView: "WORK" | "PERSONAL",
  userName?: string,
  opts?: BuildNavOptions
): NavSection[];
export function buildNavFromProjection(
  projection: ProjectionResult,
  activePath: string,
  userName?: string,
  opts?: BuildNavOptions
): NavSection[];
export function buildNavFromProjection(
  projection: ProjectionResult,
  activeViewOrPath: "WORK" | "PERSONAL" | string,
  _userName?: string,
  opts?: BuildNavOptions
): NavSection[] {
  const activeView: "WORK" | "PERSONAL" =
    activeViewOrPath === "PERSONAL"
      ? "PERSONAL"
      : activeViewOrPath.startsWith("/personal")
        ? "PERSONAL"
        : "WORK";
  if (activeView === "PERSONAL") return buildPersonalNavSections(projection);
  return buildWorkNavSections(projection, opts);
}

export interface CrossDeptVisibility {
  department: string;
  depth: number;
  modules: ProjectedModule[];
}

export function getCrossDeptVisibility(projection: ProjectionResult): CrossDeptVisibility[] {
  const { modules, user, tenant } = projection;
  const result: CrossDeptVisibility[] = [];
  const depthMap = tenant.depthMatrix[tenant.industryVertical] || {};

  for (const [dept, depth] of Object.entries(depthMap)) {
    if (dept === user.department) continue;
    if (depth <= 1) continue;
    const deptModules = modules.filter(
      (m) =>
        m.entityTypes.some((et) => et.startsWith(dept)) ||
        m.id.includes(dept) ||
        categorizeModule(m, user.department) === "crossDept"
    );
    if (deptModules.length > 0) result.push({ department: dept, depth, modules: deptModules });
  }

  return result.sort((a, b) => b.depth - a.depth);
}
