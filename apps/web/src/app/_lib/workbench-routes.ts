import {
  getAllRoleIds,
  roleConfigs,
  type ModuleId,
  type RoleId,
} from "@integratewise/workbench-config";

/**
 * The App Router's departmental route manifest is derived from the frozen
 * role configuration rather than a second hand-maintained list.
 */
export const DEPARTMENT_IDS = getAllRoleIds();

export function isDepartment(value: string): value is RoleId {
  return DEPARTMENT_IDS.includes(value as RoleId);
}

export function modulesForDepartment(department: RoleId): ModuleId[] {
  return roleConfigs[department].modules;
}

export const LEGACY_APP_MODULES = [
  "dashboard",
  "projects",
  "accounts",
  "contacts",
  "meetings",
  "tasks",
  "calendar",
  "docs",
  "knowledge",
  "pipeline",
  "deals",
  "analytics",
  "risks",
  "expansion",
  "notes",
  "team",
  "integrations",
  "governance",
  "continuity",
  "configuration",
  "activation",
  "network-graphs",
  "settings",
] as const;

export const MARKETING_SLUGS = [
  "platform",
  "workbenches",
  "ecosystem",
  "solutions",
  "pricing",
  "blog",
  "developers",
  "resources",
  "about",
  "contact",
  "changelog",
  "portfolio",
] as const;

export type MarketingSlug = (typeof MARKETING_SLUGS)[number];
