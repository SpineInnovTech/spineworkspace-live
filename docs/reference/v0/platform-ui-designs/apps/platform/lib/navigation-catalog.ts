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

export const CUSTOMER_NAV_GROUPS: NavGroup[] = [
  {
    id: "primary",
    label: "Primary",
    defaultOpen: true,
    destinations: [
      { id: "platform-home", label: "Platform Home", route: "/", roles: [], description: "State of the platform, readiness and exceptions" },
      { id: "twin-home", label: "Twin Home", route: "/intelligence/twin", roles: [], description: "Start and resume authorized work with Twin", badgeKey: "pendingApprovals" },
    ],
  },
  {
    id: "management",
    label: "Management areas",
    defaultOpen: true,
    destinations: [
      { id: "integrate", label: "Integrate", route: "/integrate", roles: ["admin", "operator", "integrator"], description: "Hosts, connectors, bindings and activation" },
      { id: "configure", label: "Configure", route: "/configure", roles: ["admin", "operator", "integrator"], description: "Observed environment, schemas, mappings, routes and versions" },
      { id: "intelligence", label: "Intelligence", route: "/intelligence", roles: [], description: "Twin readiness, domains, models and routing" },
      { id: "personal-account", label: "Personal Account", route: "/account", roles: [], description: "My access, sessions, grants and preferences" },
    ],
  },
  {
    id: "later-stage",
    label: "Later stages",
    defaultOpen: false,
    destinations: [
      { id: "capabilities", label: "Capabilities & Extensions", route: "/capabilities", roles: ["admin", "operator", "integrator"], description: "Capability catalog and extension lifecycle" },
      { id: "context-memory", label: "Context & Memory", route: "/context", roles: [], description: "User, organizational and agentic memory" },
      { id: "pipelines", label: "Pipelines & Automation", route: "/pipelines", roles: ["admin", "operator", "integrator"], description: "Pipeline definitions and long-running operations" },
      { id: "govern-observe", label: "Govern & Observe", route: "/govern", roles: ["admin", "operator"], description: "Policy, approvals, receipts and audit" },
      { id: "developers", label: "Developers", route: "/developers", roles: ["admin", "integrator"], description: "Published API contracts and developer keys" },
      { id: "administration", label: "Administration", route: "/administration", roles: ["admin"], description: "Tenant administration and workspace settings" },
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
