/**
 * Router-agnostic route/slug map.
 *
 * Public URLs are canonical app-relative module paths:
 *   /app/dashboard
 *   /app/accounts
 *   /app/calendar
 *
 * Internal workspaces are resolved by the shell/Spine context:
 *   WorkbenchContext.workspace = "work" | "personal"
 *
 * Legacy paths remain available for compatibility/bookmarks where needed.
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

export type ModuleWorkspace = "work" | "personal";

export interface ModuleRouteEntry {
  /** Canonical module id used by ContentRouter / loader registry. */
  moduleId: string;
  /** Human label for breadcrumbs / titles. */
  label: string;
  /** Canonical app-relative public path. */
  path: string;
  /** Preferred internal workspace for this module. */
  workspace: ModuleWorkspace;
  /** Backwards-compatible legacy path, if still supported. */
  legacyPath?: string;
}

export const MODULE_ROUTES: Record<ModuleSlug, ModuleRouteEntry> = {
  dashboard: {
    moduleId: "dashboard",
    label: "Dashboard",
    path: "/app/dashboard",
    workspace: "work",
    legacyPath: "/work/dashboard",
  },
  accounts: {
    moduleId: "accounts",
    label: "Accounts",
    path: "/app/accounts",
    workspace: "work",
    legacyPath: "/work/accounts",
  },
  contacts: {
    moduleId: "contacts",
    label: "Contacts",
    path: "/app/contacts",
    workspace: "work",
    legacyPath: "/work/contacts",
  },
  meetings: {
    moduleId: "meetings",
    label: "Meetings",
    path: "/app/meetings",
    workspace: "work",
    legacyPath: "/work/meetings",
  },
  tasks: {
    moduleId: "tasks",
    label: "Tasks",
    path: "/app/tasks",
    workspace: "work",
    legacyPath: "/work/tasks",
  },
  calendar: {
    moduleId: "calendar",
    label: "Calendar",
    path: "/app/calendar",
    workspace: "personal",
    legacyPath: "/work/calendar",
  },
  docs: {
    moduleId: "docs",
    label: "Docs",
    path: "/app/docs",
    workspace: "work",
    legacyPath: "/work/docs",
  },
  knowledge: {
    moduleId: "knowledge",
    label: "Knowledge",
    path: "/app/knowledge",
    workspace: "work",
    legacyPath: "/work/knowledge",
  },
  pipeline: {
    moduleId: "pipeline",
    label: "Pipeline",
    path: "/app/pipeline",
    workspace: "work",
    legacyPath: "/work/pipeline",
  },
  deals: {
    moduleId: "deals",
    label: "Deals",
    path: "/app/deals",
    workspace: "work",
    legacyPath: "/work/deals",
  },
  analytics: {
    moduleId: "analytics",
    label: "Analytics",
    path: "/app/analytics",
    workspace: "work",
    legacyPath: "/work/analytics",
  },
  settings: {
    moduleId: "settings",
    label: "Settings",
    path: "/app/settings",
    workspace: "work",
    legacyPath: "/work/settings",
  },
  home: {
    moduleId: "dashboard",
    label: "Home",
    path: "/app/dashboard",
    workspace: "work",
    legacyPath: "/work/dashboard",
  },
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

export function resolveInternalPath(entry: ModuleRouteEntry): string {
  return `/app/${entry.workspace === "personal" ? "personal" : "work"}/${entry.moduleId}`;
}
