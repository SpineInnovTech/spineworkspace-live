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
    id: "overview",
    label: "Overview",
    defaultOpen: true,
    destinations: [{ id: "overview", label: "Overview", route: "/platform", roles: [], description: "Workspace health, recent activity, and quick actions" }],
  },
  {
    id: "ecosystem",
    label: "Ecosystem",
    defaultOpen: true,
    destinations: [
      { id: "connector-marketplace", label: "Connected Ecosystem", route: "/platform/connector-marketplace", roles: [], description: "Browse and connect capabilities" },
      { id: "integration-manager", label: "Integration Manager", route: "/platform/integration-manager", roles: ["admin", "operator", "integrator"], description: "Manage active integrations and credentials" },
      { id: "activation-hub", label: "Activation Hub", route: "/platform/activation-hub", roles: [], description: "Activate and configure workspace features" },
    ],
  },
  {
    id: "spine",
    label: "Spine",
    defaultOpen: true,
    destinations: [
      { id: "knowledge", label: "Knowledge", route: "/platform/knowledge", roles: [], description: "Curated knowledge base and documents" },
      { id: "memory-continuity", label: "Memory & Continuity", route: "/platform/memory-continuity", roles: [], description: "Conversation history and continuity threads" },
      { id: "context-assembly", label: "Context Assembly", route: "/platform/context-assembly", roles: ["admin", "operator", "integrator"], description: "How Twin assembles context for each turn" },
    ],
  },
  {
    id: "runtime",
    label: "Runtime",
    defaultOpen: false,
    destinations: [
      { id: "capability-manager", label: "Capability Manager", route: "/platform/capability-manager", roles: ["admin", "operator", "integrator"], description: "Capabilities available to agents and workflows" },
      { id: "mcp-pool", label: "MCP Pool", route: "/platform/mcp-pool", roles: ["admin", "operator", "integrator"], description: "MCP servers and tool registrations" },
      { id: "ai-models", label: "AI Models", route: "/platform/ai-models", roles: ["admin", "operator"], description: "Model routing and gateway configuration" },
      { id: "automation", label: "Automation", route: "/platform/automation", roles: ["admin", "operator", "integrator"], description: "Workflows, schedules, and triggers" },
      { id: "pipelines", label: "Pipelines", route: "/platform/pipelines", roles: ["admin", "operator", "integrator"], description: "Data sync pipelines and lineage" },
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
      { id: "approvals", label: "Approvals", route: "/platform/governance", roles: ["admin", "operator"], description: "Pending approvals and decisions", badgeKey: "pendingApprovals" },
      { id: "audit", label: "Audit Log", route: "/platform/audit", roles: ["admin", "operator"], description: "Immutable audit trail of all actions" },
      { id: "policies", label: "Policies", route: "/platform/policies", roles: ["admin"], description: "Governance policies and guardrails" },
    ],
  },
  {
    id: "administration",
    label: "Administration",
    defaultOpen: false,
    destinations: [
      { id: "organizations", label: "Organizations", route: "/platform/organizations", roles: ["admin"], description: "Manage organizations and tenants" },
      { id: "users", label: "Users", route: "/platform/users", roles: ["admin"], description: "Members, invites, and access" },
      { id: "roles", label: "Roles & Permissions", route: "/platform/roles", roles: ["admin"], description: "Role definitions and permission matrix" },
      { id: "billing", label: "Billing", route: "/platform/billing", roles: ["admin"], description: "Usage, invoices, and plan" },
      { id: "deployments", label: "Deployments", route: "/platform/deployments", roles: ["admin"], description: "Environment deployments and releases" },
      { id: "api-keys", label: "API Keys", route: "/platform/api-keys", roles: ["admin", "integrator"], description: "Programmatic access credentials" },
      { id: "security", label: "Security", route: "/platform/security", roles: ["admin"], description: "Security posture and compliance" },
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
