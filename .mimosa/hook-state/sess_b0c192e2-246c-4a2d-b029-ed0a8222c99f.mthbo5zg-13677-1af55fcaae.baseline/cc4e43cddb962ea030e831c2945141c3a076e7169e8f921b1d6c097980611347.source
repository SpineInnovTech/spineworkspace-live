import type { DepartmentId } from "./department-schema";

export type InventoryStatus = "keep" | "review" | "mapped" | "missing";
export type InventorySource = "consolidation-map" | "v11-canonical-spec";
export type CapabilityApproval = "Auto" | "Human" | "Policy";
export type CapabilityState = "Active" | "Restricted" | "Preview";

export type InventoryApp = {
  name: string;
  location: string;
  purpose: string;
  status: InventoryStatus;
};

export type InventoryPackage = {
  name: string;
  location: string;
  purpose: string;
  status: InventoryStatus;
};

export type RouteGroupInventory = {
  group: string;
  layout: string;
  purpose: string;
  status: InventoryStatus;
};

export type LayoutShellInventory = {
  name: string;
  file: string;
  purpose: string;
  status: InventoryStatus;
};

export type ComponentHabitatInventory = {
  name: string;
  location: string;
  purpose: string;
  status: InventoryStatus;
};

export type ExcavationWorld = {
  name: string;
  root: string;
  directories: number;
  files: number;
  highlights: string[];
  status: InventoryStatus;
};

export type ExcavationDomain = {
  name: string;
  purpose: string;
  keySurfaces: string[];
  presentWorldRoots: string[];
  status: InventoryStatus;
};

export type ModuleId = "loader" | "normalize" | "think" | "act" | "govern" | "connectors";

export type InventoryModule = {
  id: ModuleId;
  label: string;
  packageName: string;
  location: string;
  purpose: string;
  source: InventorySource;
  status: InventoryStatus;
  projections: DepartmentId[];
};

export type InventoryConnector = {
  name: string;
  category: "CRM" | "Comms" | "Work" | "Data" | "Finance" | "Dev";
  tier: "OAuth" | "Import" | "Webhook";
  capabilityCount: number;
  description: string;
  source: InventorySource;
  sourcePath: string;
  status: InventoryStatus;
  projections: DepartmentId[];
};

export type InventoryCapability = {
  name: string;
  moduleId: ModuleId;
  target: "internal-service" | "workflow" | "agent" | "connector" | "mcp";
  scopes: string[];
  approval: CapabilityApproval;
  state: CapabilityState;
  source: InventorySource;
  sourcePath: string;
  projections: DepartmentId[];
};

export const ALL_PROJECTIONS: DepartmentId[] = [
  "executive",
  "customer-success",
  "sales",
  "support",
  "project-management",
  "marketing",
  "business-operations",
  "technology",
  "hr",
  "finance",
  "legal",
  "personal",
];

export const PLATFORM_APPS: InventoryApp[] = [
  {
    name: "workbench-app-surface",
    location: "app/(app)/workspace",
    purpose: "Authenticated workspace entry that hosts routed L1 work surfaces.",
    status: "keep",
  },
  {
    name: "auth-access-surface",
    location: "app/(auth)/login",
    purpose: "Authentication entry and access control flow.",
    status: "keep",
  },
  {
    name: "site-landing-surface",
    location: "app/(site)/page.tsx",
    purpose: "Public landing surface and top-of-funnel narrative entry.",
    status: "keep",
  },
  {
    name: "l1-domain-surface-library",
    location: "components/l1/",
    purpose: "Ported donor L1 domain surfaces used by routed View 1..N workbench lenses.",
    status: "keep",
  },
];

export const SHARED_PACKAGES: InventoryPackage[] = [
  {
    name: "@workbench/ui-primitives",
    location: "components/ui/",
    purpose: "Reusable UI primitives for tables, cards, and shell controls.",
    status: "keep",
  },
  {
    name: "@workbench/iw-workspace",
    location: "components/iw/",
    purpose: "IntegrateWise workspace shell, views, panels, and state runtime.",
    status: "keep",
  },
  {
    name: "@workbench/l1-domains",
    location: "components/l1/",
    purpose: "Role and department domain work surfaces and routed manifests.",
    status: "keep",
  },
  {
    name: "@workbench/runtime-lib",
    location: "lib/",
    purpose: "Runtime helpers, auth context, and shared utility glue.",
    status: "keep",
  },
];

export const ROUTE_GROUPS: RouteGroupInventory[] = [
  {
    group: "(app)",
    layout: "app/(app)/layout.tsx",
    purpose: "Core app shell and authenticated work surfaces.",
    status: "keep",
  },
  {
    group: "(auth)",
    layout: "app/(auth)/layout.tsx",
    purpose: "Authentication routes and access flows.",
    status: "keep",
  },
  {
    group: "(site)",
    layout: "app/(site)/layout.tsx",
    purpose: "Public site and narrative landing surfaces.",
    status: "keep",
  },
  {
    group: "root",
    layout: "app/layout.tsx",
    purpose: "Global providers and top-level app frame.",
    status: "keep",
  },
];

export const LAYOUT_SHELLS: LayoutShellInventory[] = [
  {
    name: "RootLayout",
    file: "app/layout.tsx",
    purpose: "Global app frame with providers and metadata shell.",
    status: "keep",
  },
  {
    name: "AppGroupLayout",
    file: "app/(app)/layout.tsx",
    purpose: "Authenticated route group shell for workspace surfaces.",
    status: "keep",
  },
  {
    name: "AuthGroupLayout",
    file: "app/(auth)/layout.tsx",
    purpose: "Authentication route group shell.",
    status: "keep",
  },
  {
    name: "SiteGroupLayout",
    file: "app/(site)/layout.tsx",
    purpose: "Public route group shell.",
    status: "keep",
  },
  {
    name: "WorkspaceShell",
    file: "components/iw/layouts/workspace-shell.tsx",
    purpose: "Projection-driven shell for IW surfaces and role-routed views.",
    status: "keep",
  },
  {
    name: "DomainRouteShell",
    file: "components/l1/domain-route-shell.tsx",
    purpose: "L1 route composition shell for department domain views.",
    status: "keep",
  },
];

export const COMPONENT_HABITATS: ComponentHabitatInventory[] = [
  {
    name: "activation",
    location: "components/activation/",
    purpose: "Onboarding and loader-first activation workflows.",
    status: "keep",
  },
  {
    name: "core",
    location: "components/core/",
    purpose: "Core auth, hydration, and site entry components.",
    status: "keep",
  },
  {
    name: "iw",
    location: "components/iw/",
    purpose: "Workbench shell, projection views, Twin panel, and runtime contracts.",
    status: "keep",
  },
  {
    name: "l1",
    location: "components/l1/",
    purpose: "Ported domain work surfaces aligned to role and department lenses.",
    status: "keep",
  },
  {
    name: "l2",
    location: "components/l2/",
    purpose: "Secondary Spine-oriented supporting views and modules.",
    status: "mapped",
  },
  {
    name: "ui",
    location: "components/ui/",
    purpose: "Design system primitives shared by all route groups.",
    status: "keep",
  },
];

export const EXCAVATION_WORLDS: ExcavationWorld[] = [
  {
    name: "app world",
    root: "app/",
    directories: 7,
    files: 8,
    highlights: [
      "(app) route group",
      "(auth) route group",
      "(site) route group",
      "workspace and login entry points",
    ],
    status: "keep",
  },
  {
    name: "components world",
    root: "components/",
    directories: 48,
    files: 224,
    highlights: ["iw workspace layer", "l1 domain library", "ui primitives"],
    status: "keep",
  },
  {
    name: "hooks world",
    root: "hooks/",
    directories: 0,
    files: 2,
    highlights: ["shared projection and utility hooks"],
    status: "mapped",
  },
  {
    name: "lib world",
    root: "lib/",
    directories: 1,
    files: 3,
    highlights: ["auth context", "stubs", "shared utilities"],
    status: "mapped",
  },
  {
    name: "public world",
    root: "public/",
    directories: 0,
    files: 10,
    highlights: ["logos", "icons", "static brand assets"],
    status: "mapped",
  },
];

export const TAGGED_WORLD_ROOTS = ["app/", "components/", "hooks/", "lib/", "public/"] as const;

const TAGGED_WORLD_ROOT_SET = new Set<string>(TAGGED_WORLD_ROOTS);

export const TAGGED_EXCAVATION_WORLDS = EXCAVATION_WORLDS.filter((world) =>
  TAGGED_WORLD_ROOT_SET.has(world.root)
);

export const EXCAVATION_DOMAIN_MATRIX: ExcavationDomain[] = [
  {
    name: "Auth, Identity, RBAC",
    purpose: "Role-scoped access control, auth entry points, and permission-gated interaction.",
    keySurfaces: ["app/(auth)/login", "components/core/auth", "lib/auth-context.tsx"],
    presentWorldRoots: ["app/", "components/", "lib/"],
    status: "keep",
  },
  {
    name: "Governance, Security, Audit",
    purpose: "Approval boundaries, release controls, and governed execution visibility.",
    keySurfaces: [
      "components/iw/views/platform.tsx",
      "components/iw/config/spine-table-map.ts",
      "components/iw/state/runtime-contracts.ts",
    ],
    presentWorldRoots: ["components/"],
    status: "mapped",
  },
  {
    name: "Loader, Normalize, Ingest",
    purpose: "First-mile intake, schema normalization, and source data landing paths.",
    keySurfaces: [
      "components/activation/loader",
      "components/l1/spine-projection.ts",
      "components/core/hydration/use-hydrate-projection.ts",
    ],
    presentWorldRoots: ["components/"],
    status: "keep",
  },
  {
    name: "Insights, Metrics, Goals",
    purpose: "Analytical scoring and signal synthesis for Twin decision surfaces.",
    keySurfaces: [
      "components/iw/panels/twin-panel.tsx",
      "components/iw/state/workspace-store.tsx",
      "components/iw/views/home.tsx",
    ],
    presentWorldRoots: ["components/"],
    status: "mapped",
  },
  {
    name: "Pipeline, Revenue, CS",
    purpose: "Commercial and post-sale flow for pipeline, customers, and execution health.",
    keySurfaces: [
      "components/l1/salesops",
      "components/l1/revops",
      "components/l1/account-success",
    ],
    presentWorldRoots: ["components/"],
    status: "keep",
  },
  {
    name: "Docs, Knowledge, Content",
    purpose: "Narrative memory plane connected to operational entities and source documents.",
    keySurfaces: [
      "components/iw/views/personal.tsx",
      "components/iw/views/workspace-primitives.tsx",
      "components/iw/dialogs/entity-workspace.tsx",
    ],
    presentWorldRoots: ["components/"],
    status: "keep",
  },
  {
    name: "Projects, Workflow, Support",
    purpose: "Work execution loops spanning plans, tasks, support, services, and orchestration.",
    keySurfaces: [
      "components/l1/bizops/workflows-view.tsx",
      "components/l1/service",
      "components/iw/views/my-work.tsx",
    ],
    presentWorldRoots: ["components/"],
    status: "keep",
  },
  {
    name: "Onboarding, Activation",
    purpose: "Progressive rollout from first setup to projection-ready operational state.",
    keySurfaces: [
      "components/activation/onboarding",
      "components/iw/onboarding/onboarding-flow.tsx",
      "app/(app)/workspace/page.tsx",
    ],
    presentWorldRoots: ["app/", "components/"],
    status: "keep",
  },
  {
    name: "Connectors, Integrations, API",
    purpose: "External system connectivity, webhook intake, and integration-facing endpoints.",
    keySurfaces: [
      "components/iw/onboarding/connectors-step.tsx",
      "components/iw/views/platform.tsx",
      "components/iw/config/surface-backend-contracts.ts",
    ],
    presentWorldRoots: ["components/"],
    status: "mapped",
  },
  {
    name: "Platform Data Plane",
    purpose: "Data flow, persistence boundaries, and controlled infrastructure glue.",
    keySurfaces: [
      "components/iw/state/runtime-contracts.ts",
      "components/iw/state/workspace-store.tsx",
      "components/iw/config/platform-inventory.ts",
    ],
    presentWorldRoots: ["components/"],
    status: "keep",
  },
];

export const CANONICAL_MODULES: InventoryModule[] = [
  {
    id: "loader",
    label: "Loader",
    packageName: "@integratewise/loader",
    location: "components/activation/loader/file-upload-handler.tsx",
    purpose: "Intake, triage, routing, and governed first-mile validation.",
    source: "v11-canonical-spec",
    status: "mapped",
    projections: ALL_PROJECTIONS,
  },
  {
    id: "normalize",
    label: "Normalize / Spine",
    packageName: "@integratewise/spine",
    location: "components/l1/spine-projection.ts",
    purpose: "Normalize once into canonical Spine records, then render anywhere.",
    source: "v11-canonical-spec",
    status: "mapped",
    projections: ALL_PROJECTIONS,
  },
  {
    id: "think",
    label: "Think / IQ Hub",
    packageName: "@integratewise/iq-hub",
    location: "components/iw/panels/twin-panel.tsx",
    purpose: "Governed working memory, context composition, and insight generation.",
    source: "v11-canonical-spec",
    status: "mapped",
    projections: ALL_PROJECTIONS,
  },
  {
    id: "act",
    label: "Act / Brain Agent",
    packageName: "@integratewise/brain-agent",
    location: "components/iw/dialogs/entity-workspace.tsx",
    purpose: "Governed execution through suggest, draft, confirm, and run flows.",
    source: "v11-canonical-spec",
    status: "mapped",
    projections: ALL_PROJECTIONS,
  },
  {
    id: "govern",
    label: "Govern",
    packageName: "@integratewise/governance",
    location: "components/iw/views/platform.tsx",
    purpose: "Permissions, approvals, policy gates, and immutable audit flow.",
    source: "v11-canonical-spec",
    status: "mapped",
    projections: ALL_PROJECTIONS,
  },
  {
    id: "connectors",
    label: "Connectors",
    packageName: "@integratewise/connectors",
    location: "components/iw/onboarding/connectors-step.tsx",
    purpose: "Connector-first zero-friction integrations with staged ingest paths.",
    source: "v11-canonical-spec",
    status: "mapped",
    projections: ALL_PROJECTIONS,
  },
];

export const INVENTORY_CONNECTORS: InventoryConnector[] = [
  {
    name: "HubSpot",
    category: "CRM",
    tier: "OAuth",
    capabilityCount: 10,
    description: "Contacts, lifecycle, and commercial state for go-to-market projections.",
    source: "consolidation-map",
    sourcePath: "components/iw/onboarding/connectors-step.tsx",
    status: "keep",
    projections: ["sales", "marketing", "executive", "customer-success"],
  },
  {
    name: "Slack",
    category: "Comms",
    tier: "OAuth",
    capabilityCount: 8,
    description: "Threaded operating context, alerts, and coordinated workflow notifications.",
    source: "consolidation-map",
    sourcePath: "components/iw/onboarding/connectors-step.tsx",
    status: "keep",
    projections: [
      "support",
      "technology",
      "project-management",
      "business-operations",
      "executive",
      "hr",
    ],
  },
  {
    name: "Notion",
    category: "Work",
    tier: "OAuth",
    capabilityCount: 6,
    description: "Narrative pages, knowledge sync, and live document-backed context.",
    source: "consolidation-map",
    sourcePath: "components/iw/onboarding/connectors-step.tsx",
    status: "keep",
    projections: ["project-management", "marketing", "legal", "personal", "executive", "hr"],
  },
  {
    name: "Gmail",
    category: "Comms",
    tier: "OAuth",
    capabilityCount: 7,
    description: "Email-linked entity context, follow-up drafting, and evidence capture.",
    source: "consolidation-map",
    sourcePath: "components/iw/onboarding/connectors-step.tsx",
    status: "keep",
    projections: ["sales", "customer-success", "support", "legal", "personal", "hr"],
  },
  {
    name: "Google Sheets",
    category: "Data",
    tier: "Import",
    capabilityCount: 4,
    description: "Fast-path spreadsheets for loader-first intake and early workspace value.",
    source: "consolidation-map",
    sourcePath: "components/iw/onboarding/connectors-step.tsx",
    status: "keep",
    projections: ["business-operations", "finance", "marketing", "project-management"],
  },
  {
    name: "Salesforce",
    category: "CRM",
    tier: "OAuth",
    capabilityCount: 12,
    description: "Accounts, contacts, opportunities, and renewals across shared truth.",
    source: "v11-canonical-spec",
    sourcePath: "components/iw/config/platform-inventory.ts",
    status: "mapped",
    projections: ["sales", "customer-success", "executive", "finance"],
  },
  {
    name: "GitHub",
    category: "Dev",
    tier: "OAuth",
    capabilityCount: 7,
    description: "Repository and delivery signals for technology and cross-functional execution.",
    source: "v11-canonical-spec",
    sourcePath: "components/iw/config/platform-inventory.ts",
    status: "mapped",
    projections: ["technology", "project-management", "personal"],
  },
  {
    name: "Jira",
    category: "Work",
    tier: "OAuth",
    capabilityCount: 7,
    description: "Issue, sprint, and milestone flow for delivery workbenches.",
    source: "v11-canonical-spec",
    sourcePath: "components/iw/config/platform-inventory.ts",
    status: "mapped",
    projections: ["project-management", "technology", "business-operations"],
  },
  {
    name: "Linear",
    category: "Work",
    tier: "OAuth",
    capabilityCount: 6,
    description: "Product and engineering issue flow with modern delivery context.",
    source: "v11-canonical-spec",
    sourcePath: "components/iw/config/platform-inventory.ts",
    status: "mapped",
    projections: ["project-management", "technology"],
  },
  {
    name: "Asana",
    category: "Work",
    tier: "OAuth",
    capabilityCount: 5,
    description: "Initiatives, task orchestration, and operational handoffs.",
    source: "v11-canonical-spec",
    sourcePath: "components/iw/config/platform-inventory.ts",
    status: "mapped",
    projections: ["project-management", "business-operations", "marketing"],
  },
  {
    name: "Stripe",
    category: "Finance",
    tier: "OAuth",
    capabilityCount: 9,
    description: "Invoices, subscriptions, and payment signals for revenue and finance views.",
    source: "v11-canonical-spec",
    sourcePath: "components/iw/config/platform-inventory.ts",
    status: "mapped",
    projections: ["finance", "sales", "executive"],
  },
  {
    name: "QuickBooks",
    category: "Finance",
    tier: "OAuth",
    capabilityCount: 5,
    description: "Ledger and accounting context for finance operations and review.",
    source: "v11-canonical-spec",
    sourcePath: "components/iw/config/platform-inventory.ts",
    status: "mapped",
    projections: ["finance", "business-operations", "executive"],
  },
  {
    name: "Custom Webhook",
    category: "Data",
    tier: "Webhook",
    capabilityCount: 3,
    description:
      "Advanced bring-your-own webhook intake for controlled high-volume or bespoke sources.",
    source: "v11-canonical-spec",
    sourcePath: "components/iw/config/platform-inventory.ts",
    status: "mapped",
    projections: ["technology", "business-operations", "support"],
  },
];

export const INVENTORY_CAPABILITIES: InventoryCapability[] = [
  {
    name: "loader.preview.extract",
    moduleId: "loader",
    target: "internal-service",
    scopes: ["INTAKE_USE", "ARTIFACT_READ"],
    approval: "Auto",
    state: "Active",
    source: "v11-canonical-spec",
    sourcePath: "components/activation/loader/file-upload-handler.tsx",
    projections: ALL_PROJECTIONS,
  },
  {
    name: "loader.route.normalize",
    moduleId: "loader",
    target: "workflow",
    scopes: ["INTAKE_USE"],
    approval: "Policy",
    state: "Active",
    source: "v11-canonical-spec",
    sourcePath: "components/l1/spine-projection.ts",
    projections: ALL_PROJECTIONS,
  },
  {
    name: "spine.record.upsert",
    moduleId: "normalize",
    target: "internal-service",
    scopes: ["SPINE_WRITE"],
    approval: "Policy",
    state: "Active",
    source: "consolidation-map",
    sourcePath: "components/iw/config/spine-table-map.ts",
    projections: ALL_PROJECTIONS,
  },
  {
    name: "customer.health.calculate",
    moduleId: "think",
    target: "agent",
    scopes: ["ENTITY_READ", "SIGNAL_READ"],
    approval: "Auto",
    state: "Active",
    source: "consolidation-map",
    sourcePath: "components/l1/account-success/health-gauge.tsx",
    projections: ["customer-success", "executive", "sales"],
  },
  {
    name: "insight.pattern.detect",
    moduleId: "think",
    target: "agent",
    scopes: ["ENTITY_READ", "METRIC_READ"],
    approval: "Auto",
    state: "Active",
    source: "consolidation-map",
    sourcePath: "components/iw/panels/twin-panel.tsx",
    projections: ["executive", "customer-success", "marketing", "finance", "technology"],
  },
  {
    name: "qbr.brief.generate",
    moduleId: "think",
    target: "agent",
    scopes: ["ENTITY_READ", "DOCUMENT_WRITE"],
    approval: "Human",
    state: "Active",
    source: "v11-canonical-spec",
    sourcePath: "components/l1/account-success/documents-view.tsx",
    projections: ["customer-success", "sales", "executive"],
  },
  {
    name: "action.workflow.execute",
    moduleId: "act",
    target: "workflow",
    scopes: ["CAPABILITY_EXECUTE"],
    approval: "Human",
    state: "Active",
    source: "consolidation-map",
    sourcePath: "components/l1/bizops/workflows-view.tsx",
    projections: [
      "sales",
      "customer-success",
      "support",
      "business-operations",
      "project-management",
    ],
  },
  {
    name: "outbox.dispatch",
    moduleId: "act",
    target: "workflow",
    scopes: ["CAPABILITY_EXECUTE", "INTEGRATION_USE"],
    approval: "Policy",
    state: "Active",
    source: "consolidation-map",
    sourcePath: "components/iw/state/workspace-store.tsx",
    projections: ["support", "technology", "business-operations", "finance"],
  },
  {
    name: "connector.sync.schedule",
    moduleId: "connectors",
    target: "connector",
    scopes: ["INTEGRATION_USE"],
    approval: "Policy",
    state: "Active",
    source: "consolidation-map",
    sourcePath: "components/iw/onboarding/connectors-step.tsx",
    projections: ["business-operations", "technology", "finance", "executive"],
  },
  {
    name: "webhook.ingest.verify",
    moduleId: "connectors",
    target: "connector",
    scopes: ["INTEGRATION_CONNECT"],
    approval: "Policy",
    state: "Preview",
    source: "consolidation-map",
    sourcePath: "components/iw/config/platform-inventory.ts",
    projections: ["technology", "business-operations", "support"],
  },
  {
    name: "memory.promote",
    moduleId: "think",
    target: "mcp",
    scopes: ["MEMORY_PROMOTE"],
    approval: "Human",
    state: "Restricted",
    source: "v11-canonical-spec",
    sourcePath: "components/iw/panels/twin-panel.tsx",
    projections: ["personal", "customer-success", "executive", "project-management"],
  },
  {
    name: "governance.audit.log",
    moduleId: "govern",
    target: "internal-service",
    scopes: ["AUDIT_READ"],
    approval: "Auto",
    state: "Active",
    source: "consolidation-map",
    sourcePath: "components/iw/views/platform.tsx",
    projections: ALL_PROJECTIONS,
  },
  {
    name: "approval.request.create",
    moduleId: "govern",
    target: "workflow",
    scopes: ["APPROVAL_CREATE"],
    approval: "Human",
    state: "Active",
    source: "consolidation-map",
    sourcePath: "components/iw/dialogs/entity-workspace.tsx",
    projections: ["legal", "finance", "executive", "customer-success", "sales"],
  },
];

export const PLATFORM_INVENTORY_SUMMARY = {
  apps: PLATFORM_APPS.length,
  packages: SHARED_PACKAGES.length,
  excavationWorlds: EXCAVATION_WORLDS.length,
  taggedWorlds: TAGGED_EXCAVATION_WORLDS.length,
  excavationDomains: EXCAVATION_DOMAIN_MATRIX.length,
  fullCoverageDomains: EXCAVATION_DOMAIN_MATRIX.filter(
    (domain) => domain.presentWorldRoots.length === TAGGED_EXCAVATION_WORLDS.length
  ).length,
  routeGroups: ROUTE_GROUPS.length,
  layoutShells: LAYOUT_SHELLS.length,
  componentHabitats: COMPONENT_HABITATS.length,
  modules: CANONICAL_MODULES.length,
  connectors: INVENTORY_CONNECTORS.length,
  capabilities: INVENTORY_CAPABILITIES.length,
  projections: ALL_PROJECTIONS.length,
};

export const MODULE_MAP = Object.fromEntries(
  CANONICAL_MODULES.map((module) => [module.id, module])
) as Record<ModuleId, InventoryModule>;

export function getProjectionInventory(departmentId: DepartmentId) {
  return {
    modules: CANONICAL_MODULES.filter((module) => module.projections.includes(departmentId)),
    connectors: INVENTORY_CONNECTORS.filter((connector) =>
      connector.projections.includes(departmentId)
    ),
    capabilities: INVENTORY_CAPABILITIES.filter((capability) =>
      capability.projections.includes(departmentId)
    ),
  };
}
