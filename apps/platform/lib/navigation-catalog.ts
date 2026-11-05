export type PlatformRole = "admin" | "operator" | "integrator" | "analyst" | "member" | "guest";

export interface NavDestination {
  id: string;
  label: string;
  route: string;
  roles: PlatformRole[];
  description?: string;
  badgeKey?: string;
}

export interface NavGroup {
  id: string;
  label: string;
  destinations: NavDestination[];
  defaultOpen: boolean;
}

/**
 * Customer navigation for the Platform Board.
 *
 * Every destination maps to a route that reads its data from an authority on
 * the server. `roles` here only controls what the sidebar offers — the server
 * enforces the same permission on the API, so hiding a link is never the
 * control.
 */
export const CUSTOMER_NAV_GROUPS: NavGroup[] = [
  {
    id: "overview",
    label: "Overview",
    defaultOpen: true,
    destinations: [
      {
        id: "overview",
        label: "Overview",
        route: "/overview",
        roles: [],
        description: "Readiness, connections, capabilities, context, decisions and usage",
      },
    ],
  },
  {
    id: "ecosystem",
    label: "Ecosystem",
    defaultOpen: true,
    destinations: [
      {
        id: "connections",
        label: "Connections",
        route: "/connections",
        roles: [],
        description: "Managed connections for this tenant",
      },
      {
        id: "marketplace",
        label: "Marketplace",
        route: "/marketplace",
        roles: [],
        description: "Connectors available to install",
      },
      {
        id: "hosts",
        label: "Hosts",
        route: "/hosts",
        roles: [],
        description: "Host clients that can reach your connections",
      },
      {
        id: "activation",
        label: "Activation",
        route: "/activation",
        roles: [],
        description: "Activation stages and readiness",
      },
    ],
  },
  {
    id: "configuration",
    label: "Configuration",
    defaultOpen: true,
    destinations: [
      {
        id: "configuration",
        label: "Configuration",
        route: "/configuration",
        roles: [],
        description: "Versioned workspace configuration",
      },
      {
        id: "capabilities",
        label: "Runtime layers",
        route: "/capabilities",
        roles: [],
        description: "Layer probes, not authorized capabilities",
      },
      {
        id: "extensions",
        label: "Extensions",
        route: "/extensions",
        roles: [],
        description: "Connector catalog entries",
      },
    ],
  },
  {
    id: "context",
    label: "Business Context",
    defaultOpen: false,
    destinations: [
      { id: "context", label: "Context", route: "/context", roles: [], description: "Context freshness" },
      {
        id: "context-sources",
        label: "Sources",
        route: "/context/sources",
        roles: [],
        description: "Source systems",
      },
      {
        id: "context-mappings",
        label: "Mappings",
        route: "/context/mappings",
        roles: [],
        description: "Field mappings into the Spine schema",
      },
      {
        id: "context-quality",
        label: "Quality",
        route: "/context/quality",
        roles: [],
        description: "Whether context is current enough to act on",
      },
      { id: "knowledge", label: "Knowledge", route: "/knowledge", roles: [], description: "Published knowledge" },
      { id: "memory", label: "Memory", route: "/memory", roles: [], description: "Memory promotions" },
    ],
  },
  {
    id: "runtime",
    label: "Runtime",
    defaultOpen: false,
    destinations: [
      { id: "automations", label: "Automations", route: "/automations", roles: [], description: "Workflows and triggers" },
      { id: "pipelines", label: "Pipelines", route: "/pipelines", roles: [], description: "Data pipelines" },
      { id: "runs", label: "Runs", route: "/runs", roles: [], description: "Recent runs" },
    ],
  },
  {
    id: "governance",
    label: "Governance",
    defaultOpen: false,
    destinations: [
      {
        id: "governance",
        label: "Decisions",
        route: "/governance",
        roles: [],
        description: "Decisions awaiting a human",
      },
      {
        id: "audit",
        label: "Audit",
        route: "/audit",
        roles: ["admin", "operator", "integrator"],
        description: "Append-only Board audit trail",
      },
    ],
  },
  {
    id: "administration",
    label: "Administration",
    defaultOpen: false,
    destinations: [
      {
        id: "organization",
        label: "Organization",
        route: "/organization",
        roles: ["admin", "operator", "integrator"],
        description: "Tenant, plan and your role",
      },
      {
        id: "workspaces",
        label: "Workspaces",
        route: "/workspaces",
        roles: ["admin", "operator", "integrator"],
        description: "Workspace scope and configuration",
      },
      {
        id: "members",
        label: "Members",
        route: "/members",
        roles: ["admin", "operator"],
        description: "People with access",
      },
      {
        id: "roles",
        label: "Roles & Permissions",
        route: "/roles",
        roles: ["admin", "operator"],
        description: "Enforced role policy",
      },
      {
        id: "security",
        label: "Security",
        route: "/security",
        roles: ["admin", "operator"],
        description: "Session provenance and denials",
      },
      {
        id: "settings",
        label: "Settings",
        route: "/settings",
        roles: ["admin", "operator", "integrator"],
        description: "Shared workspace settings",
      },
      {
        id: "developer",
        label: "Developer",
        route: "/developer",
        roles: ["admin", "operator", "integrator"],
        description: "Programmatic access and bindings",
      },
      { id: "usage", label: "Usage", route: "/usage", roles: [], description: "Metered usage" },
      {
        id: "billing",
        label: "Billing",
        route: "/billing",
        roles: ["admin"],
        description: "Plan and subscription",
      },
      { id: "adaptation", label: "Adaptation", route: "/adaptation", roles: [], description: "Continuity state" },
      { id: "health", label: "Health", route: "/health", roles: [], description: "Observed readiness" },
    ],
  },
];

export function isDestinationVisible(dest: NavDestination, role: string): boolean {
  if (dest.roles.length === 0) return true;
  return dest.roles.includes(role as PlatformRole);
}

export function visibleGroupsForRole(groups: NavGroup[], role: string): NavGroup[] {
  return groups
    .map((g) => ({ ...g, destinations: g.destinations.filter((d) => isDestinationVisible(d, role)) }))
    .filter((g) => g.destinations.length > 0);
}

export function allCustomerRoutes(): string[] {
  return CUSTOMER_NAV_GROUPS.flatMap((g) => g.destinations.map((d) => d.route));
}
