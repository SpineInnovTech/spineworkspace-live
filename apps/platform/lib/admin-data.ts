/**
 * Admin control-plane surface registry.
 *
 * This is a UI projection — canonical truth still lives in the Spine and is
 * accessed through the governed API. Each `ConsoleView` describes a control-plane
 * surface that can be rendered by `PlatformConsole`.
 */

export type AdminSurfaceId =
  | "overview"
  | "connectors"
  | "marketplace"
  | "mcp-servers"
  | "agents"
  | "pipelines"
  | "automations"
  | "observability"
  | "governance"
  | "settings"
  | "organizations"
  | "users";

export const adminSurfaceIds: AdminSurfaceId[] = [
  "overview",
  "connectors",
  "marketplace",
  "mcp-servers",
  "agents",
  "pipelines",
  "automations",
  "observability",
  "governance",
  "settings",
  "organizations",
  "users",
];

export type ConsoleStatus = "Healthy" | "Active" | "Degraded" | "Pending" | "Paused" | "Revoked";

export type MarketplaceRecordKind = "connector" | "mcp" | "plugin" | "pack";

export interface ConsoleRecord {
  id: string;
  name: string;
  type: string;
  owner: string;
  status: ConsoleStatus;
  updated: string;
  detail: string;
  meta: string[];
  kind?: MarketplaceRecordKind;
}

export interface ConsoleMetric {
  label: string;
  value: string;
  change: string;
}

export interface ConsoleView {
  slug: AdminSurfaceId;
  section: string;
  eyebrow: string;
  title: string;
  description: string;
  action: string;
  icon: keyof typeof iconNames;
  metrics: ConsoleMetric[];
  records: ConsoleRecord[];
  /** Approximate API routes this surface reads from / writes to. */
  apis?: string[];
  /** Backend service bindings the API routes forward to. */
  services?: string[];
  /** Runtime agents that participate in this surface. */
  agents?: string[];
  /** Primary Adaptive Spine entity projected by this surface. */
  spineEntity?: string;
}

export const iconNames = {
  Activity: "Activity",
  BookOpen: "BookOpen",
  BrainCircuit: "BrainCircuit",
  Cable: "Cable",
  CloudUpload: "CloudUpload",
  Database: "Database",
  Gauge: "Gauge",
  GitBranch: "GitBranch",
  Globe2: "Globe2",
  LayoutDashboard: "LayoutDashboard",
  LockKeyhole: "LockKeyhole",
  Plug: "Plug",
  Rocket: "Rocket",
  Server: "Server",
  ShieldCheck: "ShieldCheck",
  Sparkles: "Sparkles",
  Store: "Store",
  UsersRound: "UsersRound",
  Workflow: "Workflow",
} as const;

const updatedAt = ["2 min ago", "18 min ago", "1 hour ago", "Yesterday"];

function withUpdated(items: Omit<ConsoleRecord, "updated">[]): ConsoleRecord[] {
  return items.map((item, index) => ({
    ...item,
    updated: updatedAt[index % updatedAt.length],
  }));
}

function computeMetrics(records: ConsoleRecord[]): ConsoleMetric[] {
  const active = records.filter((r) => ["Healthy", "Active"].includes(r.status)).length;
  const issues = records.filter((r) => ["Degraded", "Pending"].includes(r.status)).length;
  const revoked = records.filter((r) => r.status === "Revoked").length;

  return [
    { label: "Total", value: String(records.length), change: "+4.2%" },
    { label: "Active", value: String(active), change: "+2.1%" },
    { label: "Issues", value: String(issues + revoked), change: "-8.4%" },
  ];
}

const workspaceRecords = withUpdated([
  {
    id: "acme-prod",
    name: "Acme Production",
    type: "Workspace",
    owner: "Jordan Lee",
    status: "Healthy",
    detail: "Primary production workspace serving the customer API.",
    meta: ["us-east-1", "24 services", "99.98% uptime"],
  },
  {
    id: "acme-staging",
    name: "Acme Staging",
    type: "Environment",
    owner: "Mina Patel",
    status: "Active",
    detail: "Pre-release environment for integration testing.",
    meta: ["us-east-1", "18 services", "Last deploy 42m ago"],
  },
  {
    id: "northstar",
    name: "Northstar Labs",
    type: "Workspace",
    owner: "Alex Morgan",
    status: "Degraded",
    detail: "A connector is reporting elevated latency.",
    meta: ["eu-west-1", "11 services", "2 alerts"],
  },
  {
    id: "sandbox",
    name: "Sandbox",
    type: "Environment",
    owner: "Taylor Kim",
    status: "Paused",
    detail: "Non-production workspace paused by policy.",
    meta: ["us-west-2", "4 services", "Policy: idle"],
  },
]);

const connectorRecords = withUpdated([
  {
    id: "salesforce",
    name: "Salesforce",
    type: "CRM",
    owner: "Platform team",
    status: "Active",
    detail: "Bidirectional CRM sync with opportunity and account projection.",
    meta: ["OAuth", "managed", "Last sync 2m ago"],
  },
  {
    id: "slack",
    name: "Slack",
    type: "Messaging",
    owner: "Operations",
    status: "Active",
    detail: "Host-delegated messaging connector for notifications and triage.",
    meta: ["2 workspaces", "Webhook", "Last delivery 8m ago"],
  },
  {
    id: "sentry",
    name: "Sentry",
    type: "Observability",
    owner: "Reliability",
    status: "Degraded",
    detail: "Event ingestion is delayed for one project.",
    meta: ["14 projects", "1 delayed stream", "EU region"],
  },
  {
    id: "github",
    name: "GitHub",
    type: "Dev Tools",
    owner: "Platform team",
    status: "Healthy",
    detail: "Repository and deployment access for platform projects.",
    meta: ["OAuth", "12 repositories", "Last sync 4m ago"],
  },
]);

const mcpServerRecords = withUpdated([
  {
    id: "iw-spine-mcp",
    name: "IW-Spine-Network MCP",
    type: "Protocol",
    owner: "AI platform",
    status: "Active",
    detail: "Remote 19-tool protocol endpoint exposing Spine entities.",
    meta: ["19 tools", "JSON + text fallback", "Promoted"],
  },
  {
    id: "mcp-pool",
    name: "IW MCP Pool Connector",
    type: "Pool",
    owner: "AI platform",
    status: "Healthy",
    detail: "Published pool of 25+ MCP servers across environments.",
    meta: ["25 tools", "One manifest", "Customer Zero"],
  },
  {
    id: "github-copilot-mcp",
    name: "GitHub Copilot MCP",
    type: "Provider",
    owner: "AI platform",
    status: "Healthy",
    detail: "Developer-focused MCP with repo context.",
    meta: ["12 tools", "Host aware", "Connected"],
  },
]);

const marketplaceRecords = withUpdated([
  {
    id: "mk-0",
    name: "Salesforce Revenue Pack",
    type: "Pack",
    owner: "SpineWorkspace",
    status: "Active",
    detail: "Opportunity, renewal and pipeline projections with governed writeback.",
    meta: ["4,120 installs", "Plugin + MCP", "Revenue"],
    kind: "pack",
  },
  {
    id: "mk-1",
    name: "IW-Spine-Network MCP",
    type: "MCP server",
    owner: "SpineWorkspace",
    status: "Active",
    detail: "Remote 19-tool protocol endpoint with Open Workbench handoff.",
    meta: ["12,840 installs", "19 tools", "Featured"],
    kind: "mcp",
  },
  {
    id: "mk-2",
    name: "IW-Spine-Network Plugin",
    type: "Plugin",
    owner: "SpineWorkspace",
    status: "Healthy",
    detail: "Focused control surface inside ChatGPT, Claude and compatible hosts.",
    meta: ["9,310 installs", "Host UI", "Featured"],
    kind: "plugin",
  },
  {
    id: "mk-3",
    name: "Incident Response MCP",
    type: "MCP server",
    owner: "SpineWorkspace",
    status: "Active",
    detail: "Correlate signals, propose escalations, and page on-call under approval.",
    meta: ["3,380 installs", "7 tools", "Operations"],
    kind: "mcp",
  },
  {
    id: "mk-4",
    name: "Stripe Connector",
    type: "Connector",
    owner: "SpineWorkspace",
    status: "Healthy",
    detail: "Payment and payout projections with human-approval writeback.",
    meta: ["Managed OAuth", "Spine native", "Finance"],
    kind: "connector",
  },
]);

const agentRecords = withUpdated([
  {
    id: "agent-twin",
    name: "Silent Twin",
    type: "Workbench agent",
    owner: "AI platform",
    status: "Active",
    detail: "Non-authoritative cognitive participant that surfaces contextually.",
    meta: ["Reasoning", "Governed", "Silent by default"],
  },
  {
    id: "agent Hermes-router",
    name: "Hermes Router",
    type: "Integration agent",
    owner: "Platform team",
    status: "Healthy",
    detail: "Routes sync events between connectors and the Spine.",
    meta: ["Sync", "Retries", "2 ms avg"],
  },
]);

const pipelineRecords = withUpdated([
  {
    id: "pipeline-normalize",
    name: "Normalize → Store",
    type: "ETL",
    owner: "Data platform",
    status: "Active",
    detail: "Load, normalize, and store stage of the frozen pipeline.",
    meta: ["1.2M rows/day", "3 workers", "97% success"],
  },
  {
    id: "pipeline-approve",
    name: "Approve → Act",
    type: "Governance",
    owner: "Governance",
    status: "Pending",
    detail: "Human-approval gate before execution of Twin action.",
    meta: ["14 queued", "Avg 4m wait", "HITL"],
  },
]);

const automationRecords = withUpdated([
  {
    id: "auto-renewal",
    name: "Renewal summary draft",
    type: "Workflow",
    owner: "Revenue ops",
    status: "Active",
    detail: "Drafts renewal summary when quote is signed and date is within 14 days.",
    meta: ["Human approve", "Twin assemble", "Email"],
  },
  {
    id: "auto-incident",
    name: "Incident escalation",
    type: "Workflow",
    owner: "SRE",
    status: "Paused",
    detail: "Proposes on-call page when correlated gateway errors exceed threshold.",
    meta: ["Pause mode", "High-risk", "Slack"],
  },
]);

const observabilityRecords = withUpdated([
  {
    id: "obs-gw",
    name: "Gateway worker",
    type: "Service",
    owner: "SRE",
    status: "Healthy",
    detail: "Entry point for all platform API traffic.",
    meta: ["99.99% avail", "1.2 ms p99", "Auto-scaling"],
  },
  {
    id: "obs-sync",
    name: "Sync worker",
    type: "Service",
    owner: "SRE",
    status: "Degraded",
    detail: "One connector stream is exceeding upstream timeout.",
    meta: ["3 retries", "eu-west-1", "5 alerts"],
  },
]);

const governanceRecords = withUpdated([
  {
    id: "gov-1041",
    name: "Draft renewal summary email",
    type: "Proposal",
    owner: "Twin",
    status: "Pending",
    detail: "Prepared from signed quote, billing history and account notes.",
    meta: ["Human approval", "Medium risk", "Gmail"],
  },
  {
    id: "gov-1039",
    name: "Page on-call for incident cluster",
    type: "Proposal",
    owner: "Twin",
    status: "Revoked",
    detail: "Denied at pre-proposal: capability scope excludes incident response.",
    meta: ["DENY", "High risk", "Slack"],
  },
]);

const settingsRecords = withUpdated([
  {
    id: "cfg-tenant",
    name: "Tenant schema",
    type: "Configuration",
    owner: "Admin",
    status: "Active",
    detail: "Customer Zero tenant schema and depth matrix.",
    meta: ["v1.1", "3 roles", "Depth matrix"],
  },
  {
    id: "cfg-policy",
    name: "MCP routing policy",
    type: "Policy",
    owner: "Governance",
    status: "Healthy",
    detail: "Routes MCP tool calls through resolver, health, and versioning checks.",
    meta: ["55 registered", "v2.3", "Strict"],
  },
]);

const orgRecords = withUpdated([
  {
    id: "org-acme",
    name: "Acme Corp",
    type: "Organization",
    owner: "Admin",
    status: "Active",
    detail: "Production customer organization on Pro plan.",
    meta: ["Pro plan", "8 members", "$249/mo"],
  },
]);

const userRecords = withUpdated([
  {
    id: "usr-operator",
    name: "Operator",
    type: "User",
    owner: "Admin",
    status: "Active",
    detail: "Default operator role with work, operate, governance, and admin read.",
    meta: ["Operator", "4 permissions", "Active session"],
  },
  {
    id: "usr-admin",
    name: "Administrator",
    type: "User",
    owner: "Admin",
    status: "Healthy",
    detail: "Full platform and organization access.",
    meta: ["Owner", "All resources", "Protected"],
  },
]);

interface SurfaceMapping {
  apis?: string[];
  services?: string[];
  agents?: string[];
  spineEntity?: string;
}

function makeView(
  slug: AdminSurfaceId,
  section: string,
  title: string,
  description: string,
  eyebrow: string,
  icon: keyof typeof iconNames,
  records: ConsoleRecord[],
  action: string,
  mapping: SurfaceMapping = {}
): ConsoleView {
  return {
    slug,
    section,
    title,
    description,
    eyebrow,
    icon,
    records,
    metrics: computeMetrics(records),
    action,
    ...mapping,
  };
}

export const adminSurfaces: Record<AdminSurfaceId, ConsoleView> = {
  overview: makeView(
    "overview",
    "Platform",
    "Platform overview",
    "A live view of alerts, integrations, model usage, failed jobs, and approvals.",
    "Control plane",
    "LayoutDashboard",
    workspaceRecords,
    "New workspace",
    {
      apis: ["/api/v1/workspace/bootstrap", "/api/v1/workspace/discovery"],
      services: ["workflow", "gateway"],
      agents: ["TwinAgent"],
      spineEntity: "TimelineEvent",
    }
  ),
  connectors: makeView(
    "connectors",
    "Platform",
    "Connectors",
    "Manage external systems connected to your workspace.",
    "Platform",
    "Cable",
    connectorRecords,
    "Add connector",
    {
      apis: ["/api/v1/connections", "/api/v1/marketplace/connectors"],
      services: ["connector", "integration-management-mcp", "provider-management-mcp"],
      agents: ["DiscoveryAgent"],
      spineEntity: "Connection",
    }
  ),
  marketplace: makeView(
    "marketplace",
    "Platform",
    "Marketplace",
    "Browse connectors, MCP servers, plugins and capability packs.",
    "Capability fabric",
    "Store",
    marketplaceRecords,
    "Publish listing",
    {
      apis: ["/api/v1/workspace/marketplace-items"],
      services: ["workflow", "marketplace-installation"],
      agents: ["DiscoveryAgent"],
      spineEntity: "Connector",
    }
  ),
  "mcp-servers": makeView(
    "mcp-servers",
    "Platform",
    "MCP servers",
    "Register and monitor Model Context Protocol servers.",
    "AI platform",
    "Server",
    mcpServerRecords,
    "Register server",
    {
      apis: ["/api/v1/connectors/mcp-pool", "/api/v1/capabilities"],
      services: ["mcp-pool", "integration-management-mcp"],
      agents: ["DiscoveryAgent"],
      spineEntity: "Capability",
    }
  ),
  agents: makeView(
    "agents",
    "Platform",
    "Agents",
    "Workbench agents and governed automation participants.",
    "AI platform",
    "BrainCircuit",
    agentRecords,
    "Create agent",
    {
      apis: ["/api/v1/agents"],
      services: ["agent-registry", "iw-agent-runtime"],
      agents: [
        "TwinAgent",
        "CollaborationLogAgent",
        "DiscoveryAgent",
        "SchemaAgent",
        "TriageAgent",
        "AdaptiveAutotunerAgent",
      ],
      spineEntity: "Capability",
    }
  ),
  pipelines: makeView(
    "pipelines",
    "Platform",
    "Pipelines",
    "Trace data and deployment pipelines from source to production.",
    "Platform",
    "GitBranch",
    pipelineRecords,
    "New pipeline",
    {
      apis: ["/api/v1/pipelines"],
      services: ["pipeline", "loader", "store"],
      agents: ["AdaptiveAutotunerAgent"],
      spineEntity: "SyncJob",
    }
  ),
  automations: makeView(
    "automations",
    "Platform",
    "Automations",
    "Schedule and operate repeatable platform workflows.",
    "Platform",
    "Workflow",
    automationRecords,
    "Create automation",
    {
      apis: ["/api/v1/workflows"],
      services: ["workflow", "task-management"],
      agents: ["CollaborationLogAgent"],
      spineEntity: "SyncJob",
    }
  ),
  observability: makeView(
    "observability",
    "Observability",
    "Observability",
    "Monitor service health, incidents, and operational signals.",
    "Reliability",
    "Activity",
    observabilityRecords,
    "Create alert",
    {
      apis: ["/api/v1/telemetry"],
      services: ["telemetry", "signals"],
      agents: ["AdaptiveAutotunerAgent"],
      spineEntity: "TimelineEvent",
    }
  ),
  governance: makeView(
    "governance",
    "Governance",
    "Governance",
    "Review proposals, approvals, audit records, and policy gates.",
    "Trust center",
    "ShieldCheck",
    governanceRecords,
    "New proposal",
    {
      apis: ["/api/v1/workspace/governance"],
      services: ["workflow", "hermes"],
      agents: ["TriageAgent", "TwinAgent"],
      spineEntity: "TimelineEvent",
    }
  ),
  settings: makeView(
    "settings",
    "Administration",
    "Settings",
    "Configure tenant schema, policies, and platform behavior.",
    "Administration",
    "LockKeyhole",
    settingsRecords,
    "New setting",
    {
      apis: ["/api/v1/auth/session", "/api/v1/keys"],
      services: ["tenants", "admin"],
      agents: ["TwinAgent"],
    }
  ),
  organizations: makeView(
    "organizations",
    "Administration",
    "Organizations",
    "Manage organizations, plans, members, and workspace switching.",
    "Administration",
    "UsersRound",
    orgRecords,
    "Create organization",
    {
      apis: ["/api/v1/tenants"],
      services: ["tenants", "billing"],
      agents: ["TwinAgent"],
    }
  ),
  users: makeView(
    "users",
    "Administration",
    "Users",
    "Manage members, roles, invitations, and access reviews.",
    "Administration",
    "UsersRound",
    userRecords,
    "Invite user",
    {
      apis: ["/api/v1/auth/users"],
      services: ["tenants", "admin"],
      agents: ["TwinAgent"],
    }
  ),
};

export function isAdminSurfaceId(value: string): value is AdminSurfaceId {
  return adminSurfaceIds.includes(value as AdminSurfaceId);
}

/* ----------------------------------------------------------------------------
 * Platform Control Board — multi-tenant SaaS super-admin projection
 *
 * This is the product-wide admin surface (not a single tenant). It models the
 * entire SpineWorkspace fleet: every tenant workspace, the agent/worker fleet,
 * the platform Brain, and the Capability Manager. Mock projection data that
 * mirrors the shape of the live control-plane APIs.
 * ------------------------------------------------------------------------- */

export type Health = "healthy" | "degraded" | "down";
export type Trend = "up" | "down" | "flat";

/* ---- Platform-wide KPIs -------------------------------------------------- */

export interface PlatformMetric {
  id: string;
  label: string;
  value: string;
  sub: string;
  trend: Trend;
  delta: string;
}

export const platformMetrics: PlatformMetric[] = [
  {
    id: "tenants",
    label: "Active tenants",
    value: "148",
    sub: "of 156 provisioned",
    trend: "up",
    delta: "+6 this week",
  },
  {
    id: "mrr",
    label: "Platform MRR",
    value: "$294.8k",
    sub: "across all plans",
    trend: "up",
    delta: "+4.2%",
  },
  {
    id: "agents",
    label: "Agents deployed",
    value: "612",
    sub: "48 workers running",
    trend: "up",
    delta: "+18",
  },
  {
    id: "spine",
    label: "Spine throughput",
    value: "27.4k/min",
    sub: "events across fleet",
    trend: "up",
    delta: "+9.1%",
  },
  {
    id: "approvals",
    label: "Pending approvals",
    value: "37",
    sub: "awaiting human gate",
    trend: "down",
    delta: "-12",
  },
  {
    id: "uptime",
    label: "Control-plane uptime",
    value: "99.98%",
    sub: "trailing 30 days",
    trend: "flat",
    delta: "0.00%",
  },
];

/* ---- Fleet health regions ------------------------------------------------ */

export interface RegionHealth {
  region: string;
  tenants: number;
  status: Health;
  latencyMs: number;
  load: number; // 0..100
}

export const regionHealth: RegionHealth[] = [
  { region: "us-east-1", tenants: 71, status: "healthy", latencyMs: 42, load: 63 },
  { region: "us-west-2", tenants: 34, status: "healthy", latencyMs: 51, load: 48 },
  { region: "eu-west-1", tenants: 29, status: "degraded", latencyMs: 118, load: 81 },
  { region: "ap-south-1", tenants: 14, status: "healthy", latencyMs: 74, load: 39 },
];

/* ---- Tenants ------------------------------------------------------------- */

export type Plan = "Free" | "Team" | "Business" | "Enterprise";
export type TenantStatus = "active" | "trialing" | "past_due" | "suspended";
export type ActivationState = "ready" | "in_progress" | "blocked" | "not_started";

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  plan: Plan;
  status: TenantStatus;
  activation: ActivationState;
  spineHealth: Health;
  region: string;
  seats: number;
  agents: number;
  mrr: number;
  usagePct: number; // share of plan quota used
  createdAt: string;
  lastActive: string;
}

export const tenants: Tenant[] = [
  {
    id: "iw-customer-zero",
    name: "Customer Zero",
    slug: "customer-zero",
    plan: "Enterprise",
    status: "active",
    activation: "ready",
    spineHealth: "healthy",
    region: "us-east-1",
    seats: 42,
    agents: 24,
    mrr: 4800,
    usagePct: 68,
    createdAt: "2025-11-02",
    lastActive: "2m ago",
  },
  {
    id: "acme",
    name: "Acme Corp",
    slug: "acme",
    plan: "Business",
    status: "active",
    activation: "ready",
    spineHealth: "healthy",
    region: "us-east-1",
    seats: 28,
    agents: 14,
    mrr: 1900,
    usagePct: 54,
    createdAt: "2026-01-14",
    lastActive: "8m ago",
  },
  {
    id: "northwind",
    name: "Northwind Traders",
    slug: "northwind",
    plan: "Business",
    status: "active",
    activation: "in_progress",
    spineHealth: "degraded",
    region: "eu-west-1",
    seats: 19,
    agents: 9,
    mrr: 1600,
    usagePct: 88,
    createdAt: "2026-02-03",
    lastActive: "21m ago",
  },
  {
    id: "globex",
    name: "Globex",
    slug: "globex",
    plan: "Team",
    status: "trialing",
    activation: "in_progress",
    spineHealth: "healthy",
    region: "us-west-2",
    seats: 8,
    agents: 3,
    mrr: 0,
    usagePct: 22,
    createdAt: "2026-07-19",
    lastActive: "1h ago",
  },
  {
    id: "initech",
    name: "Initech",
    slug: "initech",
    plan: "Team",
    status: "past_due",
    activation: "ready",
    spineHealth: "healthy",
    region: "us-east-1",
    seats: 12,
    agents: 6,
    mrr: 780,
    usagePct: 41,
    createdAt: "2026-03-28",
    lastActive: "3h ago",
  },
  {
    id: "umbrella",
    name: "Umbrella Inc",
    slug: "umbrella",
    plan: "Enterprise",
    status: "active",
    activation: "ready",
    spineHealth: "healthy",
    region: "ap-south-1",
    seats: 66,
    agents: 38,
    mrr: 6200,
    usagePct: 73,
    createdAt: "2025-12-11",
    lastActive: "5m ago",
  },
  {
    id: "hooli",
    name: "Hooli",
    slug: "hooli",
    plan: "Business",
    status: "active",
    activation: "blocked",
    spineHealth: "down",
    region: "eu-west-1",
    seats: 24,
    agents: 0,
    mrr: 2100,
    usagePct: 12,
    createdAt: "2026-04-06",
    lastActive: "2d ago",
  },
  {
    id: "soylent",
    name: "Soylent Co",
    slug: "soylent",
    plan: "Team",
    status: "trialing",
    activation: "not_started",
    spineHealth: "healthy",
    region: "us-west-2",
    seats: 5,
    agents: 0,
    mrr: 0,
    usagePct: 4,
    createdAt: "2026-07-28",
    lastActive: "6h ago",
  },
  {
    id: "stark",
    name: "Stark Industries",
    slug: "stark",
    plan: "Enterprise",
    status: "active",
    activation: "ready",
    spineHealth: "healthy",
    region: "us-west-2",
    seats: 88,
    agents: 52,
    mrr: 7400,
    usagePct: 79,
    createdAt: "2025-10-22",
    lastActive: "1m ago",
  },
  {
    id: "wayne",
    name: "Wayne Enterprises",
    slug: "wayne",
    plan: "Enterprise",
    status: "suspended",
    activation: "ready",
    spineHealth: "down",
    region: "us-east-1",
    seats: 54,
    agents: 0,
    mrr: 0,
    usagePct: 0,
    createdAt: "2026-01-30",
    lastActive: "9d ago",
  },
];

/* ---- Agent & worker fleet ------------------------------------------------ */

export type AgentKind = "Triage" | "Twin" | "Co-worker";
export type AgentStatus = "running" | "paused" | "deploying" | "error" | "stopped";

export interface Agent {
  id: string;
  name: string;
  kind: AgentKind;
  tenant: string;
  status: AgentStatus;
  autonomy: "propose" | "execute" | "observe";
  tasksToday: number;
  successRate: number; // 0..100
  queueDepth: number;
  worker: string;
  version: string;
}

export const agents: Agent[] = [
  {
    id: "agt-1",
    name: "Renewal Twin",
    kind: "Twin",
    tenant: "Customer Zero",
    status: "running",
    autonomy: "propose",
    tasksToday: 412,
    successRate: 96,
    queueDepth: 3,
    worker: "wk-us-east-01",
    version: "v2.4.1",
  },
  {
    id: "agt-2",
    name: "Intake Triage",
    kind: "Triage",
    tenant: "Customer Zero",
    status: "running",
    autonomy: "observe",
    tasksToday: 1284,
    successRate: 99,
    queueDepth: 11,
    worker: "wk-us-east-01",
    version: "v2.4.1",
  },
  {
    id: "agt-3",
    name: "Support Co-worker",
    kind: "Co-worker",
    tenant: "Acme Corp",
    status: "running",
    autonomy: "execute",
    tasksToday: 208,
    successRate: 92,
    queueDepth: 1,
    worker: "wk-us-east-02",
    version: "v2.3.9",
  },
  {
    id: "agt-4",
    name: "Deal Twin",
    kind: "Twin",
    tenant: "Stark Industries",
    status: "running",
    autonomy: "propose",
    tasksToday: 356,
    successRate: 94,
    queueDepth: 5,
    worker: "wk-us-west-01",
    version: "v2.4.1",
  },
  {
    id: "agt-5",
    name: "Billing Triage",
    kind: "Triage",
    tenant: "Umbrella Inc",
    status: "paused",
    autonomy: "observe",
    tasksToday: 0,
    successRate: 98,
    queueDepth: 0,
    worker: "wk-ap-south-01",
    version: "v2.4.0",
  },
  {
    id: "agt-6",
    name: "Onboarding Co-worker",
    kind: "Co-worker",
    tenant: "Globex",
    status: "deploying",
    autonomy: "propose",
    tasksToday: 0,
    successRate: 0,
    queueDepth: 0,
    worker: "wk-us-west-02",
    version: "v2.4.1",
  },
  {
    id: "agt-7",
    name: "Incident Twin",
    kind: "Twin",
    tenant: "Northwind Traders",
    status: "error",
    autonomy: "propose",
    tasksToday: 47,
    successRate: 61,
    queueDepth: 24,
    worker: "wk-eu-west-01",
    version: "v2.3.9",
  },
  {
    id: "agt-8",
    name: "Contract Triage",
    kind: "Triage",
    tenant: "Initech",
    status: "running",
    autonomy: "observe",
    tasksToday: 512,
    successRate: 97,
    queueDepth: 7,
    worker: "wk-us-east-02",
    version: "v2.4.1",
  },
];

export interface Worker {
  id: string;
  region: string;
  status: Health;
  agents: number;
  cpu: number; // 0..100
  mem: number; // 0..100
  version: string;
}

export const workers: Worker[] = [
  {
    id: "wk-us-east-01",
    region: "us-east-1",
    status: "healthy",
    agents: 18,
    cpu: 62,
    mem: 58,
    version: "v2.4.1",
  },
  {
    id: "wk-us-east-02",
    region: "us-east-1",
    status: "healthy",
    agents: 14,
    cpu: 47,
    mem: 51,
    version: "v2.4.1",
  },
  {
    id: "wk-us-west-01",
    region: "us-west-2",
    status: "healthy",
    agents: 9,
    cpu: 39,
    mem: 44,
    version: "v2.4.1",
  },
  {
    id: "wk-us-west-02",
    region: "us-west-2",
    status: "healthy",
    agents: 4,
    cpu: 28,
    mem: 33,
    version: "v2.4.1",
  },
  {
    id: "wk-eu-west-01",
    region: "eu-west-1",
    status: "degraded",
    agents: 3,
    cpu: 91,
    mem: 87,
    version: "v2.3.9",
  },
  {
    id: "wk-ap-south-01",
    region: "ap-south-1",
    status: "healthy",
    agents: 2,
    cpu: 22,
    mem: 30,
    version: "v2.4.0",
  },
];

/* ---- Brain --------------------------------------------------------------- */

export interface BrainMetric {
  id: string;
  label: string;
  value: string;
  sub: string;
}

export const brainMetrics: BrainMetric[] = [
  { id: "vectors", label: "Indexed vectors", value: "18.4M", sub: "across 156 tenants" },
  { id: "collections", label: "Memory collections", value: "1,204", sub: "namespaced per tenant" },
  { id: "recall", label: "Avg recall latency", value: "88ms", sub: "p95 · 214ms" },
  { id: "hitrate", label: "Context hit rate", value: "91.6%", sub: "retrieval relevance" },
];

export interface BrainModel {
  id: string;
  name: string;
  role: string;
  routedPct: number;
  status: Health;
}

export const brainModels: BrainModel[] = [
  { id: "m1", name: "gpt-4o", role: "Reasoning · proposals", routedPct: 46, status: "healthy" },
  {
    id: "m2",
    name: "claude-sonnet",
    role: "Long-context orient",
    routedPct: 28,
    status: "healthy",
  },
  {
    id: "m3",
    name: "text-embedding-3-large",
    role: "Embeddings",
    routedPct: 18,
    status: "healthy",
  },
  {
    id: "m4",
    name: "llama-3.1-70b",
    role: "Triage · classification",
    routedPct: 8,
    status: "degraded",
  },
];

export interface IndexingJob {
  id: string;
  tenant: string;
  source: string;
  progress: number; // 0..100
  status: "indexing" | "queued" | "complete" | "failed";
}

export const indexingJobs: IndexingJob[] = [
  {
    id: "job-1",
    tenant: "Stark Industries",
    source: "Google Drive · Legal",
    progress: 74,
    status: "indexing",
  },
  {
    id: "job-2",
    tenant: "Umbrella Inc",
    source: "Confluence · Ops",
    progress: 100,
    status: "complete",
  },
  {
    id: "job-3",
    tenant: "Acme Corp",
    source: "Salesforce · Accounts",
    progress: 31,
    status: "indexing",
  },
  { id: "job-4", tenant: "Globex", source: "Notion · Handbook", progress: 0, status: "queued" },
  {
    id: "job-5",
    tenant: "Northwind Traders",
    source: "Zendesk · Tickets",
    progress: 12,
    status: "failed",
  },
];

/* ---- Capability Manager -------------------------------------------------- */

export type CapabilityRisk = "low" | "medium" | "high";
export type ApprovalMode = "none" | "policy" | "human";

export interface Capability {
  id: string;
  key: string;
  category: string;
  risk: CapabilityRisk;
  approval: ApprovalMode;
  enabledTenants: number;
  totalTenants: number;
  callsToday: number;
  status: "enabled" | "restricted" | "disabled";
}

export const capabilities: Capability[] = [
  {
    id: "cap-1",
    key: "summarize.account",
    category: "Read",
    risk: "low",
    approval: "none",
    enabledTenants: 148,
    totalTenants: 148,
    callsToday: 8421,
    status: "enabled",
  },
  {
    id: "cap-2",
    key: "draft.renewal.email",
    category: "Compose",
    risk: "medium",
    approval: "human",
    enabledTenants: 96,
    totalTenants: 148,
    callsToday: 1203,
    status: "enabled",
  },
  {
    id: "cap-3",
    key: "update.opportunity.stage",
    category: "Write",
    risk: "medium",
    approval: "policy",
    enabledTenants: 71,
    totalTenants: 148,
    callsToday: 640,
    status: "enabled",
  },
  {
    id: "cap-4",
    key: "create.jira.issues",
    category: "Write",
    risk: "low",
    approval: "policy",
    enabledTenants: 54,
    totalTenants: 148,
    callsToday: 388,
    status: "enabled",
  },
  {
    id: "cap-5",
    key: "notify.oncall",
    category: "Act",
    risk: "high",
    approval: "human",
    enabledTenants: 22,
    totalTenants: 148,
    callsToday: 41,
    status: "restricted",
  },
  {
    id: "cap-6",
    key: "issue.refund",
    category: "Act",
    risk: "high",
    approval: "human",
    enabledTenants: 6,
    totalTenants: 148,
    callsToday: 9,
    status: "restricted",
  },
  {
    id: "cap-7",
    key: "delete.records",
    category: "Destructive",
    risk: "high",
    approval: "human",
    enabledTenants: 0,
    totalTenants: 148,
    callsToday: 0,
    status: "disabled",
  },
];

/* ---- helpers ------------------------------------------------------------- */

export const adminNav = [
  { id: "overview", label: "Overview", route: "/admin" },
  { id: "tenants", label: "Tenants", route: "/admin/tenants" },
  { id: "agents", label: "Agents & Workers", route: "/admin/agents" },
  { id: "brain", label: "Brain", route: "/admin/brain" },
  { id: "capabilities", label: "Capabilities", route: "/admin/capabilities" },
] as const;

export function healthColor(h: Health): string {
  if (h === "healthy") return "var(--success)";
  if (h === "degraded") return "var(--primary)";
  return "var(--destructive)";
}
