export type PlatformRole = "admin" | "operator" | "integrator" | "analyst" | "member" | "guest";

export interface NavDestination {
  id: string;
  label: string;
  /** A route that resolves to a real page. Never a redirect and never an unknown slug. */
  route: string;
  roles: PlatformRole[];
  description?: string;
  badgeKey?: string;
  /** Set when the screen exists but no verified data source is bound to it yet. */
  binding?: "unbound";
}

export interface NavGroup {
  id: string;
  label: string;
  destinations: NavDestination[];
  defaultOpen: boolean;
}

export const CUSTOMER_NAV_GROUPS: NavGroup[] = [
  {
    id: "overview",
    label: "Overview",
    defaultOpen: true,
    destinations: [
      { id: "overview", label: "Overview", route: "/platform", roles: [], description: "Workspace health, recent activity, and quick actions" },
      { id: "my-work", label: "My Work", route: "/my-work", roles: [], description: "Work assigned to you across connected tools" },
      { id: "workspace", label: "Workspace", route: "/workspace", roles: [], description: "Governed canvas linked to workspace context" },
      { id: "workbench", label: "Workbench", route: "/workbench", roles: [], description: "Operational workbench for in-flight work" },
      { id: "communications", label: "Communications", route: "/communications", roles: [], description: "Messages and notifications across channels" },
    ],
  },
  {
    id: "ecosystem",
    label: "Ecosystem",
    defaultOpen: true,
    destinations: [
      { id: "connector-marketplace", label: "Connected Ecosystem", route: "/marketplace", roles: [], description: "Browse and connect capabilities" },
      { id: "integration-manager", label: "Integration Manager", route: "/platform/integration-manager", roles: ["admin", "operator", "integrator"], description: "Manage active integrations and credentials" },
      { id: "activation-hub", label: "Activation Hub", route: "/platform/activation-hub", roles: [], description: "Workspace navigation returned for your signed-in account" },
      { id: "agents", label: "Agents", route: "/agents", roles: [], description: "Agent catalog and activation" },
      { id: "network", label: "Network", route: "/network", roles: [], description: "Connected network catalog" },
    ],
  },
  {
    id: "spine",
    label: "Spine",
    defaultOpen: true,
    destinations: [
      { id: "knowledge", label: "Knowledge", route: "/platform/knowledge", roles: [], description: "Curated knowledge base and documents", binding: "unbound" },
      { id: "memory-continuity", label: "Memory & Continuity", route: "/platform/memory-continuity", roles: [], description: "Conversation history and continuity threads", binding: "unbound" },
      { id: "context-assembly", label: "Context Assembly", route: "/platform/context-assembly", roles: ["admin", "operator", "integrator"], description: "How Twin assembles context for each turn", binding: "unbound" },
    ],
  },
  {
    id: "runtime",
    label: "Runtime",
    defaultOpen: false,
    destinations: [
      { id: "capability-manager", label: "Capability Manager", route: "/admin/capabilities", roles: ["admin"], description: "Capabilities available to agents and workflows" },
      { id: "mcp-pool", label: "MCP Pool", route: "/network/mcp", roles: ["admin", "operator", "integrator"], description: "MCP servers and tool registrations" },
      { id: "ai-models", label: "AI Models", route: "/admin/brain", roles: ["admin"], description: "Model routing and gateway configuration" },
      { id: "automation", label: "Automation", route: "/platform/automation", roles: ["admin", "operator", "integrator"], description: "Workflows, schedules, and triggers", binding: "unbound" },
      { id: "pipelines", label: "Pipelines", route: "/platform/pipelines", roles: ["admin", "operator", "integrator"], description: "Data sync pipelines and lineage", binding: "unbound" },
      { id: "observability", label: "Observability", route: "/platform/observability", roles: ["admin", "operator"], description: "Traces, logs, and runtime health", binding: "unbound" },
      { id: "environment", label: "Environment", route: "/environment", roles: ["admin", "operator"], description: "Cloudflare environment and service status" },
    ],
  },
  {
    id: "configuration",
    label: "Configuration",
    defaultOpen: false,
    destinations: [
      {
        id: "configuration-fabric",
        label: "Configuration Fabric",
        route: "/platform/configuration-fabric",
        roles: ["admin", "operator", "integrator"],
        description: "Compiled effective configuration, provenance, and equivalence proofs",
      },
    ],
  },
  {
    id: "governance",
    label: "Governance",
    defaultOpen: false,
    destinations: [
      { id: "approvals", label: "Approvals", route: "/governance", roles: ["admin", "operator"], description: "Pending approvals and decisions", badgeKey: "pendingApprovals" },
      { id: "audit", label: "Audit Log", route: "/platform/audit", roles: ["admin", "operator"], description: "Immutable audit trail of all actions", binding: "unbound" },
      { id: "policies", label: "Policies", route: "/platform/policies", roles: ["admin"], description: "Governance policies and guardrails", binding: "unbound" },
    ],
  },
  {
    id: "administration",
    label: "Administration",
    defaultOpen: false,
    destinations: [
      { id: "control-board", label: "Control Board", route: "/admin", roles: ["admin"], description: "Super-admin control plane for tenants, agents, and capabilities" },
      { id: "organizations", label: "Organizations", route: "/tenants", roles: ["admin"], description: "Manage organizations and tenants" },
      { id: "users", label: "Users", route: "/platform/users", roles: ["admin"], description: "Members, invites, and access", binding: "unbound" },
      { id: "roles", label: "Roles & Permissions", route: "/platform/roles", roles: ["admin"], description: "Role definitions and permission matrix", binding: "unbound" },
      { id: "billing", label: "Billing", route: "/platform/billing", roles: ["admin"], description: "Usage, invoices, and plan", binding: "unbound" },
      { id: "deployments", label: "Deployments", route: "/platform/deployments", roles: ["admin"], description: "Environment deployments and releases", binding: "unbound" },
      { id: "api-keys", label: "API Keys", route: "/platform/api-keys", roles: ["admin", "integrator"], description: "Programmatic access credentials" },
      { id: "security", label: "Security", route: "/platform/security", roles: ["admin"], description: "Security posture and compliance", binding: "unbound" },
      { id: "settings", label: "Settings", route: "/settings", roles: [], description: "Workspace and account settings" },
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
