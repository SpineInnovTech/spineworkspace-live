/**
 * Console information architecture — ten primary areas plus the Control Board.
 *
 * Verb-led, matching enterprise control-plane references. Visibility is decided
 * server-side from the viewer's profile (`lib/server/viewer.ts`) and the result
 * is passed to the shell as data; the client never filters by role.
 *
 * `binding` records the module's current data state so the UI and the
 * definition-of-done can be audited: `bound` (owner contract wired in source;
 * deployment and live acceptance are separate), `contract` (needs an
 * authorized read contract — named in `contractName`), `unsupported` (no
 * backend capability exists yet).
 *
 * Group names stay SpineWorkspace ownership. Vercel is the console's
 * interaction quality bar (ADR-2026-11-13-04), not a rename to Team or Project.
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
    destinations: [
      {
        id: "overview",
        label: "Overview",
        route: "/",
        roles: [],
        binding: "bound",
        description: "Exceptions, readiness, recent activity",
      },
      {
        id: "access",
        label: "One Access",
        route: "/account",
        roles: [],
        binding: "bound",
        description: "Your workspace access, memberships and session",
      },
      {
        id: "readiness",
        label: "Readiness",
        route: "/readiness",
        roles: [],
        binding: "bound",
        description: "Workspace discovery and activation checklist",
      },
      {
        id: "activity",
        label: "Activity",
        route: "/activity",
        roles: [],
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
    destinations: [
      {
        id: "integration-manager",
        label: "Integration Manager",
        route: "/integrate",
        roles: [],
        binding: "bound",
        description: "Host connections, direct connections, ConnectionBindings, and workspace grants",
      },
      {
        id: "marketplace",
        label: "Connector Marketplace",
        route: "/integrate/marketplace",
        roles: [],
        binding: "bound",
        description: "Browse and connect providers",
      },
      {
        id: "hosts",
        label: "Connected Hosts",
        route: "/integrate/hosts",
        roles: [],
        binding: "bound",
        description: "Configured hosts and owner-reported connections",
      },
      {
        id: "activate",
        label: "Activation Hub",
        route: "/integrate/activate",
        roles: [],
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
    destinations: [
      {
        id: "environment",
        label: "Configuration Manager",
        route: "/configure",
        roles: MANAGE,
        binding: "bound",
        description: "Workspace drafts, compiled artifacts, and runtime observations",
      },
      {
        id: "workspace-drafts",
        label: "Workspace Drafts",
        route: "/configuration",
        roles: MANAGE,
        binding: "bound",
        description: "Versioned workspace settings and activation evidence",
      },
      {
        id: "discovery",
        label: "Discovery",
        route: "/configure/discovery",
        roles: MANAGE,
        binding: "bound",
        description: "Gateway navigation and capability findings",
      },
      {
        id: "schemas",
        label: "Schemas",
        route: "/configure/schemas",
        roles: MANAGE,
        binding: "bound",
        description: "Canonical object definitions and the scoped workspace schema",
      },
      {
        id: "mappings",
        label: "Mappings",
        route: "/configure/mappings",
        roles: MANAGE,
        binding: "bound",
        description:
          "Registered provider object classifications; workspace field activation is separate",
      },
      {
        id: "routes",
        label: "Routes",
        route: "/configure/routes",
        roles: MANAGE,
        binding: "bound",
        description: "Published API route contracts and access requirements",
      },
      {
        id: "config-policies",
        label: "Policies",
        route: "/configure/policies",
        roles: MANAGE,
        binding: "bound",
        description: "Compiled policy definitions, separate from execution authority",
      },
      {
        id: "versions",
        label: "Compiled Versions",
        route: "/configure/versions",
        roles: MANAGE,
        binding: "bound",
        description: "Bundled artifact and effective deployment values",
      },
      {
        id: "configuration-fabric",
        label: "Configuration Fabric",
        route: "/platform/configuration-fabric",
        roles: MANAGE,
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
    destinations: [
      {
        id: "twin",
        label: "Twin Home",
        route: "/intelligence/twin",
        roles: [],
        binding: "bound",
        description: "Select business records, explore objectives, and resume Work",
      },
      {
        id: "twin-agents",
        label: "Twin › Contributors",
        route: "/intelligence/twin/agents",
        roles: ["admin"],
        binding: "bound",
        description: "Enroll workspace reasoning helpers with scoped permissions",
      },
      {
        id: "domains",
        label: "Domain Intelligence",
        route: "/intelligence/domains",
        roles: [],
        binding: "bound",
        description: "Review and manage current membership access by domain",
      },
      {
        id: "models",
        label: "Models & Providers",
        route: "/intelligence/models",
        roles: MANAGE,
        binding: "bound",
        description: "Published model capabilities",
      },
      {
        id: "routing",
        label: "Model Router",
        route: "/intelligence/routing",
        roles: MANAGE,
        binding: "bound",
        description: "Control admitted model routes for this workspace",
      },
      {
        id: "ai-playground",
        label: "AI Playground",
        route: "/intelligence/playground",
        roles: MANAGE,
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
    destinations: [
      {
        id: "capability-manager",
        label: "Capability Manager",
        route: "/capabilities",
        roles: MANAGE,
        binding: "bound",
        description: "Activated capabilities resolved via Gateway capability-fabric.list",
      },
      {
        id: "mcp-pool",
        label: "MCP Pool",
        route: "/capabilities/mcp-pool",
        roles: MANAGE,
        binding: "bound",
        description: "MCP runtimes, tools, capability mappings, and binding eligibility. Provider connections stay in Integration Manager.",
      },
      {
        id: "mcp-marketplace",
        label: "MCP Marketplace",
        route: "/capabilities/mcp-marketplace",
        roles: [],
        binding: "bound",
      },
      {
        id: "network",
        label: "Spine Network",
        route: "/capabilities/network",
        roles: MANAGE,
        binding: "bound",
        description: "Published Spine Network MCP endpoints and host distribution via network.publications",
      },
      {
        id: "assets",
        label: "Plugins · Tools · Skills",
        route: "/capabilities/assets",
        roles: MANAGE,
        binding: "bound",
        description: "Activated provider assets, domain packs, skills, and Gateway plugin listings via capability-fabric.assets",
      },
    ],
  },
  {
    id: "context",
    label: "Context",
    route: "/context",
    icon: "database",
    defaultOpen: false,
    destinations: [
      {
        id: "fabric",
        label: "Spine Fabric",
        route: "/context",
        roles: [],
        binding: "bound",
        description: "Canonical Spine Fabric coverage, freshness, and entity evidence via spine.entities",
      },
      {
        id: "knowledge",
        label: "Knowledge",
        route: "/context/knowledge",
        roles: [],
        binding: "bound",
        description: "Search authorized documents and evidence",
      },
      {
        id: "memory-providers",
        label: "Memory Providers",
        route: "/context/memory-providers",
        roles: MANAGE,
        binding: "bound",
        description: "Configure scoped memory recall and capture",
      },
      {
        id: "continuity",
        label: "Memory & Continuity",
        route: "/context/continuity",
        roles: [],
        binding: "bound",
        description: "Continuity runs and checkpoints",
      },
      {
        id: "graph",
        label: "Entity Graph",
        route: "/context/graph",
        roles: [],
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
    destinations: [
      {
        id: "pipelines-home",
        label: "Pipelines",
        route: "/pipelines",
        roles: MANAGE,
        binding: "bound",
        description: "Observed normalization stages and workspace intake state",
      },
      {
        id: "runs",
        label: "Runs",
        route: "/pipelines/runs",
        roles: MANAGE,
        binding: "bound",
        description: "Recorded stage attempts and bounded run evidence",
      },
      {
        id: "workflows",
        label: "Workflows",
        route: "/pipelines/workflows",
        roles: MANAGE,
        binding: "bound",
        description: "Pause or resume workspace intake with verified readback",
      },
      {
        id: "reconciliation",
        label: "Reconciliation",
        route: "/pipelines/reconciliation",
        roles: MANAGE,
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
    destinations: [
      {
        id: "approvals",
        label: "Approvals",
        route: "/govern/approvals",
        roles: ADMIN,
        binding: "bound",
        description: "Plans awaiting approval in the current workspace",
      },
      {
        id: "policies",
        label: "Policies",
        route: "/govern/policies",
        roles: ADMIN,
        binding: "bound",
        description: "Review and update tenant governance policy with an audit reason",
      },
      {
        id: "executions",
        label: "Hermes Execution",
        route: "/govern/executions",
        roles: ADMIN,
        binding: "bound",
        description: "Saved execution receipts and verification outcomes",
      },
      {
        id: "audit",
        label: "Audit",
        route: "/govern/audit",
        roles: ADMIN,
        binding: "bound",
        description: "Recorded decisions, execution events and policy changes",
      },
      {
        id: "traces",
        label: "Traces",
        route: "/govern/traces",
        roles: ADMIN,
        binding: "bound",
        description: "Correlate recorded plans, decisions and receipts",
      },
      {
        id: "observability",
        label: "Observability",
        route: "/govern/observability",
        roles: ADMIN,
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
    destinations: [
      {
        id: "api-reference",
        label: "API Reference",
        route: "/developers",
        roles: [],
        binding: "bound",
        description: "Gateway API, SDK methods, access and readback contracts",
      },
      {
        id: "api-keys",
        label: "API Keys",
        route: "/developers/keys",
        roles: ["admin", "integrator"],
        binding: "bound",
        description: "Issue expiring scoped read keys, review usage and revoke access",
      },
      {
        id: "api-playground",
        label: "Playground",
        route: "/developers/playground",
        roles: ADMIN,
        binding: "bound",
        description: "Run approved read checks against published Platform APIs",
      },
      {
        id: "webhooks",
        label: "Webhooks",
        route: "/developers/webhooks",
        roles: ADMIN,
        binding: "bound",
        description: "Register receivers and review durable delivery attempts",
      },
      {
        id: "logs",
        label: "Request Logs",
        route: "/developers/logs",
        roles: ADMIN,
        binding: "bound",
        description: "Saved Console API checks with status and timing",
      },
      {
        id: "usage",
        label: "Usage",
        route: "/developers/usage",
        roles: ADMIN,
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
    destinations: [
      {
        id: "organizations",
        label: "Organizations",
        route: "/admin/organizations",
        roles: ADMIN,
        binding: "bound",
      },
      {
        id: "members",
        label: "Members & Roles",
        route: "/admin/members",
        roles: ADMIN,
        binding: "bound",
      },
      {
        id: "security",
        label: "Security",
        route: "/admin/security",
        roles: ADMIN,
        binding: "bound",
      },
      { id: "billing", label: "Billing", route: "/admin/billing", roles: ADMIN, binding: "bound" },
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
  destinations: [
    { id: "fleet", label: "Fleet", route: "/control/fleet", roles: [], binding: "bound" },
    {
      id: "tenants",
      label: "Tenants",
      route: "/control/tenants",
      roles: [],
      binding: "bound",
      description: "Inspect organizations and audit display-name changes",
    },
    {
      id: "releases",
      label: "Releases",
      route: "/control/releases",
      roles: [],
      binding: "bound",
      description: "Review exact release records without publishing",
    },
    {
      id: "registries",
      label: "Registries",
      route: "/control/registries",
      roles: [],
      binding: "bound",
      description: "Inspect source provenance and record exact registry reviews",
    },
    {
      id: "incidents",
      label: "Drift & Incidents",
      route: "/control/incidents",
      roles: [],
      binding: "bound",
      description: "Record, acknowledge and resolve operator incidents",
    },
    {
      id: "control-reconciliation",
      label: "Reconciliation Failures",
      route: "/control/reconciliation",
      roles: [],
      binding: "bound",
    },
    {
      id: "control-access",
      label: "One Access Console",
      route: "/control/access",
      roles: [],
      binding: "bound",
      description: "Current operator authority and immutable operator events",
    },
  ],
};

export function isDestinationVisible(dest: NavDestination, profile: string): boolean {
  if (dest.roles.length === 0) return true;
  return dest.roles.includes(profile as PlatformRole);
}

export function visibleGroupsForRole(groups: NavGroup[], profile: string): NavGroup[] {
  return groups
    .map((g) => ({
      ...g,
      destinations: g.destinations.filter((d) => isDestinationVisible(d, profile)),
    }))
    .filter((g) => g.destinations.length > 0);
}

export function allCustomerRoutes(): string[] {
  return CUSTOMER_NAV_GROUPS.flatMap((g) => g.destinations.map((d) => d.route));
}

export function findDestination(
  route: string
): { group: NavGroup; destination: NavDestination } | null {
  for (const group of [...CUSTOMER_NAV_GROUPS, CONTROL_NAV_GROUP]) {
    const destination = group.destinations.find((d) => d.route === route);
    if (destination) return { group, destination };
  }
  return null;
}
