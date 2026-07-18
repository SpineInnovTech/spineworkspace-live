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
  /** Preferred app-relative path segment, normalized by router. */
  path: string;
  /** Backwards-compatible legacy path, if still supported. */
  legacyPath?: string;
}

export const MODULE_ROUTES: Record<ModuleSlug, ModuleRouteEntry> = {
  dashboard: { moduleId: "dashboard", label: "Dashboard", path: "/app/work/dashboard", legacyPath: "/work/dashboard" },
  accounts: { moduleId: "accounts", label: "Accounts", path: "/app/work/accounts", legacyPath: "/work/accounts" },
  contacts: { moduleId: "contacts", label: "Contacts", path: "/app/work/contacts", legacyPath: "/work/contacts" },
  meetings: { moduleId: "meetings", label: "Meetings", path: "/app/work/meetings", legacyPath: "/work/meetings" },
  tasks: { moduleId: "tasks", label: "Tasks", path: "/app/work/tasks", legacyPath: "/work/tasks" },
  calendar: { moduleId: "calendar", label: "Calendar", path: "/app/personal/calendar", legacyPath: "/work/calendar" },
  docs: { moduleId: "docs", label: "Docs", path: "/app/work/docs", legacyPath: "/work/docs" },
  knowledge: { moduleId: "knowledge", label: "Knowledge", path: "/app/work/knowledge", legacyPath: "/work/knowledge" },
  pipeline: { moduleId: "pipeline", label: "Pipeline", path: "/app/work/pipeline", legacyPath: "/work/pipeline" },
  deals: { moduleId: "deals", label: "Deals", path: "/app/work/deals", legacyPath: "/work/deals" },
  analytics: { moduleId: "analytics", label: "Analytics", path: "/app/work/analytics", legacyPath: "/work/analytics" },
  settings: { moduleId: "settings", label: "Settings", path: "/app/work/settings", legacyPath: "/work/settings" },
  home: { moduleId: "dashboard", label: "Home", path: "/app/work/dashboard", legacyPath: "/work/dashboard" },
};

export const SLUGS = Object.keys(MODULE_ROUTES) as ModuleSlug[];

export function resolveModuleFromSlug(slug: string): ModuleRouteEntry | undefined {
  return MODULE_ROUTES[slug as ModuleSlug];
}

export function resolveSlugFromPath(pathname: string): ModuleRouteEntry | undefined {
  const normalized = pathname.split(/[?#]/)[0].replace(/\/$/, "");
  if (normalized === "/app/settings") {
    return MODULE_ROUTES.settings;
  }
  const tail = normalized.split("/").pop();
  if (!tail) return undefined;
  return resolveModuleFromSlug(tail);
}
