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
  surface:
    | "customer-platform"
    | "platform-administration"
    | "internal-control"
    | "human-workbench"
    | "twin-workbench";
  /** Platform module this destination belongs to (eight modules). */
  module:
    | "integration-manager"
    | "configuration-manager"
    | "mcp-marketplace"
    | "connector-marketplace"
    | "twin-ai-home"
    | "memory-business-context"
    | "organization-admin"
    | "governance-operations"
    | "shared";
  description?: string;
  binding: Binding;
  /** Name of the contract that would bind this module, when `binding !== "bound"`. */
  contractName?: string;
  /**
   * Admin-only read area (ADR-2026-12-02-01, decision 4). Members see the entry
   * with a lock and can open the page, which renders the locked state.
   */
  adminOnly?: boolean;
}

export interface NavGroup {
  id: string;
  label: string;
  route: string;
  icon: string;
  destinations: NavDestination[];
  defaultOpen: boolean;
  /** Surface this navigation group belongs to (internal authorization boundary). */
  surface:
    | "customer-platform"
    | "platform-administration"
    | "internal-control"
    | "human-workbench"
    | "twin-workbench";
  /** Primary Platform module this group belongs to (eight modules). */
  module:
    | "integration-manager"
    | "configuration-manager"
    | "mcp-marketplace"
    | "connector-marketplace"
    | "twin-ai-home"
    | "memory-business-context"
    | "organization-admin"
    | "governance-operations"
    | "shared";
}

const MANAGE: PlatformRole[] = ["admin", "operator", "integrator"];
const ADMIN: PlatformRole[] = ["admin"];

const BASE_NAV_GROUPS: NavGroup[] = [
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
        description:
          "Host connections, direct connections, ConnectionBindings, and workspace grants",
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
        id: "agentic-playground",
        label: "Playground & Evaluations",
        route: "/agentic/playground",
        roles: [],
        surface: "customer-platform",
        module: "twin-ai-home",
        binding: "contract",
        contractName: "Scoped evaluation runner and evidence read",
        description: "Compare model results against a pinned, authorized context bundle",
      },
      {
        id: "agentic-prompts",
        label: "Prompts & Tools",
        route: "/agentic/prompts",
        roles: [],
        surface: "customer-platform",
        module: "twin-ai-home",
        binding: "contract",
        contractName: "Versioned workspace prompt registry and governed persistence",
        description: "Draft prompts and slash commands, and locate tool bindings",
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
        binding: "bound",
        description: "Activated capabilities resolved via Gateway capability-fabric.list",
      },
      {
        id: "mcp-pool",
        label: "MCP Pool",
        route: "/capabilities/mcp-pool",
        roles: MANAGE,
        surface: "customer-platform",
        module: "mcp-marketplace",
        binding: "bound",
        description:
          "MCP runtimes, tools, capability mappings, and binding eligibility. Provider connections stay in Integration Manager.",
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
        binding: "bound",
        description:
          "Published Spine Network MCP endpoints and host distribution via network.publications",
      },
      {
        id: "assets",
        label: "Plugins · Tools · Skills",
        route: "/capabilities/assets",
        roles: MANAGE,
        surface: "customer-platform",
        module: "shared",
        binding: "bound",
        description:
          "Activated provider assets, domain packs, skills, and workflows via capability-fabric.assets",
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
        label: "Living Context & Memory",
        route: "/context",
        roles: [],
        surface: "customer-platform",
        module: "memory-business-context",
        binding: "bound",
        description:
          "Canonical Spine Fabric coverage, freshness, and entity evidence via spine.entities",
      },
      {
        id: "fabric-store",
        label: "Fabric Store Overview",
        route: "/context/fabric",
        roles: [],
        surface: "customer-platform",
        module: "memory-business-context",
        binding: "bound",
        description:
          "Workspace entity and relationship observations from the Gateway context graph",
      },
      {
        id: "context-bundles",
        label: "Bundles & Projections",
        route: "/context/bundles",
        roles: [],
        surface: "customer-platform",
        module: "memory-business-context",
        binding: "contract",
        contractName: "Scoped context bundle and projection inventories",
        description: "Versioned bundles, assembly receipts, and published projections",
      },
      {
        id: "context-files",
        label: "Files, Documents & Media",
        route: "/context/files",
        roles: [],
        surface: "customer-platform",
        module: "memory-business-context",
        binding: "contract",
        contractName: "Authorized object inventory, metadata and access",
        description: "Search authorized knowledge; storage operations are not connected",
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
        id: "memory",
        label: "Published Memory",
        route: "/memory",
        roles: [],
        surface: "customer-platform",
        module: "memory-business-context",
        binding: "bound",
        description: "Published memory promotions, not pending Memory Queue items",
      },
      {
        id: "continuity",
        label: "Continuity & Checkpoints",
        route: "/context/continuity",
        roles: [],
        surface: "customer-platform",
        module: "memory-business-context",
        binding: "bound",
        description: "Continuity runs and checkpoints",
      },
      {
        id: "graph",
        label: "Records & Lineage",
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
      {
        id: "evidence-centre",
        label: "Compliance & Evidence Centre",
        route: "/govern/evidence",
        roles: ADMIN,
        surface: "platform-administration",
        module: "governance-operations",
        binding: "contract",
        contractName: "Scoped compliance index, retention and evidence export",
        description: "Inspect verification receipts separately from health and telemetry",
      },
      {
        id: "service-manager",
        label: "Service Manager",
        route: "/operations/services",
        roles: ADMIN,
        surface: "platform-administration",
        module: "governance-operations",
        binding: "contract",
        contractName: "operations.service.inventory — GET /api/v1/operations/services",
        adminOnly: true,
        description: "Platform services, their source, environments and release status",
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
        adminOnly: true,
        description: "Issue expiring scoped read keys, review usage and revoke access",
      },
      {
        id: "api-playground",
        label: "API Playground",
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
        adminOnly: true,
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
        adminOnly: true,
      },
      {
        id: "application-registry",
        label: "Application Registry",
        route: "/organization/application-registry",
        roles: ADMIN,
        surface: "platform-administration",
        module: "organization-admin",
        binding: "contract",
        contractName: "Organization client registry and entitlement-scoped switcher preview",
        adminOnly: true,
        description: "Client registration, application details, and switcher eligibility",
      },
      {
        id: "members",
        label: "Members & Roles",
        route: "/admin/members",
        roles: ADMIN,
        surface: "platform-administration",
        module: "organization-admin",
        binding: "bound",
        adminOnly: true,
      },
      {
        id: "security",
        label: "Security",
        route: "/admin/security",
        roles: ADMIN,
        surface: "platform-administration",
        module: "organization-admin",
        binding: "bound",
        adminOnly: true,
      },
      {
        id: "billing",
        label: "Billing",
        route: "/admin/billing",
        roles: ADMIN,
        binding: "bound",
        surface: "platform-administration",
        module: "organization-admin",
        adminOnly: true,
      },
    ],
  },
];

/** A proposed management view: it names the group that receives it and nothing else about the catalogue. */
type ProposedDestination = Omit<NavDestination, "roles" | "surface" | "module"> & { group: string };

const PROPOSED: ProposedDestination[] = [
  // Overview & Operations
  {
    group: "integrate",
    id: "integration-inventory",
    label: "Integration inventory",
    route: "/integrate/inventory",
    binding: "bound",
    description: "The curated connector, MCP and AI-host catalog beneath the Integration Manager",
  },
  {
    group: "govern",
    id: "control-plane",
    label: "Control plane",
    route: "/control-plane",
    binding: "bound",
    description:
      "The platform estate read from committed inventories — services, capabilities, MCP servers and AI hosts",
  },
  {
    group: "govern",
    id: "operations-center",
    label: "Operations Center",
    route: "/operations/center",
    binding: "contract",
    contractName: "GET /api/v1/operations/services — runtime state, logs and metrics",
    description:
      "The platform estate from committed configuration, with an availability ladder and a release-blocking queue",
  },
  {
    group: "govern",
    id: "operations-incidents",
    label: "Incidents",
    route: "/operations/incidents",
    binding: "unsupported",
    contractName: "operations.incidents — no incident store exists",
    description: "Open and resolved platform incidents",
  },

  // Organization & Identity
  {
    group: "admin",
    id: "workspaces",
    label: "Workspaces",
    route: "/admin/workspaces",
    binding: "bound",
    description: "Workspaces returned by Tenancy for this organization",
  },
  {
    group: "admin",
    id: "teams",
    label: "Teams",
    route: "/admin/teams",
    binding: "unsupported",
    contractName: "admin.teams — no team store exists",
    description: "Teams and their membership",
  },
  {
    group: "admin",
    id: "machine-identities",
    label: "Machine Identities",
    route: "/admin/machine-identities",
    binding: "unsupported",
    contractName: "admin.machine-identities — One Auth issues none yet",
    description: "Non-human identities and their scopes",
  },

  // Integration
  {
    group: "integrate",
    id: "connection-health",
    label: "Connection Health",
    route: "/integrate/connection-health",
    binding: "bound",
    description: "Authorization and per-fact health per connection",
  },

  // MCP & Capabilities
  {
    group: "capabilities",
    id: "mcp-registry",
    label: "MCP Registry",
    route: "/capabilities/mcp-registry",
    binding: "bound",
    description: "Provisioned MCP registry entries from the build catalog",
  },
  {
    group: "capabilities",
    id: "mcp-clients",
    label: "MCP Clients",
    route: "/capabilities/mcp-clients",
    binding: "bound",
    description: "Registered MCP client connections and their connector bindings",
  },
  {
    group: "capabilities",
    id: "capability-testing",
    label: "Capability Testing",
    route: "/capabilities/testing",
    binding: "unsupported",
    contractName: "capability.test — no invocation sandbox contract exists",
    description: "Exercise a capability against a test payload",
  },

  // Agents & Intelligence
  {
    group: "intelligence",
    id: "agent-manager",
    label: "Agent Manager",
    route: "/agents",
    binding: "bound",
    description: "Registered agent definitions, runtime health and execution records",
  },
  {
    group: "intelligence",
    id: "agent-registry",
    label: "Agent Registry",
    route: "/agents/registry",
    binding: "bound",
    description: "Agent definitions the runtime registers for discovery",
  },
  {
    group: "intelligence",
    id: "agent-runtime",
    label: "Agent Runtime",
    route: "/agents/runtime",
    binding: "bound",
    description: "Live health and binding checks from the agent runtime",
  },
  {
    group: "intelligence",
    id: "agent-executions",
    label: "Agent Executions",
    route: "/agents/executions",
    binding: "bound",
    description: "Agent and Twin executions as Hermes records them",
  },
  {
    group: "intelligence",
    id: "twin-management",
    label: "Twin Management",
    route: "/agents/twin",
    binding: "unsupported",
    contractName: "twin.management — Twin lives in Agentic Home",
    description: "Twin configuration and boundaries",
  },
  {
    group: "intelligence",
    id: "agent-autotuner",
    label: "Adaptive Autotuner",
    route: "/agents/autotuner",
    binding: "unsupported",
    contractName: "agents.autotune — no tuning contract exists",
    description: "Adaptive tuning proposals for agents",
  },
  {
    group: "intelligence",
    id: "agent-schedules",
    label: "Agent Schedules",
    route: "/agents/schedules",
    binding: "unsupported",
    contractName: "agents.schedules — no scheduler contract exists",
    description: "Scheduled and triggered agent runs",
  },

  // AI Providers & Models
  {
    group: "intelligence",
    id: "fallback-policies",
    label: "Fallback Policies",
    route: "/intelligence/fallback",
    binding: "unsupported",
    contractName: "models.fallback.policy — routing contract does not expose policies",
    description: "Model fallback order and conditions",
  },

  // Skills & Automation
  {
    group: "pipelines",
    id: "automation-manager",
    label: "Automation Manager",
    route: "/pipelines/automation",
    binding: "unsupported",
    contractName: "automation.rules — no automation store exists",
    description: "Automation rules and their state",
  },
  {
    group: "pipelines",
    id: "trigger-manager",
    label: "Trigger Manager",
    route: "/pipelines/triggers",
    binding: "unsupported",
    contractName: "pipeline.triggers — triggers are not readable",
    description: "Event and schedule triggers",
  },
  {
    group: "pipelines",
    id: "task-manager",
    label: "Task Manager",
    route: "/pipelines/tasks",
    binding: "unsupported",
    contractName: "pipeline.tasks — no task projection exists",
    description: "Long-running tasks and their progress",
  },
  {
    group: "pipelines",
    id: "job-scheduler",
    label: "Job Scheduler",
    route: "/pipelines/scheduler",
    binding: "unsupported",
    contractName: "pipeline.scheduler — no scheduler contract exists",
    description: "Scheduled jobs and their next run",
  },

  // Data & Context
  {
    group: "pipelines",
    id: "loader-manager",
    label: "Loader Manager",
    route: "/pipelines/loaders",
    binding: "unsupported",
    contractName: "pipeline.loaders — loaders are bundled into the Pipeline Worker",
    description: "Source loaders and their coverage",
  },
  {
    group: "pipelines",
    id: "normalizer-manager",
    label: "Normalizer Manager",
    route: "/pipelines/normalizers",
    binding: "unsupported",
    contractName: "pipeline.normalizers — normalizers are bundled into the Pipeline Worker",
    description: "Normalization rules and their results",
  },
  {
    group: "context",
    id: "data-quality",
    label: "Data Quality",
    route: "/context/data-quality",
    binding: "bound",
    description: "Canonical intake, admission and retirement counts for this workspace",
  },

  // Knowledge & Continuity
  {
    group: "context",
    id: "context-inspector",
    label: "Context Inspector",
    route: "/context/inspector",
    binding: "unsupported",
    contractName: "context.inspect — no authorized composition read exists",
    description: "What an authorized actor or agent can see",
  },
  {
    group: "context",
    id: "retrieval-testing",
    label: "Retrieval Testing",
    route: "/context/retrieval-testing",
    binding: "unsupported",
    contractName: "knowledge.retrieve.test — retrieval has no test contract",
    description: "Exercise retrieval against a question",
  },

  // Infrastructure & Deployment
  {
    group: "govern",
    id: "infrastructure-manager",
    label: "Infrastructure Manager",
    route: "/operations/infrastructure",
    binding: "unsupported",
    contractName: "operations.infrastructure — no infrastructure read exists",
    description: "Cloudflare, Neon and storage resources",
  },
  {
    group: "govern",
    id: "environment-manager",
    label: "Environment Manager",
    route: "/operations/environments",
    binding: "unsupported",
    contractName: "operations.environments — environments are deploy config only",
    description: "Environments and their configuration",
  },
  {
    group: "govern",
    id: "deployment-manager",
    label: "Deployment Manager",
    route: "/operations/deployments",
    binding: "unsupported",
    contractName: "operations.deployments — Bitbucket Pipelines is not read",
    description: "Deployments, versions and rollback points",
  },
  {
    group: "govern",
    id: "bitbucket-pipelines",
    label: "Bitbucket Pipelines",
    route: "/operations/pipelines",
    binding: "unsupported",
    contractName: "operations.pipelines — no pipeline API client exists",
    description: "Pipeline runs and their gates",
  },
  {
    group: "govern",
    id: "resource-bindings",
    label: "Resource Bindings",
    route: "/operations/bindings",
    binding: "unsupported",
    contractName: "operations.bindings — Worker settings are not read",
    description: "Runtime bindings per service and environment",
  },
  {
    group: "govern",
    id: "secrets-manager",
    label: "Secrets Manager",
    route: "/operations/secrets",
    binding: "unsupported",
    contractName: "operations.secrets — Infisical is read out-of-band, names only",
    description: "Secret references and coverage, never values",
  },
  {
    group: "govern",
    id: "networking",
    label: "Networking",
    route: "/operations/networking",
    binding: "unsupported",
    contractName: "operations.networking — no DNS or route read exists",
    description: "Routes, DNS and zones",
  },
  {
    group: "govern",
    id: "backup-recovery",
    label: "Backup & Recovery",
    route: "/operations/recovery",
    binding: "unsupported",
    contractName: "operations.recovery — no backup contract exists",
    description: "Backups, restore points and recovery drills",
  },

  // Observability
  {
    group: "govern",
    id: "metrics",
    label: "Metrics",
    route: "/govern/metrics",
    binding: "unsupported",
    contractName: "observability.metrics — no telemetry query exists",
    description: "Service and runtime metrics",
  },
  {
    group: "govern",
    id: "alerts",
    label: "Alerts",
    route: "/govern/alerts",
    binding: "unsupported",
    contractName: "observability.alerts — no alert store exists",
    description: "Open alerts and their thresholds",
  },
  {
    group: "govern",
    id: "dependency-health",
    label: "Dependency Health",
    route: "/govern/dependencies",
    binding: "unsupported",
    contractName: "observability.dependencies — dependency graph is not served",
    description: "Upstream and downstream dependency health",
  },
  {
    group: "govern",
    id: "performance",
    label: "Performance",
    route: "/govern/performance",
    binding: "unsupported",
    contractName: "observability.performance — no latency read exists",
    description: "Latency, saturation and error rates",
  },

  // Marketplace & Distribution
  {
    group: "capabilities",
    id: "extension-manager",
    label: "Extension Manager",
    route: "/capabilities/extensions",
    binding: "unsupported",
    contractName: "marketplace.extensions — no extension catalogue exists",
    description: "Installed and available extensions",
  },
  {
    group: "capabilities",
    id: "distribution-channels",
    label: "Distribution Channels",
    route: "/capabilities/distribution",
    binding: "bound",
    description: "AI host distribution packages from the public marketplace catalog",
  },
  {
    group: "capabilities",
    id: "release-manager",
    label: "Release Manager",
    route: "/capabilities/releases",
    binding: "unsupported",
    contractName: "marketplace.releases — no release record exists",
    description: "Package releases and their readiness",
  },
  {
    group: "capabilities",
    id: "verification-center",
    label: "Verification Center",
    route: "/capabilities/verification",
    binding: "unsupported",
    contractName: "marketplace.verification — evidence is not served",
    description: "Package verification evidence and freshness",
  },

  // Developer Center
  {
    group: "developers",
    id: "developer-workbench",
    label: "Developer Workbench",
    route: "/developers/workbench",
    binding: "unsupported",
    contractName: "dev.workbench — Dev MCP has no runner or ingress",
    description: "Repositories, patches, checks and pull requests",
  },
  {
    group: "developers",
    id: "sdk-manager",
    label: "SDK Manager",
    route: "/developers/sdk",
    binding: "bound",
    description: "Published SDK versions from the public npm registry",
  },
  {
    group: "developers",
    id: "developer-mcp-pool",
    label: "Developer MCP Pool",
    route: "/developers/mcp-pool",
    binding: "unsupported",
    contractName: "dev.mcp.pool — pool binding exists, no runner behind it",
    description: "Engineering tools available to authorized developers",
  },
  {
    group: "developers",
    id: "testing-center",
    label: "Testing Center",
    route: "/developers/testing",
    binding: "unsupported",
    contractName: "dev.tests — no test-result read exists",
    description: "Contract and browser test results",
  },
  {
    group: "developers",
    id: "repository-manager",
    label: "Repository Manager",
    route: "/developers/repositories",
    binding: "unsupported",
    contractName: "dev.repos — Bitbucket is not reached from the Console",
    description: "Canonical repositories and their state",
  },
  {
    group: "developers",
    id: "developer-docs",
    label: "Documentation",
    route: "/developers/docs",
    binding: "unsupported",
    contractName: "docs.index — no documentation read exists",
    description: "Engineering documentation and contracts",
  },

  // Commercial Operations
  {
    group: "admin",
    id: "entitlements",
    label: "Entitlements",
    route: "/admin/entitlements",
    binding: "bound",
    description: "Plan, features and limits reported by Billing",
  },
  {
    group: "admin",
    id: "quotas",
    label: "Quotas",
    route: "/admin/quotas",
    binding: "bound",
    description: "Reported limits against reported usage",
  },
  {
    group: "admin",
    id: "invoices",
    label: "Invoices",
    route: "/admin/invoices",
    binding: "bound",
    description: "Invoices returned by Billing",
  },
  {
    group: "admin",
    id: "cost-management",
    label: "Cost Management",
    route: "/admin/costs",
    binding: "bound",
    description: "Recorded usage totals reported by Billing",
  },

  // Settings
  {
    group: "admin",
    id: "workspace-settings",
    label: "Workspace Settings",
    route: "/settings/workspaces",
    binding: "unsupported",
    contractName: "settings.workspaces — no workspace settings API exists",
    description: "Per-workspace configuration",
  },
  {
    group: "admin",
    id: "preferences",
    label: "Preferences",
    route: "/settings/preferences",
    binding: "unsupported",
    contractName: "settings.preferences — no preference store exists",
    description: "Personal display and behaviour preferences",
  },
  {
    group: "admin",
    id: "notifications",
    label: "Notifications",
    route: "/settings/notifications",
    binding: "unsupported",
    contractName: "settings.notifications — no notification channel exists",
    description: "What the platform notifies you about",
  },
  {
    group: "admin",
    id: "feature-flags",
    label: "Feature Flags",
    route: "/settings/feature-flags",
    binding: "unsupported",
    contractName: "settings.flags — no flag service exists",
    description: "Feature availability for this organization",
  },
  {
    group: "admin",
    id: "support",
    label: "Support",
    route: "/settings/support",
    binding: "unsupported",
    contractName: "support.request — no support contract exists",
    description: "Support requests and their status",
  },
];

/** Destinations added to `CUSTOMER_NAV_GROUPS`, keyed by the group that receives them. */
export const PROPOSED_MANAGEMENT_DESTINATIONS: Record<string, NavDestination[]> = PROPOSED.reduce(
  (groups, proposed) => {
    const { group, ...destination } = proposed;
    const entry: NavDestination = {
      ...destination,
      roles: ADMIN,
      surface: "platform-administration",
      module: "governance-operations",
    };
    (groups[group] ??= []).push(entry);
    return groups;
  },
  {} as Record<string, NavDestination[]>
);

/** The curated groups plus the proposed management destinations, before module composition. */
export const CATALOGUED_NAV_GROUPS: NavGroup[] = BASE_NAV_GROUPS.map((group) => {
  const proposed = PROPOSED_MANAGEMENT_DESTINATIONS[group.id];
  return proposed ? { ...group, destinations: [...group.destinations, ...proposed] } : group;
});

/**
 * One Platform Console module in the sidebar. `items` names catalogued destinations by id, in
 * display order; a tuple relabels the destination in the module's own vocabulary. Composition
 * moves and relabels destinations only: their routes, roles, surfaces, bindings and admin-only
 * locks come from the catalogue unchanged, so the server-side filter is the same filter.
 */
export interface PlatformModuleSpec {
  id: string;
  label: string;
  route: string;
  icon: string;
  surface: NavGroup["surface"];
  module: NavGroup["module"];
  items: (string | readonly [id: string, label: string])[];
}

/**
 * Platform Console information architecture, from the UX Pilot Platform Console set
 * (designs 14–22, page 6xsuJ0X1vW5YNGzKwRk0): Overview, then Integration Manager, Integration
 * Console, API Management, MCP Management, AI Platform, Activation Manager, Governance and
 * Administration. The designs do not draw Spine Fabric, Configuration or Operations; those
 * ADR-2026-12-06-01 modules keep their own groups so no documented view disappears.
 */
export const PLATFORM_MODULES: readonly PlatformModuleSpec[] = [
  {
    id: "home", label: "Overview", route: "/", icon: "home", surface: "customer-platform", module: "shared",
    items: ["overview"],
  },
  {
    id: "integrate", label: "Integration Manager", route: "/integrate", icon: "plug",
    surface: "customer-platform", module: "integration-manager",
    items: [
      ["integration-manager", "Connections"],
      "marketplace",
      ["connection-health", "Sync & connection health"],
      ["webhooks", "Webhooks"],
      "integration-inventory",
    ],
  },
  {
    id: "pipelines", label: "Integration Console", route: "/pipelines", icon: "git-branch",
    surface: "customer-platform", module: "configuration-manager",
    items: [
      ["workflows", "Integration flows"],
      ["pipelines-home", "Pipeline configuration"],
      ["mappings", "Schema mapping"],
      ["routes", "Routes"],
      ["normalizer-manager", "Transformations"],
      ["trigger-manager", "Triggers"],
      ["runs", "Run history"],
      "reconciliation",
      ["loader-manager", "Loaders"],
      ["automation-manager", "Automations"],
      ["task-manager", "Tasks"],
      ["job-scheduler", "Scheduler"],
    ],
  },
  {
    id: "developers", label: "API Management", route: "/developers", icon: "code",
    surface: "customer-platform", module: "configuration-manager",
    items: [
      ["api-reference", "API registry"],
      ["api-playground", "API explorer"],
      ["api-keys", "API keys"],
      ["machine-identities", "Service accounts"],
      ["usage", "Usage & rate limits"],
      ["logs", "Request logs"],
      ["sdk-manager", "SDKs"],
      ["developer-docs", "Documentation"],
      ["testing-center", "Testing"],
      ["repository-manager", "Repositories"],
      "developer-workbench",
      "developer-mcp-pool",
    ],
  },
  {
    id: "capabilities", label: "MCP Management", route: "/capabilities/mcp-pool", icon: "boxes",
    surface: "customer-platform", module: "mcp-marketplace",
    items: [
      ["mcp-pool", "Tenant MCP Pool"],
      ["mcp-registry", "MCP servers"],
      "mcp-marketplace",
      ["network", "Tool discovery"],
      ["capability-manager", "Capabilities"],
      ["capability-testing", "Tool playground"],
      ["mcp-clients", "MCP clients"],
      ["extension-manager", "Extensions"],
      ["distribution-channels", "Distribution"],
      ["release-manager", "Releases"],
      ["verification-center", "Verification"],
    ],
  },
  {
    id: "intelligence", label: "AI Platform", route: "/intelligence/models", icon: "sparkles",
    surface: "customer-platform", module: "twin-ai-home",
    items: [
      ["models", "AI providers"],
      ["routing", "Models & routing"],
      ["hosts", "AI hosts"],
      ["agent-manager", "Agents"],
      ["assets", "Skills & plugins"],
      ["agentic-prompts", "Prompts & tools"],
      ["agentic-playground", "Playground & evaluations"],
      ["domains", "Domain intelligence"],
      ["agent-registry", "Agent registry"],
      ["agent-runtime", "Agent runtime"],
      ["agent-executions", "Agent executions"],
      "twin-management",
      ["agent-autotuner", "Adaptive autotuner"],
      ["agent-schedules", "Agent schedules"],
      ["fallback-policies", "Fallback policies"],
    ],
  },
  {
    id: "activation", label: "Activation Manager", route: "/integrate/activate", icon: "rocket",
    surface: "customer-platform", module: "integration-manager",
    items: [
      ["activate", "Capability activation"],
      ["readiness", "Readiness"],
      ["entitlements", "Entitlements"],
      ["dependency-health", "Dependencies"],
    ],
  },
  {
    id: "govern", label: "Governance", route: "/govern", icon: "shield",
    surface: "customer-platform", module: "governance-operations",
    items: [
      "approvals",
      ["policies", "Approval & access policies"],
      ["executions", "Executions & receipts"],
      "audit",
      "traces",
      ["evidence-centre", "Compliance & evidence"],
      "activity",
    ],
  },
  {
    id: "context", label: "Spine Fabric", route: "/context", icon: "database",
    surface: "customer-platform", module: "memory-business-context",
    items: [
      "fabric", "fabric-store", "context-bundles", "context-files", "knowledge", "memory-providers", "memory",
      "continuity", "graph", "data-quality", "context-inspector", "retrieval-testing",
    ],
  },
  {
    id: "configure", label: "Configuration", route: "/configure", icon: "sliders",
    surface: "customer-platform", module: "configuration-manager",
    items: ["environment", "workspace-drafts", "discovery", "schemas", "config-policies", "versions", "configuration-fabric"],
  },
  {
    id: "operations", label: "Operations", route: "/operations/services", icon: "terminal",
    surface: "platform-administration", module: "governance-operations",
    items: [
      "service-manager", "observability", "metrics", "alerts", "performance", "control-plane", "operations-center",
      "operations-incidents", "infrastructure-manager", "environment-manager", "deployment-manager",
      "bitbucket-pipelines", "resource-bindings", "secrets-manager", "networking", "backup-recovery",
    ],
  },
  {
    id: "admin", label: "Administration", route: "/admin", icon: "settings",
    surface: "platform-administration", module: "organization-admin",
    items: [
      "organizations", "workspaces", ["members", "Members"], ["access", "One Access"], "security",
      ["billing", "Billing & subscriptions"], "quotas", "invoices", "cost-management", "teams",
      "application-registry", "workspace-settings", "preferences", "notifications", "feature-flags", "support",
    ],
  },
];

/**
 * Compose the catalogued destinations into the Platform Console modules. Throws when a
 * catalogued destination is placed twice or not at all, or when a module names a destination
 * that does not exist, so a regrouping can never silently drop a view.
 */
export function composePlatformModules(groups: readonly NavGroup[], modules: readonly PlatformModuleSpec[]): NavGroup[] {
  const byId = new Map<string, NavDestination>();
  for (const group of groups) {
    for (const destination of group.destinations) {
      if (byId.has(destination.id)) throw new Error(`Navigation destination "${destination.id}" is catalogued twice.`);
      byId.set(destination.id, destination);
    }
  }
  const placed = new Set<string>();
  const composed = modules.map((spec): NavGroup => ({
    id: spec.id,
    label: spec.label,
    route: spec.route,
    icon: spec.icon,
    defaultOpen: false,
    surface: spec.surface,
    module: spec.module,
    destinations: spec.items.map((item) => {
      const [id, label] = typeof item === "string" ? [item, undefined] : item;
      const destination = byId.get(id);
      if (!destination) throw new Error(`Platform module "${spec.id}" names unknown destination "${id}".`);
      if (placed.has(id)) throw new Error(`Navigation destination "${id}" is placed in more than one module.`);
      placed.add(id);
      return label ? { ...destination, label } : destination;
    }),
  }));
  const unplaced = [...byId.keys()].filter((id) => !placed.has(id));
  if (unplaced.length) throw new Error(`Navigation destinations not placed in any module: ${unplaced.join(", ")}.`);
  return composed;
}

/** Every surface consumes the same catalogue, composed into the Platform Console modules. */
export const CUSTOMER_NAV_GROUPS: NavGroup[] = composePlatformModules(CATALOGUED_NAV_GROUPS, PLATFORM_MODULES);

export function isDestinationVisible(
  dest: NavDestination,
  profile: string,
  surface?: string
): boolean {
  if (dest.adminOnly) {
    // Admin-only areas stay in the navigation for members, with a lock. The
    // page enforces the boundary; the entry never grants it.
    return profile !== "guest" && (surface === undefined || dest.surface === surface);
  }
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
  surface:
    | "customer-platform"
    | "platform-administration"
    | "internal-control"
    | "human-workbench"
    | "twin-workbench"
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

/**
 * Real supporting pages reached from drilldowns and cross-links rather than the sidebar.
 * They are not part of the company-wide IA, but the console still resolves their label,
 * description and breadcrumb from the one catalogue.
 */
const SUPPORTING_NAV_GROUP: NavGroup = {
  id: "supporting",
  label: "Supporting views",
  route: "/",
  icon: "shield",
  defaultOpen: false,
  surface: "platform-administration",
  module: "governance-operations",
  destinations: [
    {
      id: "usage",
      label: "Platform Analytics",
      route: "/usage",
      roles: ADMIN,
      surface: "platform-administration",
      module: "governance-operations",
      description:
        "Visitors, activated tenants and active workspaces with usage and cost trends; every card names its window, source and cohort.",
      binding: "bound",
    },
    {
      id: "health",
      label: "Health",
      route: "/health",
      roles: [],
      surface: "customer-platform",
      module: "governance-operations",
      description: "Observed readiness of the layers this workspace depends on.",
      binding: "bound",
    },
    {
      id: "security",
      label: "Security",
      route: "/security",
      roles: ADMIN,
      surface: "platform-administration",
      module: "governance-operations",
      description: "Session provenance, enforced policy version and recent denied actions.",
      binding: "bound",
    },
    {
      id: "roles",
      label: "Roles & Permissions",
      route: "/roles",
      roles: ADMIN,
      surface: "platform-administration",
      module: "governance-operations",
      description: "The role-to-permission policy the Board enforces on the server.",
      binding: "bound",
    },
    {
      id: "adaptation",
      label: "Adaptation",
      route: "/adaptation",
      roles: [],
      surface: "customer-platform",
      module: "shared",
      description: "Continuity and adaptation state reported by the runtime.",
      binding: "bound",
    },
    {
      id: "automations",
      label: "Automations",
      route: "/automations",
      roles: [],
      surface: "customer-platform",
      module: "shared",
      description: "Workflows and triggers registered for this tenant.",
      binding: "bound",
    },
  ],
};

export function findDestination(
  route: string
): { group: NavGroup; destination: NavDestination } | null {
  for (const group of CUSTOMER_NAV_GROUPS) {
    const destination = group.destinations.find((d) => d.route === route);
    if (destination) return { group, destination };
  }
  const supporting = SUPPORTING_NAV_GROUP.destinations.find((d) => d.route === route);
  return supporting ? { group: SUPPORTING_NAV_GROUP, destination: supporting } : null;
}
