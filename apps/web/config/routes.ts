/**
 * Route Configuration for Spine Workspace Runtime
 * 
 * This file defines all routes and their configurations for the authenticated application.
 */

/**
 * Route types.
 */
export type RouteType = 
  | "auth"
  | "workspace"
  | "projection"
  | "entity"
  | "canvas"
  | "api"
  | "admin";

/**
 * Route configuration interface.
 */
export interface RouteConfig {
  /** Route path pattern */
  path: string;
  /** Route type */
  type: RouteType;
  /** Route name */
  name: string;
  /** Whether route requires authentication */
  requiresAuth: boolean;
  /** Whether route requires workspace */
  requiresWorkspace: boolean;
  /** Whether route requires projection */
  requiresProjection: boolean;
  /** Allowed HTTP methods */
  methods?: ("GET" | "POST" | "PUT" | "DELETE" | "PATCH")[];
  /** Route priority (for sorting) */
  priority: number;
  /** Associated projection ID (if applicable) */
  projectionId?: string;
  /** Associated entity type (if applicable) */
  entityType?: string;
  /** Route metadata */
  metadata?: Record<string, unknown>;
}

/**
 * Authentication routes.
 */
export const authRoutes: RouteConfig[] = [
  {
    path: "/auth/sign-in",
    type: "auth",
    name: "Sign In",
    requiresAuth: false,
    requiresWorkspace: false,
    requiresProjection: false,
    priority: 100,
  },
  {
    path: "/auth/callback",
    type: "auth",
    name: "Auth Callback",
    requiresAuth: false,
    requiresWorkspace: false,
    requiresProjection: false,
    priority: 100,
  },
  {
    path: "/auth/workspace-select",
    type: "auth",
    name: "Workspace Select",
    requiresAuth: true,
    requiresWorkspace: false,
    requiresProjection: false,
    priority: 90,
  },
  {
    path: "/auth/sign-out",
    type: "auth",
    name: "Sign Out",
    requiresAuth: true,
    requiresWorkspace: false,
    requiresProjection: false,
    priority: 90,
  },
];

/**
 * Workspace routes.
 */
export const workspaceRoutes: RouteConfig[] = [
  {
    path: "/",
    type: "workspace",
    name: "Workspace Home",
    requiresAuth: true,
    requiresWorkspace: true,
    requiresProjection: false,
    priority: 10,
  },
  {
    path: "/today",
    type: "workspace",
    name: "Today",
    requiresAuth: true,
    requiresWorkspace: true,
    requiresProjection: false,
    priority: 20,
  },
  {
    path: "/search",
    type: "workspace",
    name: "Search",
    requiresAuth: true,
    requiresWorkspace: true,
    requiresProjection: false,
    priority: 20,
  },
  {
    path: "/notifications",
    type: "workspace",
    name: "Notifications",
    requiresAuth: true,
    requiresWorkspace: true,
    requiresProjection: false,
    priority: 20,
  },
  {
    path: "/approvals",
    type: "workspace",
    name: "Approvals",
    requiresAuth: true,
    requiresWorkspace: true,
    requiresProjection: false,
    priority: 20,
  },
  {
    path: "/knowledge",
    type: "workspace",
    name: "Knowledge",
    requiresAuth: true,
    requiresWorkspace: true,
    requiresProjection: false,
    priority: 20,
  },
  {
    path: "/memory",
    type: "workspace",
    name: "Memory",
    requiresAuth: true,
    requiresWorkspace: true,
    requiresProjection: false,
    priority: 20,
  },
  {
    path: "/integrations",
    type: "workspace",
    name: "Integrations",
    requiresAuth: true,
    requiresWorkspace: true,
    requiresProjection: false,
    priority: 20,
  },
  {
    path: "/settings",
    type: "workspace",
    name: "Settings",
    requiresAuth: true,
    requiresWorkspace: true,
    requiresProjection: false,
    priority: 20,
  },
];

/**
 * Projection routes.
 * These are dynamic routes that resolve to projection-based views.
 */
export const projectionRoutes: RouteConfig[] = [
  {
    path: "/[projection]",
    type: "projection",
    name: "Projection Root",
    requiresAuth: true,
    requiresWorkspace: true,
    requiresProjection: true,
    priority: 50,
  },
  {
    path: "/[projection]/[...view]",
    type: "projection",
    name: "Projection View",
    requiresAuth: true,
    requiresWorkspace: true,
    requiresProjection: true,
    priority: 50,
  },
];

/**
 * Entity routes.
 */
export const entityRoutes: RouteConfig[] = [
  {
    path: "/[projection]/entities/[entityType]/[entityId]",
    type: "entity",
    name: "Entity Detail",
    requiresAuth: true,
    requiresWorkspace: true,
    requiresProjection: true,
    priority: 60,
  },
];

/**
 * Canvas routes.
 */
export const canvasRoutes: RouteConfig[] = [
  {
    path: "/canvas/[canvasId]",
    type: "canvas",
    name: "Canvas",
    requiresAuth: true,
    requiresWorkspace: true,
    requiresProjection: false,
    priority: 40,
  },
];

/**
 * API routes.
 */
export const apiRoutes: RouteConfig[] = [
  {
    path: "/api/gateway/[...path]",
    type: "api",
    name: "Gateway API",
    requiresAuth: true,
    requiresWorkspace: true,
    requiresProjection: false,
    priority: 0,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  },
];

/**
 * Admin routes.
 */
export const adminRoutes: RouteConfig[] = [
  {
    path: "/admin",
    type: "admin",
    name: "Admin",
    requiresAuth: true,
    requiresWorkspace: true,
    requiresProjection: false,
    priority: -10,
  },
  {
    path: "/admin/[...path]",
    type: "admin",
    name: "Admin Path",
    requiresAuth: true,
    requiresWorkspace: true,
    requiresProjection: false,
    priority: -10,
  },
];

/**
 * All routes combined.
 */
export const allRoutes: RouteConfig[] = [
  ...authRoutes,
  ...workspaceRoutes,
  ...projectionRoutes,
  ...entityRoutes,
  ...canvasRoutes,
  ...apiRoutes,
  ...adminRoutes,
];

/**
 * Get routes by type.
 */
export function getRoutesByType(type: RouteType): RouteConfig[] {
  return allRoutes.filter((route) => route.type === type);
}

/**
 * Get route configuration by path.
 */
export function getRouteConfig(path: string): RouteConfig | undefined {
  // Try exact match first
  for (const route of allRoutes) {
    if (route.path === path) {
      return route;
    }
  }

  // Try pattern match for dynamic routes
  for (const route of allRoutes) {
    if (route.path.includes("[") && route.path.includes("]")) {
      // Simple pattern matching for now
      // A more sophisticated implementation would use path-to-regexp
      const pattern = route.path
        .replace(/\\\[/g, "(?<param>")
        .replace(/\\\]/g, "[^/]+)")
        .replace(/\\\.\.\./g, ".*");
      
      const regex = new RegExp(`^${pattern}$`);
      if (regex.test(path)) {
        return route;
      }
    }
  }

  return undefined;
}

/**
 * Check if a route requires authentication.
 */
export function isAuthRequired(path: string): boolean {
  const route = getRouteConfig(path);
  return route?.requiresAuth || false;
}

/**
 * Check if a route requires a workspace.
 */
export function isWorkspaceRequired(path: string): boolean {
  const route = getRouteConfig(path);
  return route?.requiresWorkspace || false;
}

/**
 * Check if a route requires a projection.
 */
export function isProjectionRequired(path: string): boolean {
  const route = getRouteConfig(path);
  return route?.requiresProjection || false;
}

/**
 * Get the route type for a path.
 */
export function getRouteType(path: string): RouteType | undefined {
  const route = getRouteConfig(path);
  return route?.type;
}
