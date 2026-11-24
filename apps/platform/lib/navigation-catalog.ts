/** Console information architecture — five navigational surfaces (internal authorization
 * classification) plus the Control Board.
 *
 * The five surfaces are INTERNAL authorization boundaries, NOT the application topology.
 * Application topology: two products — Workspace (business work) and Platform
 * (configuration/control). Platform contains eight modules.
 *
 * `surface` = internal authorization boundary:
 *   `customer-platform` | `platform-administration` | `internal-control` |
 *   `human-workbench` | `twin-workbench`
 *
 * `module` = Platform module (eight modules):
 *   `integration-manager` | `configuration-manager` | `mcp-marketplace` |
 *   `connector-marketplace` | `twin-ai-home` | `memory-business-context` |
 *   `organization-admin` | `governance-operations`
 *
 * `binding` records the module's current data state so the UI and the
 * definition-of-done can be audited: `bound` (owner contract wired in source;
 * deployment and live acceptance are separate), `contract` (needs an
 * authorized read contract — named in `contractName`), `unsupported` (no
 * backend capability exists yet).
 */
import type { UserProfile } from "./env";

export type PlatformRole = UserProfile;

export type Binding = "bound" | "contract" | "unsupported";

export interface NavDestination {
  id: string;
  label: string;
  route: string;
  /** Empty = visible to every authenticated profile. */
  roles: PlatformRole[];
  /** Surface this destination belongs to (internal authorization boundary). */
  surface: "customer-platform" | "platform-administration" | "internal-control" | "human-workbench" | "twin-workbench";
  /** Platform module this destination belongs to (eight modules). */
  module: "integration-manager" | "configuration-manager" | "mcp-marketplace" | "connector-marketplace" | "twin-ai-home" | "memory-business-context" | "organization-admin" | "governance-operations" | "shared";
  description?: string;
  binding: Binding;
  /** Name of the contract that would bind this module, when `binding !== "bound"`. */
  contractName?: string;
}

export interface NavGroup {
  id: string;
  label: string;
  route: string;
  icon: string;
  destinations: NavDestination[];
  defaultOpen: boolean;
  /** Surface this navigation group belongs to (internal authorization boundary). */
  surface: "customer-platform" | "platform-administration" | "internal-control" | "human-workbench" | "twin-workbench";
  /** Primary Platform module this group belongs to (eight modules). */
  module: "integration-manager" | "configuration-manager" | "mcp-marketplace" | "connector-marketplace" | "twin-ai-home" | "memory-business-context" | "organization-admin" | "governance-operations" | "shared";
}

const MANAGE: PlatformRole[] = ["admin", "operator", "integrator"];
const ADMIN: PlatformRole[] = ["admin"];

export const CUSTOMER_NAV_GROUPS: NavGroup[] = [
  {
    id: "home",
    label: "Home",
    route: "/",
    icon: "home",
    defaultOpen: true,
    surface: "customer-platform",
    module: "shared",
    destinations: [
      {
        id: "overview",
        label: "Overview",
        route: "/",
        roles: [],
        surface: "customer-platform",
        module: "shared",
        binding: "bound",
        description: "Exceptions, readiness, recent activity",
      },
      {
        id: "access",
        label: "One Access",
        route: "/account",
        roles: [],
        surface: "customer-platform",
        module: "shared",
        binding: "bound",
        description: "Your workspace access, memberships and session",
      },
      {
        id: "readiness",
        label: "Readiness",
        route: "/readiness",
        roles: [],
        surface: "customer-platform",
        module: "shared",
        binding: "bound",
        description: "Workspace discovery and activation checklist",
      },
      {
        id: "activity",
        label: "Activity",
        route: "/activity",
        roles: [],
        surface: "customer-platform",
        module: "shared",
        binding: "bound",
        description: "Your recorded decisions and execution outcomes",
      },
    ],
  },
  {
    id: "integrate",
    label: "Integrate",
    route: "/integrate",
    icon: "plug",
    defaultOpen: false,
    surface: "customer-platform",
    module: "integration-manager",
    destinations: [
      {
        id: "integration-manager",
        label: "Integration Manager",
        route: "/integrate",
        roles: [],
        surface: "customer-platform",
        module: "integration-manager",
        binding: "bound",
        description: "Host connections, direct connections, ConnectionBindings, and workspace grants",
      },
      {
        id: "marketplace",
        label: "Connector Marketplace",
        route: "/integrate/marketplace",
        roles: [],
        surface: "customer-platform",
        module: "connector-marketplace",
        binding: "bound",
        description: "Browse and connect providers",
      },
      {
        id: "hosts",
        label: "Connected Hosts",
        route: "/integrate/hosts",
        roles: [],
        surface: "customer-platform",
        module: "integration-manager",
        binding: "bound",
        description: "Configured hosts and owner-reported connections",
      },
      {
        id: "activate",
        label: "Activation Hub",
        route: "/integrate/activate",
        roles: [],
        surface: "customer-platform",
        module: "integration-manager",
        binding: "bound",
        description: "Runtime activation runs, checkpoints, and verification",
      },
    ],
  },
  {
    id: "configure",
    label: "Configure",
    route: "/configure",
    icon: "sliders",
    defaultOpen: false,
    surface: "customer-platform",
    module: "configuration-manager",
    destinations: [
      {
        id: "environment",
        label: "Configuration Manager",
        route: "/configure",
        roles: MANAGE,
        surface: "customer-platform",
        module: "configuration-manager",
        binding: "bound",
        description: "Workspace drafts, compiled artifacts, and runtime observations",
      },
      {
        id: "workspace-drafts",
        label: "Workspace Drafts",
        route: "/configuration",
        roles: MANAGE,
        surface: "customer-platform",
        module: "configuration-manager",
        binding: "bound",
        description: "Versioned workspace settings and activation evidence",
      },
      {
        id: "discovery",
        label: "Discovery",
        route: "/configure/discovery",
        roles: MANAGE,
        surface: "customer-platform",
        module: "configuration-manager",
        binding: "bound",
        description: "Gateway navigation and capability findings",
      },
      {
        id: "schemas",
        label: "Schemas",
        route: "/configure/schemas",
        roles: MANAGE,
        surface: "customer-platform",
        module: "configuration-manager",
        binding: "bound",
        description: "Canonical object definitions and the scoped workspace schema",
      },
      {
        id: "mappings",
        label: "Mappings",
        route: "/configure/mappings",
        roles: MANAGE,
        surface: "customer-platform",
        module: "configuration-manager",
        binding: "bound",
        description:
          "Registered provider object classifications; workspace field activation is separate",
      },
      {
        id: "routes",
        label: "Routes",
        route: "/configure/routes",
        roles: MANAGE,
        surface: "customer-platform",
        module: "configuration-manager",
        binding: "bound",
        description: "Published API route contracts and access requirements",
      },
      {
        id: "config-policies",
        label: "Policies",
        route: "/configure/policies",
        roles: MANAGE,
        surface: "customer-platform",
        module: "configuration-manager",
        binding: "bound",
        description: "Compiled policy definitions, separate from execution authority",
      },
      {
        id: "versions",
        label: "Compiled Versions",
        route: "/configure/versions",
        roles: MANAGE,
        surface: "customer-platform",
        module: "configuration-manager",
        binding: "bound",
        description: "Bundled artifact and effective deployment values",
      },
      {
        id: "configuration-fabric",
        label: "Configuration Fabric",
        route: "/platform/configuration-fabric",
        roles: MANAGE,
        surface: "customer-platform",
        module: "configuration-manager",
        binding: "bound",
        description:
          "Compiled configuration for the selected lane. These screens show layers, definitions, and check results. They do not edit the configuration.",
      },
    ],
  },
  {
    id: "intelligence",
    label: "Intelligence",
    route: "/intelligence",
    icon: "sparkles",
    defaultOpen: false,
    surface: "customer-platform",
    module: "twin-ai-home",
    destinations: [
      {
        id: "twin",
        label: "Twin Home",
        route: "/intelligence/twin",
        roles: [],
        surface: "customer-platform",
        module: "twin-ai-home",
        binding: "bound",
        description: "Select business records, explore objectives, and resume Work",
      },
      {
        id: "twin-agents",
        label: "Twin › Contributors",
        route: "/intelligence/twin/agents",
        roles: ["admin"],
        surface: "customer-platform",
        module: "twin-ai-home",
        binding: "bound",
        description: "Enroll workspace reasoning helpers with scoped permissions",
      },
      {
        id: "domains",
        label: "Domain Intelligence",
        route: "/intelligence/domains",
        roles: [],
        surface: "customer-platform",
        module: "twin-ai-home",
        binding: "bound",
        description: "Review and manage current membership access by domain",
      },
      {
        id: "models",
        label: "Models & Providers",
        route: "/intelligence/models",
        roles: MANAGE,
        surface: "customer-platform",
        module: "twin-ai-home",
        binding: "bound",
        description: "Published model capabilities",
      },
      {
        id: "routing",
        label: "Model Router",
        route: "/intelligence/routing",
        roles: MANAGE,
        surface: "customer-platform",
        module: "twin-ai-home",
        binding: "bound",
        description: "Control admitted model routes for this workspace",
      },
      {
        id: "ai-playground",
        label: "AI Playground",
        route: "/intelligence/playground",
        roles: MANAGE,
        surface: "customer-platform",
        module: "twin-ai-home",
        binding: "bound",
        description: "Review prompt and context preflight without model execution",
      },
    ],
  },
  {
    id: "capabilities",
    label: "Capabilities",
    route: "/capabilities",
    icon: "boxes",
    defaultOpen: false,
    surface: "customer-platform",
    module: "shared",
    destinations: [
      {
        id: "capability-manager",
        label: "Capability Manager",
        route: "/capabilities",
        roles: MANAGE,
        surface: "customer-platform",
        module: "shared",
        binding: "contract",
        contractName: "capability-fabric.list",
      },
      {
        id: "mcp-pool",
        label: "MCP Pool",
        route: "/capabilities/mcp-pool",
        roles: MANAGE,
        surface: "customer-platform",
        module: "mcp-marketplace",
        binding: "bound",
        description: "MCP runtimes, tools, capability mappings, and binding eligibility. Provider connections stay in Integration Manager.",
      },
      {
        id: "mcp-marketplace",
        label: "MCP Marketplace",
        route: "/capabilities/mcp-marketplace",
        roles: [],
        surface: "customer-platform",
        module: "mcp-marketplace",
        binding: "bound",
      },
      {
        id: "network",
        label: "Spine Network",
        route: "/capabilities/network",
        roles: MANAGE,
        surface: "customer-platform",
        module: "mcp-marketplace",
        binding: "contract",
        contractName: "network.publications",
      },
      {
        id: "assets",
        label: "Plugins · Tools · Skills",
        route: "/capabilities/assets",
        roles: MANAGE,
        surface: "customer-platform",
        module: "shared",
        binding: "contract",
        contractName: "capability-fabric.assets",
      },
    ],
  },
  {
    id: "context",
    label: "Context",
    route: "/context",
    icon: "database",
    defaultOpen: false,
    surface: "customer-platform",
    module: "memory-business-context",
    destinations: [
      {
        id: "fabric",
        label: "Spine Fabric",
        route: "/context",
        roles: [],
        surface: "customer-platform",
        module: "memory-business-context",
        binding: "contract",
        contractName: "spine.entities",
      },
      {
        id: "knowledge",
        label: "Knowledge",
        route: "/context/knowledge",
        roles: [],
        surface: "customer-platform",
        module: "memory-business-context",
        binding: "bound",
        description: "Search authorized documents and evidence",
      },
      {
        id: "memory-providers",
        label: "Memory Providers",
        route: "/context/memory-providers",
        roles: MANAGE,
        surface: "customer-platform",
        module: "memory-business-context",
        binding: "bound",
        description: "Configure scoped memory recall and capture",
      },
      {
        id: "continuity",
        label: "Memory & Continuity",
        route: "/context/continuity",
        roles: [],
        surface: "customer-platform",
        module: "memory-business-context",
        binding: "bound",
        description: "Continuity runs and checkpoints",
      },
      {
        id: "graph",
        label: "Entity Graph",
        route: "/context/graph",
        roles: [],
        surface: "customer-platform",
        module: "memory-business-context",
        binding: "bound",
        description: "Explore admitted entities, relationships and provenance",
      },
    ],
  },
  {
    id: "customer-success",
    label: "Customer Success",
    route: "/customer-success",
    icon: "users",
    defaultOpen: false,
    surface: "customer-platform",
    module: "memory-business-context",
    destinations: [
      {
        id: "account-success",
        label: "Account Success",
        route: "/customer-success/accounts",
        roles: [],
        surface: "customer-platform",
        module: "memory-business-context",
        binding: "contract",
        contractName: "account-360",
        description: "Account 360, health scores, adoption, renewals, risks",
      },
      {
        id: "tam-workbench",
        label: "Technical Account Management",
        route: "/customer-success/tam",
        roles: ["admin", "operator", "integrator"],
        surface: "customer-platform",
        module: "memory-business-context",
        binding: "contract",
        contractName: "tam-workbench",
        description: "Technical onboarding, implementation tracking, escalation management",
      },
      {
        id: "health-scores",
        label: "Health Scores & Adoption",
        route: "/customer-success/health",
        roles: [],
        surface: "customer-platform",
        module: "memory-business-context",
        binding: "contract",
        contractName: "health-scores",
        description: "Product adoption, usage analytics, health scoring",
      },
      {
        id: "renewals",
        label: "Renewals & Expansion",
        route: "/customer-success/renewals",
        roles: [],
        surface: "customer-platform",
        module: "memory-business-context",
        binding: "contract",
        contractName: "renewals",
        description: "Renewal pipeline, expansion opportunities, churn risk",
      },
    ],
  },
  {
    id: "technical-operations",
    label: "Technical Operations",
    route: "/technical-operations",
    icon: "wrench",
    defaultOpen: false,
    surface: "customer-platform",
    module: "integration-manager",
    destinations: [
      {
        id: "tam-onboarding",
        label: "TAM Onboarding",
        route: "/technical-operations/onboarding",
        roles: ["admin", "operator", "integrator"],
        surface: "customer-platform",
        module: "integration-manager",
        binding: "contract",
        contractName: "tam-onboarding",
        description: "Technical onboarding plans, implementation tracking, milestone management",
      },
      {
        id: "tam-escalations",
        label: "TAM Escalations",
        route: "/technical-operations/escalations",
        roles: ["admin", "operator", "integrator"],
        surface: "customer-platform",
        module: "integration-manager",
        binding: "contract",
        contractName: "tam-escalations",
        description: "Technical escalation management, SLA tracking, resolution tracking",
      },
      {
        id: "implementation-tracking",
        label: "Implementation Tracking",
        route: "/technical-operations/implementation",
        roles: ["admin", "operator", "integrator"],
        surface: "customer-platform",
        module: "integration-manager",
        binding: "contract",
        contractName: "implementation-tracking",
        description: "Technical implementation milestones, resource allocation, timeline tracking",
      },
    ],
  },
  {
    id: "pipelines",
    label: "Pipelines",
    route: "/pipelines",
    icon: "git-branch",
    defaultOpen: false,
    surface: "customer-platform",
    module: "governance-operations",
    destinations: [
      {
        id: "pipelines-home",
        label: "Pipelines",
        route: "/pipelines",
        roles: MANAGE,
        surface: "customer-platform",
        module: "governance-operations",
        binding: "bound",
        description: "Observed normalization stages and workspace intake state",
      },
      {
        id: "runs",
        label: "Runs",
        route: "/pipelines/runs",
        roles: MANAGE,
        surface: "customer-platform",
        module: "governance-operations",
        binding: "bound",
        description: "Recorded stage attempts and bounded run evidence",
      },
      {
        id: "workflows",
        label: "Workflows",
        route: "/pipelines/workflows",
        roles: MANAGE,
        surface: "customer-platform",
        module: "governance-operations",
        binding: "bound",
        description: "Pause or resume workspace intake with verified readback",
      },
      {
        id: "reconciliation",
        label: "Reconciliation",
        route: "/pipelines/reconciliation",
        roles: MANAGE,
        surface: "customer-platform",
        module: "governance-operations",
        binding: "bound",
        description: "Visibility only — not pipeline health",
      },
    ],
  },
  {
    id: "govern",
    label: "Govern",
    route: "/govern",
    icon: "shield",
    defaultOpen: false,
    surface: "platform-administration",
    module: "governance-operations",
    destinations: [
      {
        id: "approvals",
        label: "Approvals",
        route: "/govern/approvals",
        roles: ADMIN,
        surface: "platform-administration",
        module: "governance-operations",
        binding: "bound",
        description: "Plans awaiting approval in the current workspace",
      },
      {
        id: "policies",
        label: "Policies",
        route: "/govern/policies",
        roles: ADMIN,
        surface: "platform-administration",
        module: "governance-operations",
        binding: "bound",
        description: "Review and update tenant governance policy with an audit reason",
      },
      {
        id: "executions",
        label: "Hermes Execution",
        route: "/govern/executions",
        roles: ADMIN,
        surface: "platform-administration",
        module: "governance-operations",
        binding: "bound",
        description: "Saved execution receipts and verification outcomes",
      },
      {
        id: "audit",
        label: "Audit",
        route: "/govern/audit",
        roles: ADMIN,
        surface: "platform-administration",
        module: "governance-operations",
        binding: "bound",
        description: "Recorded decisions, execution events and policy changes",
      },
      {
        id: "traces",
        label: "Traces",
        route: "/govern/traces",
        roles: ADMIN,
        surface: "platform-administration",
        module: "governance-operations",
        binding: "bound",
        description: "Correlate recorded plans, decisions and receipts",
      },
      {
        id: "observability",
        label: "Observability",
        route: "/govern/observability",
        roles: ADMIN,
        surface: "platform-administration",
        module: "governance-operations",
        binding: "bound",
        description: "Outcomes in the current bounded workflow evidence",
      },
    ],
  },
  {
    id: "developers",
    label: "Developers",
    route: "/developers",
    icon: "code",
    defaultOpen: false,
    surface: "platform-administration",
    module: "governance-operations",
    destinations: [
      {
        id: "api-reference",
        label: "API Reference",
        route: "/developers",
        roles: [],
        surface: "platform-administration",
        module: "governance-operations",
        binding: "bound",
        description: "Gateway API, SDK methods, access and readback contracts",
      },
      {
        id: "api-keys",
        label: "API Keys",
        route: "/developers/keys",
        roles: ["admin", "integrator"],
        surface: "platform-administration",
        module: "governance-operations",
        binding: "bound",
        description: "Issue expiring scoped read keys, review usage and revoke access",
      },
      {
        id: "api-playground",
        label: "Playground",
        route: "/developers/playground",
        roles: ADMIN,
        surface: "platform-administration",
        module: "governance-operations",
        binding: "bound",
        description: "Run approved read checks against published Platform APIs",
      },
      {
        id: "webhooks",
        label: "Webhooks",
        route: "/developers/webhooks",
        roles: ADMIN,
        surface: "platform-administration",
        module: "governance-operations",
        binding: "bound",
        description: "Register receivers and review durable delivery attempts",
      },
      {
        id: "logs",
        label: "Request Logs",
        route: "/developers/logs",
        roles: ADMIN,
        surface: "platform-administration",
        module: "governance-operations",
        binding: "bound",
        description: "Saved Console API checks with status and timing",
      },
      {
        id: "usage",
        label: "Usage",
        route: "/developers/usage",
        roles: ADMIN,
        surface: "platform-administration",
        module: "governance-operations",
        binding: "bound",
        description: "Observed Console API check usage",
      },
    ],
  },
  {
    id: "admin",
    label: "Admin",
    route: "/admin",
    icon: "settings",
    defaultOpen: false,
    surface: "platform-administration",
    module: "organization-admin",
    destinations: [
      {
        id: "organizations",
        label: "Organizations",
        route: "/admin/organizations",
        roles: ADMIN,
        surface: "platform-administration",
        module: "organization-admin",
        binding: "bound",
      },
      {
        id: "members",
        label: "Members & Roles",
        route: "/admin/members",
        roles: ADMIN,
        surface: "platform-administration",
        module: "organization-admin",
        binding: "bound",
      },
      {
        id: "security",
        label: "Security",
        route: "/admin/security",
        roles: ADMIN,
        surface: "platform-administration",
        module: "organization-admin",
        binding: "bound",
      },
      { id: "billing", label: "Billing", route: "/admin/billing", roles: ADMIN, binding: "bound", surface: "platform-administration", module: "organization-admin" },
    ],
  },
];

/** Platform Control Board — rendered only for a server-resolved platform owner. */
export const CONTROL_NAV_GROUP: NavGroup = {
  id: "control",
  label: "Control Board",
  route: "/control",
  icon: "terminal",
  defaultOpen: true,
  surface: "internal-control",
  module: "shared",
  destinations: [
    { id: "fleet", label: "Fleet", route: "/control/fleet", roles: [], binding: "bound", surface: "internal-control", module: "shared" },
    {
      id: "tenants",
      label: "Tenants",
      route: "/control/tenants",
      roles: [],
      binding: "bound",
      surface: "internal-control",
      module: "shared",
      description: "Inspect organizations and audit display-name changes",
    },
    {
      id: "releases",
      label: "Releases",
      route: "/control/releases",
      roles: [],
      binding: "bound",
      surface: "internal-control",
      module: "shared",
      description: "Review exact release records without publishing",
    },
    {
      id: "registries",
      label: "Registries",
      route: "/control/registries",
      roles: [],
      binding: "bound",
      surface: "internal-control",
      module: "shared",
      description: "Inspect source provenance and record exact registry reviews",
    },
    {
      id: "incidents",
      label: "Drift & Incidents",
      route: "/control/incidents",
      roles: [],
      binding: "bound",
      surface: "internal-control",
      module: "shared",
      description: "Record, acknowledge and resolve operator incidents",
    },
    {
      id: "control-reconciliation",
      label: "Reconciliation Failures",
      route: "/control/reconciliation",
      roles: [],
      binding: "bound",
      surface: "internal-control",
      module: "shared",
    },
    {
      id: "control-access",
      label: "One Access Console",
      route: "/control/access",
      roles: [],
      binding: "bound",
      surface: "internal-control",
      module: "shared",
      description: "Current operator authority and immutable operator events",
    },
  ],
};

export function isDestinationVisible(dest: NavDestination, profile: string, surface?: string): boolean {
  if (dest.roles.length === 0) return true;
  // Role-based visibility (primary gate)
  const roleMatch = dest.roles.includes(profile as PlatformRole);
  // Surface ownership check (secondary gate — surface must match or be undefined)
  const surfaceMatch = surface === undefined || dest.surface === surface;
  return roleMatch && surfaceMatch;
}

export function visibleGroupsForRole(groups: NavGroup[], profile: string): NavGroup[] {
  return groups
    .map((g) => ({
      ...g,
      destinations: g.destinations.filter((d) => isDestinationVisible(d, profile)),
    }))
    .filter((g) => g.destinations.length > 0);
}

/** Filter navigation groups visible for a given surface and profile. */
export function visibleGroupsForSurface(
  groups: NavGroup[],
  profile: string,
  surface: "customer-platform" | "platform-administration" | "internal-control" | "human-workbench" | "twin-workbench"
): NavGroup[] {
  return groups
    .map((g) => ({
      ...g,
      destinations: g.destinations.filter((d) => isDestinationVisible(d, profile, g.surface)),
    }))
    .filter((g) => g.destinations.length > 0);
}

export function allCustomerRoutes(): string[] {
  return CUSTOMER_NAV_GROUPS.flatMap((g) => g.destinations.map((d) => d.route));
}

export function findDestination(route: string): { group: NavGroup; destination: NavDestination } | null {
  for (const group of [...CUSTOMER_NAV_GROUPS, CONTROL_NAV_GROUP]) {
    const destination = group.destinations.find((d) => d.route === route);
    if (destination) return { group, destination };
  }
  return null;
}