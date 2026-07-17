/**
 * Router-agnostic route/slug map.
 *
 * This config is intentionally independent of React Router / Vite / Next.
 * Any frontend router can derive its routes from these slugs, or a route
 * can be resolved back to a module via the lookup helpers below.
 */

export type ModuleSlug =
  | "dashboard"
  | "accounts"
  | "contacts"
  | "meetings"
  | "tasks"
  | "calendar"
  | "docs"
  | "knowledge"
  | "pipeline"
  | "deals"
  | "analytics"
  | "settings"
  | "home";

export interface ModuleRouteEntry {
  /** Canonical module id used by ContentRouter / loader registry. */
  moduleId: string;
  /** Human label for breadcrumbs / titles. */
  label: string;
  /** Optional legacy/preferred path segment for compatibility. */
  legacyPath?: string;
}

export const MODULE_ROUTES: Record<ModuleSlug, ModuleRouteEntry> = {
  dashboard: { moduleId: "dashboard", label: "Dashboard", legacyPath: "/work/dashboard" },
  accounts: { moduleId: "accounts", label: "Accounts", legacyPath: "/work/accounts" },
  contacts: { moduleId: "contacts", label: "Contacts", legacyPath: "/work/contacts" },
  meetings: { moduleId: "meetings", label: "Meetings", legacyPath: "/work/meetings" },
  tasks: { moduleId: "tasks", label: "Tasks", legacyPath: "/work/tasks" },
  calendar: { moduleId: "calendar", label: "Calendar", legacyPath: "/work/calendar" },
  docs: { moduleId: "docs", label: "Docs", legacyPath: "/work/docs" },
  knowledge: { moduleId: "knowledge", label: "Knowledge", legacyPath: "/work/knowledge" },
  pipeline: { moduleId: "pipeline", label: "Pipeline", legacyPath: "/work/pipeline" },
  deals: { moduleId: "deals", label: "Deals", legacyPath: "/work/deals" },
  analytics: { moduleId: "analytics", label: "Analytics", legacyPath: "/work/analytics" },
  settings: { moduleId: "settings", label: "Settings", legacyPath: "/work/settings" },
  home: { moduleId: "dashboard", label: "Home", legacyPath: "/work/dashboard" },
};

export const SLUGS = Object.keys(MODULE_ROUTES) as ModuleSlug[];

export function resolveModuleFromSlug(slug: string): ModuleRouteEntry | undefined {
  return MODULE_ROUTES[slug as ModuleSlug];
}

export function resolveSlugFromPath(pathname: string): ModuleRouteEntry | undefined {
  const normalized = pathname.split(/[?#]/)[0].replace(/\/$/, "");
  for (const entry of Object.values(MODULE_ROUTES)) {
    if (entry.legacyPath && normalized === entry.legacyPath) return entry;
  }
  const tail = normalized.split("/").pop();
  if (!tail) return undefined;
  return resolveModuleFromSlug(tail);
}
