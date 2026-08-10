import type { CommonNavigationItem, PlatformNavigationItem } from "./types";

/** Shared across every configured operational hostname. */
export const COMMON_NAVIGATION: readonly CommonNavigationItem[] = [
  { id: "home", label: "Home", href: "/home", requiredPermission: "common:read" },
  { id: "my-work", label: "My Work", href: "/my-work", requiredPermission: "common:read" },
  { id: "inbox", label: "Inbox", href: "/inbox", requiredPermission: "common:read" },
  { id: "tasks", label: "Tasks", href: "/tasks", requiredPermission: "common:read" },
  { id: "calendar", label: "Calendar", href: "/calendar", requiredPermission: "common:read" },
  { id: "documents", label: "Docs", href: "/docs", requiredPermission: "common:read" },
  { id: "approvals", label: "Approvals", href: "/approvals", requiredPermission: "proposal:read" },
];

/**
 * These are links, not locally owned routes. The destination application is
 * the separately owned Platform Control Plane.
 */
export const PLATFORM_NAVIGATION: readonly PlatformNavigationItem[] = [
  {
    id: "integration-manager",
    label: "Integration Manager",
    href: "https://platform.spineworkspace.com/integrations",
    owner: "apps/platform",
    requiredPermission: "platform:integrations:read",
  },
  {
    id: "configuration-manager",
    label: "Configuration Manager",
    href: "https://platform.spineworkspace.com/configuration",
    owner: "apps/platform",
    requiredPermission: "platform:configuration:read",
  },
  {
    id: "activation-hub",
    label: "Activation Hub",
    href: "https://platform.spineworkspace.com/activation",
    owner: "apps/platform",
    requiredPermission: "platform:activation:read",
  },
  {
    id: "network-graphs",
    label: "Network Graphs",
    href: "https://platform.spineworkspace.com/network-graphs",
    owner: "apps/platform",
    requiredPermission: "platform:network-graphs:read",
  },
  {
    id: "governance",
    label: "Governance",
    href: "https://platform.spineworkspace.com/governance",
    owner: "apps/platform",
    requiredPermission: "platform:governance:read",
  },
  {
    id: "continuity",
    label: "Continuity",
    href: "https://platform.spineworkspace.com/continuity",
    owner: "apps/platform",
    requiredPermission: "platform:continuity:read",
  },
];

export function resolveCommonNavigation(permissions: readonly string[]): CommonNavigationItem[] {
  return COMMON_NAVIGATION.filter((item) => permits(permissions, item.requiredPermission)).map(
    (item) => ({ ...item })
  );
}

export function resolvePlatformNavigation(
  permissions: readonly string[]
): PlatformNavigationItem[] {
  return PLATFORM_NAVIGATION.filter((item) => permits(permissions, item.requiredPermission)).map(
    (item) => ({ ...item })
  );
}

function permits(grants: readonly string[], required: string): boolean {
  return grants.includes("*") || grants.includes(required);
}
