// Canonical Discovery + doctrine model for the IntegrateWise browser Workbench.
// All shapes mirror the Gateway semantic contracts (Discovery manifest,
// projections, Active Context, governance gates). This module is a bounded UI
// projection — never canonical truth. In production these are hydrated from
// GET /api/v1/workspace/discovery and /api/v1/projections/*.

/* ----------------------------------------------------------------------------
 * Discovery manifest — the frontend's first read
 * ------------------------------------------------------------------------- */

export type NavMode = "read" | "operate" | "admin";

export interface NavItem {
  id: string;
  label: string;
  route: string;
  mode: NavMode;
  /** kernel term this surface projects */
  kernel?: KernelTerm;
  badge?: number;
}

export type KernelTerm =
  | "WORK"
  | "CONTEXT"
  | "SPINE"
  | "CONTINUITY"
  | "WORKBENCH"
  | "TWIN"
  | "CAPABILITY"
  | "GOVERNANCE"
  | "HERMES"
  | "SYNC"
  | "BRIDGE"
  | "OUTCOME";

export interface DiscoveryManifest {
  tenant: { id: string; workspaceId: string; name: string };
  identity: { userId: string; name: string; role: string; permissions: string[] };
  navigation: NavItem[];
  activation: {
    state: "not_started" | "in_progress" | "ready" | "blocked";
    blockers: string[];
  };
  profile: "cz-mcp-workbench" | "external-mcp-workbench";
  spineNetworkId: string;
}

export const discovery: DiscoveryManifest = {
  tenant: { id: "iw-customer-zero", workspaceId: "ws_core", name: "Customer Zero" },
  identity: {
    userId: "usr_operator",
    name: "Operator",
    role: "Operator",
    permissions: ["work.read", "work.operate", "governance.decide", "admin.read"],
  },
  profile: "cz-mcp-workbench",
  spineNetworkId: "spn_0xA1B",
  activation: { state: "ready", blockers: [] },
  navigation: [
    { id: "home", label: "Home", route: "/", mode: "read", kernel: "WORK" },
    {
      id: "my-work",
      label: "My Work",
      route: "/my-work",
      mode: "operate",
      kernel: "WORK",
      badge: 6,
    },
    {
      id: "communications",
      label: "Communications",
      route: "/communications",
      mode: "read",
      kernel: "CONTINUITY",
      badge: 3,
    },
    {
      id: "workbench",
      label: "Workbench",
      route: "/workbench",
      mode: "operate",
      kernel: "WORKBENCH",
    },
    { id: "network", label: "Network", route: "/network", mode: "operate", kernel: "BRIDGE" },
    {
      id: "marketplace",
      label: "Marketplace",
      route: "/marketplace",
      mode: "read",
      kernel: "CAPABILITY",
    },
    {
      id: "governance",
      label: "Governance",
      route: "/governance",
      mode: "operate",
      kernel: "GOVERNANCE",
      badge: 5,
    },
    { id: "admin", label: "Administration", route: "/admin", mode: "admin", kernel: "SPINE" },
  ],
};

/* ----------------------------------------------------------------------------
 * OODA — the human control grammar (the "Four Buttons")
 * ------------------------------------------------------------------------- */

export interface OodaAction {
  phase: "Observe" | "Orient" | "Decide" | "Act";
  label: string;
  meaning: string;
  approval: "none" | "policy" | "human";
}

export const fourButtons: OodaAction[] = [
  { phase: "Observe", label: "Store in Spine", meaning: "Capture truth", approval: "none" },
  { phase: "Orient", label: "Ask your Twin", meaning: "Understand the work", approval: "none" },
  { phase: "Decide", label: "Assign your Twin", meaning: "Delegate intent", approval: "policy" },
  {
    phase: "Act",
    label: "Approve Twin's Action",
    meaning: "Authorize execution",
    approval: "human",
  },
];

/* ----------------------------------------------------------------------------
 * Active Context — assembled from material clicks, keeps Twin silent
 * ------------------------------------------------------------------------- */

export type Freshness = "live" | "fresh" | "stale";

export interface ContextEvidence {
  id: string;
  label: string;
  source: string;
  freshness: Freshness;
}

export interface ActiveContext {
  entityLabel: string;
  entityType: string;
  projectionId: string;
  contractVersion: string;
  freshness: Freshness;
  oodaPhase: OodaAction["phase"];
  relationships: { label: string; type: string }[];
  timeline: { at: string; event: string }[];
  evidence: ContextEvidence[];
  capabilities: { key: string; approval: "none" | "policy" | "human" }[];
  /** Twin stays silent unless a material signal qualifies */
  twinSignal?: string;
}

export const activeContext: ActiveContext = {
  entityLabel: "Acme Corp — Renewal Q3",
  entityType: "Opportunity",
  projectionId: "proj.opportunity.detail",
  contractVersion: "v1.4",
  freshness: "live",
  oodaPhase: "Orient",
  relationships: [
    { label: "Acme Corp", type: "Account" },
    { label: "Master Services Agreement", type: "Document" },
    { label: "J. Rivera", type: "Contact" },
    { label: "INV-20418", type: "Invoice" },
  ],
  timeline: [
    { at: "2m", event: "Quote signed in DocuSign" },
    { at: "1h", event: "Stage moved to Negotiation" },
    { at: "4h", event: "Twin assembled renewal context" },
    { at: "1d", event: "Support ticket #4471 resolved" },
  ],
  evidence: [
    { id: "ev1", label: "Signed quote", source: "DocuSign", freshness: "live" },
    { id: "ev2", label: "Billing history", source: "Stripe", freshness: "fresh" },
    { id: "ev3", label: "Account notes", source: "Workbench", freshness: "fresh" },
    { id: "ev4", label: "Last QBR deck", source: "Google Drive", freshness: "stale" },
  ],
  capabilities: [
    { key: "draft.renewal.email", approval: "human" },
    { key: "update.opportunity.stage", approval: "policy" },
    { key: "summarize.account", approval: "none" },
  ],
  twinSignal:
    "Renewal date is 14 days out and the quote is signed — ready to prepare a summary when asked.",
};

/* ----------------------------------------------------------------------------
 * Governance — two gates
 * ------------------------------------------------------------------------- */

export type ProposalState = "ALLOW_TO_PROPOSE" | "AWAIT_HUMAN_APPROVAL" | "HUMAN_APPROVED" | "DENY";

export interface PreProposalGate {
  authority: "pass" | "fail";
  scope: "pass" | "fail";
  policy: "pass" | "fail";
}

export interface PostProposalGate {
  risk: "low" | "medium" | "high";
  evidence: "complete" | "partial";
  confidence: number; // 0..1
}

export interface Proposal {
  id: string;
  title: string;
  detail: string;
  capability: string;
  target: string;
  requestedBy: "Twin";
  requestedAt: string;
  pre: PreProposalGate;
  post: PostProposalGate;
  state: ProposalState;
}

export const proposals: Proposal[] = [
  {
    id: "gov-1041",
    title: "Draft renewal summary email — Acme Corp",
    detail:
      "Prepared from signed quote, billing history and account notes. Twin drafted; no send occurs until approved.",
    capability: "draft.renewal.email",
    target: "Gmail · Workspaces",
    requestedBy: "Twin",
    requestedAt: "4m ago",
    pre: { authority: "pass", scope: "pass", policy: "pass" },
    post: { risk: "medium", evidence: "complete", confidence: 0.86 },
    state: "AWAIT_HUMAN_APPROVAL",
  },
  {
    id: "gov-1040",
    title: "Move 8 opportunities to Negotiation",
    detail:
      "Stage change based on signed-quote signals from DocuSign. Reversible via projection re-write.",
    capability: "update.opportunity.stage",
    target: "Salesforce · Prod",
    requestedBy: "Twin",
    requestedAt: "11m ago",
    pre: { authority: "pass", scope: "pass", policy: "pass" },
    post: { risk: "low", evidence: "complete", confidence: 0.94 },
    state: "AWAIT_HUMAN_APPROVAL",
  },
  {
    id: "gov-1039",
    title: "Page #on-call for incident cluster",
    detail:
      "14 correlated gateway errors in 20 minutes. High-risk action requires explicit human authority.",
    capability: "notify.oncall",
    target: "Slack · #on-call",
    requestedBy: "Twin",
    requestedAt: "18m ago",
    pre: { authority: "pass", scope: "pass", policy: "pass" },
    post: { risk: "high", evidence: "partial", confidence: 0.71 },
    state: "AWAIT_HUMAN_APPROVAL",
  },
  {
    id: "gov-1038",
    title: "Batch-create 12 Jira issues from triaged intake",
    detail: "Labels and priorities pre-mapped from this morning’s classified signals.",
    capability: "create.jira.issues",
    target: "Jira · SPINE",
    requestedBy: "Twin",
    requestedAt: "32m ago",
    pre: { authority: "pass", scope: "pass", policy: "pass" },
    post: { risk: "low", evidence: "complete", confidence: 0.91 },
    state: "AWAIT_HUMAN_APPROVAL",
  },
  {
    id: "gov-1037",
    title: "Reconcile Stripe payouts to ledger",
    detail: "Denied at pre-proposal: capability scope excludes finance write for current role.",
    capability: "reconcile.payouts",
    target: "Stripe · Ledger",
    requestedBy: "Twin",
    requestedAt: "1h ago",
    pre: { authority: "pass", scope: "fail", policy: "pass" },
    post: { risk: "high", evidence: "partial", confidence: 0.44 },
    state: "DENY",
  },
];

/* ----------------------------------------------------------------------------
 * Network — connectors with origin + precedence
 * ------------------------------------------------------------------------- */

export type ConnectorOrigin = "iw_direct" | "host_delegated" | "host_composed";
export type ConnectorState = "connected" | "available" | "degraded" | "unavailable";

export type ConnectorCategory =
  | "CRM"
  | "Messaging"
  | "Dev Tools"
  | "Storage"
  | "Finance"
  | "Productivity"
  | "Data"
  | "Support"
  | "MCP";

/**
 * Connector type taxonomy per the IW connector architecture:
 * - managed: OAuth handled by SpineWorkspace, credentials stored securely
 * - mcp: AI-native structured tools via MCP protocol
 * - oauth: Generic OAuth provider (user supplies tenant credentials)
 * - api_key: API key / token auth (no OAuth)
 * - custom: Customer-built, private to their workspace
 */
export type ConnectorType = "managed" | "mcp" | "oauth" | "api_key" | "custom";

export const connectorTypeLabel: Record<ConnectorType, string> = {
  managed: "Managed",
  mcp: "MCP",
  oauth: "OAuth",
  api_key: "API Key",
  custom: "Custom",
};

export interface Connector {
  id: string;
  name: string;
  category: ConnectorCategory;
  /** Connector type defines authentication and ownership model */
  type: ConnectorType;
  state: ConnectorState;
  origin: ConnectorOrigin | null;
  /** True when this connector also exposes an MCP server */
  mcp: boolean;
}

const connectorSeed: Array<
  [string, ConnectorCategory, ConnectorType, ConnectorState, ConnectorOrigin | null, boolean]
> = [
  ["Salesforce", "CRM", "managed", "connected", "iw_direct", true],
  ["HubSpot", "CRM", "managed", "connected", "iw_direct", true],
  ["Pipedrive", "CRM", "managed", "available", null, false],
  ["Zoho CRM", "CRM", "oauth", "available", null, false],
  ["Slack", "Messaging", "managed", "connected", "host_delegated", true],
  ["Microsoft Teams", "Messaging", "managed", "degraded", "iw_direct", false],
  ["Discord", "Messaging", "oauth", "available", null, true],
  ["Telegram", "Messaging", "api_key", "available", null, false],
  ["GitHub", "Dev Tools", "managed", "connected", "iw_direct", true],
  ["GitLab", "Dev Tools", "oauth", "available", null, true],
  ["Jira", "Dev Tools", "managed", "connected", "iw_direct", true],
  ["Linear", "Dev Tools", "managed", "connected", "host_composed", true],
  ["Sentry", "Dev Tools", "managed", "degraded", "iw_direct", true],
  ["CircleCI", "Dev Tools", "oauth", "available", null, false],
  ["Google Drive", "Storage", "managed", "connected", "host_delegated", false],
  ["Dropbox", "Storage", "oauth", "available", null, false],
  ["Box", "Storage", "oauth", "available", null, false],
  ["OneDrive", "Storage", "oauth", "unavailable", null, false],
  ["Stripe", "Finance", "managed", "connected", "iw_direct", true],
  ["QuickBooks", "Finance", "oauth", "available", null, false],
  ["Xero", "Finance", "oauth", "available", null, false],
  ["Brex", "Finance", "api_key", "available", null, false],
  ["Notion", "Productivity", "managed", "connected", "iw_direct", true],
  ["Coda", "Productivity", "oauth", "available", null, false],
  ["Airtable", "Productivity", "managed", "connected", "iw_direct", true],
  ["Asana", "Productivity", "oauth", "available", null, false],
  ["Monday.com", "Productivity", "oauth", "available", null, false],
  ["Trello", "Productivity", "oauth", "available", null, false],
  ["Snowflake", "Data", "api_key", "available", null, true],
  ["BigQuery", "Data", "oauth", "available", null, true],
  ["Postgres", "Data", "api_key", "connected", "iw_direct", true],
  ["MySQL", "Data", "api_key", "available", null, false],
  ["Zendesk", "Support", "managed", "connected", "iw_direct", true],
  ["Intercom", "Support", "managed", "available", null, true],
  ["Freshdesk", "Support", "managed", "available", null, false],
  ["Help Scout", "Support", "managed", "available", null, false],
  // MCP pool entries — all type 'mcp'
  ["IW MCP Bridge", "MCP", "mcp", "connected", "iw_direct", true],
  ["Cloudflare MCP", "MCP", "mcp", "connected", "iw_direct", true],
  ["GitHub Copilot MCP", "MCP", "mcp", "connected", "iw_direct", true],
  ["Memory MCP", "MCP", "mcp", "connected", "iw_direct", true],
  ["Sequential Thinking MCP", "MCP", "mcp", "connected", "iw_direct", true],
  ["Playwright MCP", "MCP", "mcp", "connected", "iw_direct", true],
  ["Brave Search MCP", "MCP", "mcp", "available", null, true],
  ["Firecrawl MCP", "MCP", "mcp", "available", null, true],
  ["Linear MCP", "MCP", "mcp", "available", null, true],
  ["Notion MCP", "MCP", "mcp", "available", null, true],
  ["Sentry MCP", "MCP", "mcp", "available", null, true],
  ["PostHog MCP", "MCP", "mcp", "available", null, true],
  ["HubSpot MCP", "MCP", "mcp", "available", null, true],
  ["Grafana MCP", "MCP", "mcp", "available", null, true],
];

export const connectors: Connector[] = connectorSeed.map(
  ([name, category, type, state, origin, mcp]) => ({
    id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    name,
    category,
    type,
    state,
    origin,
    mcp,
  })
);

export const connectorTotal = 64;

/* ----------------------------------------------------------------------------
 * Extended connector catalog — Vercel Connect (Beta) catalog, 112 connectors.
 * Source: vercel.com/dashboard → Connect tab (founder-7650, 2026-08-01)
 *
 * Tags map:
 *   managed        → Vercel manages OAuth token refresh for these 6 providers
 *   spineNative    → connector has MCP tag in Vercel Connect
 *   authType       → primary auth method shown in Vercel Connect UI
 *   category       → Vercel Connect's own category taxonomy
 * --------------------------------------------------------------------------- */

export type ExtendedCategory =
  | "All"
  | "AI"
  | "Analytics"
  | "Commerce"
  | "Communication"
  | "Content"
  | "Data"
  | "Developer"
  | "Productivity"
  | "Other";

export type ExtendedAuthType = "oauth2" | "api_key" | "mcp";

export interface ExtendedConnector {
  id: string;
  name: string;
  description: string;
  category: ExtendedCategory;
  color: string;
  authType: ExtendedAuthType;
  /** Additional auth types shown alongside primary (e.g. OAuth + MCP + API Key) */
  authTags?: ExtendedAuthType[];
  /** Vercel manages OAuth token refresh — no manual key rotation needed */
  managed?: boolean;
  /** Connector exposes an MCP server (spineNative = has MCP tag in Vercel Connect) */
  spineNative?: boolean;
  /** Pinned to the "Featured" row in Vercel Connect */
  featured?: boolean;
}

export const extendedCatalog: ExtendedConnector[] = [
  // ── Featured (Managed = Vercel handles OAuth refresh) ──────────────────────
  {
    id: "slack",
    name: "Slack",
    description: "Send messages and alerts to your workspace.",
    category: "Communication",
    color: "#4A154B",
    authType: "oauth2",
    managed: true,
    featured: true,
  },
  {
    id: "github",
    name: "GitHub",
    description: "Automate repos, issues, and pull requests.",
    category: "Developer",
    color: "#24292F",
    authType: "oauth2",
    managed: true,
    featured: true,
  },
  {
    id: "notion",
    name: "Notion",
    description: "Read and update pages and databases.",
    category: "Productivity",
    color: "#191919",
    authType: "oauth2",
    authTags: ["mcp", "api_key"],
    featured: true,
  },
  {
    id: "linear",
    name: "Linear",
    description: "Sync issues, projects, and cycles.",
    category: "Developer",
    color: "#5E6AD2",
    authType: "oauth2",
    managed: true,
    featured: true,
    spineNative: false,
  },
  {
    id: "snowflake",
    name: "Snowflake",
    description: "Query and load your data warehouse.",
    category: "Data",
    color: "#29B5E8",
    authType: "oauth2",
    managed: true,
    featured: true,
  },
  {
    id: "salesforce",
    name: "Salesforce",
    description: "Work with CRM records, leads, and opportunities.",
    category: "Other",
    color: "#00A1E0",
    authType: "oauth2",
    managed: true,
    featured: true,
  },
  // ── Communication ──────────────────────────────────────────────────────────
  {
    id: "discord",
    name: "Discord",
    description: "Post messages and manage your server.",
    category: "Communication",
    color: "#5865F2",
    authType: "oauth2",
  },
  {
    id: "zoom",
    name: "Zoom",
    description: "Zoom meetings, webinars, and recordings.",
    category: "Communication",
    color: "#2D8CFF",
    authType: "oauth2",
  },
  // ── Developer ──────────────────────────────────────────────────────────────
  {
    id: "workos",
    name: "WorkOS",
    description: "Add SSO, directory sync, and audit logs.",
    category: "Developer",
    color: "#6363F1",
    authType: "oauth2",
  },
  {
    id: "okta",
    name: "Okta",
    description: "Okta identity and SSO.",
    category: "Developer",
    color: "#007DC1",
    authType: "oauth2",
  },
  {
    id: "vercel",
    name: "Vercel",
    description: "Manage projects, deployments, and env vars.",
    category: "Developer",
    color: "#000000",
    authType: "mcp",
    spineNative: true,
  },
  {
    id: "jira",
    name: "Jira",
    description: "Track issues, sprints, and workflows.",
    category: "Developer",
    color: "#0052CC",
    authType: "oauth2",
    authTags: ["mcp"],
    spineNative: true,
  },
  {
    id: "datadog",
    name: "Datadog",
    description: "Cloud monitoring and observability.",
    category: "Developer",
    color: "#632CA6",
    authType: "api_key",
  },
  {
    id: "databricks",
    name: "Databricks",
    description: "Data intelligence and lakehouse platform.",
    category: "Data",
    color: "#FF3621",
    authType: "oauth2",
  },
  {
    id: "pagerduty",
    name: "PagerDuty",
    description: "Manage incidents, services and on-call schedules.",
    category: "Developer",
    color: "#06AC38",
    authType: "mcp",
    spineNative: true,
  },
  {
    id: "sentry",
    name: "Sentry",
    description: "Search, query, and debug errors intelligently.",
    category: "Developer",
    color: "#362D59",
    authType: "mcp",
    spineNative: true,
  },
  {
    id: "postman",
    name: "Postman",
    description: "Give API context to your coding agents.",
    category: "Developer",
    color: "#FF6C37",
    authType: "mcp",
    spineNative: true,
  },
  {
    id: "circleci",
    name: "CircleCI",
    description: "CircleCI pipelines, workflows, and jobs.",
    category: "Developer",
    color: "#343434",
    authType: "api_key",
  },
  {
    id: "gitlab",
    name: "GitLab",
    description: "GitLab projects, issues, and merge requests.",
    category: "Developer",
    color: "#FC6D26",
    authType: "oauth2",
    authTags: ["api_key"],
  },
  {
    id: "gitee",
    name: "Gitee",
    description: "Gitee repositories, issues, and pull requests.",
    category: "Developer",
    color: "#C71D23",
    authType: "oauth2",
  },
  {
    id: "ngrok",
    name: "ngrok",
    description: "ngrok tunnels, endpoints, and edge configuration.",
    category: "Developer",
    color: "#1F1E37",
    authType: "api_key",
  },
  {
    id: "railway",
    name: "Railway",
    description: "Railway projects, services, and deployments.",
    category: "Developer",
    color: "#0B0D0E",
    authType: "api_key",
  },
  {
    id: "render",
    name: "Render",
    description: "Render services, deploys, and environments.",
    category: "Developer",
    color: "#46E3B7",
    authType: "api_key",
  },
  {
    id: "npm",
    name: "npm",
    description: "JavaScript package registry.",
    category: "Developer",
    color: "#CB3837",
    authType: "api_key",
  },
  {
    id: "n8n",
    name: "n8n",
    description: "n8n workflow automation.",
    category: "Developer",
    color: "#EA4B71",
    authType: "api_key",
  },
  {
    id: "netlify",
    name: "Netlify",
    description: "Create, deploy, manage, and secure websites.",
    category: "Developer",
    color: "#00C7B7",
    authType: "mcp",
    spineNative: true,
  },
  {
    id: "cloudflare",
    name: "Cloudflare",
    description: "Build applications with compute, storage, and AI.",
    category: "Developer",
    color: "#F48120",
    authType: "mcp",
    spineNative: true,
  },
  {
    id: "planetscale",
    name: "PlanetScale",
    description: "Authenticated access to your Postgres and MySQL DB's.",
    category: "Developer",
    color: "#000000",
    authType: "mcp",
    spineNative: true,
  },
  {
    id: "convex",
    name: "Convex",
    description: "Convex projects, deployments, and team management.",
    category: "Developer",
    color: "#EE342F",
    authType: "oauth2",
  },
  {
    id: "manufact",
    name: "Manufact",
    description: "Deploy and monitor MCP servers.",
    category: "Developer",
    color: "#7C3AED",
    authType: "mcp",
    spineNative: true,
  },
  // ── Productivity ───────────────────────────────────────────────────────────
  {
    id: "figma",
    name: "Figma",
    description: "Pull designs, files, and comments.",
    category: "Productivity",
    color: "#F24E1E",
    authType: "oauth2",
  },
  {
    id: "asana",
    name: "Asana",
    description: "Connect to Asana to coordinate tasks, projects, and goals.",
    category: "Productivity",
    color: "#FC636B",
    authType: "mcp",
    spineNative: true,
  },
  {
    id: "clickup",
    name: "ClickUp",
    description: "ClickUp tasks, lists, and workspaces.",
    category: "Productivity",
    color: "#7B68EE",
    authType: "oauth2",
    authTags: ["api_key"],
  },
  {
    id: "coda",
    name: "Coda",
    description: "Create, search, update docs and tables.",
    category: "Productivity",
    color: "#F46A54",
    authType: "mcp",
    spineNative: true,
  },
  {
    id: "airtable",
    name: "Airtable",
    description: "Airtable bases, tables, and records.",
    category: "Productivity",
    color: "#FFBF00",
    authType: "mcp",
    spineNative: true,
  },
  {
    id: "miro",
    name: "Miro",
    description: "Access and create new content on Miro boards.",
    category: "Productivity",
    color: "#FFD02F",
    authType: "mcp",
    spineNative: true,
  },
  {
    id: "box",
    name: "Box",
    description: "Search, edit and get insights on your Box content.",
    category: "Productivity",
    color: "#0061D5",
    authType: "mcp",
    spineNative: true,
  },
  {
    id: "dropbox",
    name: "Dropbox",
    description: "Dropbox files, folders, and sharing.",
    category: "Productivity",
    color: "#0061FF",
    authType: "oauth2",
  },
  {
    id: "egnyte",
    name: "Egnyte",
    description: "Securely access and analyze Egnyte content.",
    category: "Productivity",
    color: "#00A84F",
    authType: "mcp",
    spineNative: true,
  },
  {
    id: "ticktick",
    name: "TickTick",
    description: "Search, create and manage your tasks/habit in TickTick.",
    category: "Productivity",
    color: "#4772FA",
    authType: "mcp",
    spineNative: true,
  },
  {
    id: "todoist",
    name: "Todoist",
    description: "Search, complete, and manage your tasks in Todoist.",
    category: "Productivity",
    color: "#DB4035",
    authType: "mcp",
    spineNative: true,
  },
  {
    id: "harvest",
    name: "Harvest",
    description: "Harvest time tracking, projects, invoices, and reports.",
    category: "Productivity",
    color: "#FA5C21",
    authType: "oauth2",
  },
  {
    id: "typeform",
    name: "Typeform",
    description: "Typeform forms and response retrieval.",
    category: "Productivity",
    color: "#262627",
    authType: "oauth2",
    authTags: ["api_key"],
  },
  {
    id: "canva",
    name: "Canva",
    description: "Canva designs, assets, and brand templates.",
    category: "Productivity",
    color: "#00C4CC",
    authType: "oauth2",
  },
  {
    id: "mem0",
    name: "Mem0",
    description: "Persistent memory for AI agents and assistants.",
    category: "Productivity",
    color: "#000000",
    authType: "mcp",
    spineNative: true,
  },
  {
    id: "google",
    name: "Google",
    description: "Gmail, Drive, Calendar, Sheets, YouTube, and more.",
    category: "Productivity",
    color: "#4285F4",
    authType: "oauth2",
  },
  // ── AI ─────────────────────────────────────────────────────────────────────
  {
    id: "anthropic",
    name: "Anthropic",
    description: "Anthropic Claude models and the Messages API.",
    category: "AI",
    color: "#D4A574",
    authType: "api_key",
  },
  {
    id: "openai",
    name: "OpenAI",
    description: "OpenAI models, chat completions, and embeddings.",
    category: "AI",
    color: "#10A37F",
    authType: "api_key",
  },
  {
    id: "cohere",
    name: "Cohere",
    description: "Cohere command, embed, and rerank models.",
    category: "AI",
    color: "#D18EE2",
    authType: "api_key",
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    description: "DeepSeek chat and reasoning models.",
    category: "AI",
    color: "#4D6BFE",
    authType: "api_key",
  },
  {
    id: "gemini",
    name: "Google Gemini",
    description: "Google Gemini models and generation API.",
    category: "AI",
    color: "#669DF6",
    authType: "api_key",
  },
  {
    id: "openrouter",
    name: "OpenRouter",
    description: "Route requests across models with OpenRouter.",
    category: "AI",
    color: "#6C47FF",
    authType: "api_key",
  },
  {
    id: "perplexity",
    name: "Perplexity",
    description: "Perplexity Sonar search-grounded models.",
    category: "AI",
    color: "#1FB8CD",
    authType: "api_key",
  },
  {
    id: "replicate",
    name: "Replicate",
    description: "Run and manage models on Replicate.",
    category: "AI",
    color: "#000000",
    authType: "api_key",
  },
  {
    id: "huggingface",
    name: "Hugging Face",
    description: "Access the Hugging Face Hub and thousands of Gradio Apps.",
    category: "AI",
    color: "#FFD21E",
    authType: "mcp",
    spineNative: true,
  },
  {
    id: "elevenlabs",
    name: "ElevenLabs",
    description: "ElevenLabs text-to-speech and voice cloning.",
    category: "AI",
    color: "#000000",
    authType: "api_key",
  },
  {
    id: "deepgram",
    name: "Deepgram",
    description: "Deepgram speech-to-text and audio intelligence.",
    category: "AI",
    color: "#201CFF",
    authType: "api_key",
  },
  {
    id: "fathom",
    name: "Fathom",
    description: "AI meeting notes and transcripts.",
    category: "AI",
    color: "#1A1A2E",
    authType: "mcp",
    spineNative: true,
  },
  {
    id: "kernel",
    name: "Kernel",
    description: "Kernel cloud browsers for AI agents.",
    category: "AI",
    color: "#7C3AED",
    authType: "mcp",
    spineNative: true,
    authTags: ["api_key"],
  },
  // ── Analytics ──────────────────────────────────────────────────────────────
  {
    id: "mixpanel",
    name: "Mixpanel",
    description: "Analyze, query, and manage your Mixpanel data.",
    category: "Analytics",
    color: "#7856FF",
    authType: "mcp",
    spineNative: true,
  },
  {
    id: "posthog",
    name: "PostHog",
    description: "Query, analyze, and manage your PostHog insights.",
    category: "Analytics",
    color: "#F54E00",
    authType: "mcp",
    spineNative: true,
  },
  {
    id: "segment",
    name: "Segment",
    description: "Segment event tracking and customer data.",
    category: "Analytics",
    color: "#52BD95",
    authType: "api_key",
  },
  {
    id: "similarweb",
    name: "Similarweb",
    description: "Real time web, mobile app, and market data.",
    category: "Analytics",
    color: "#0070F3",
    authType: "mcp",
    spineNative: true,
  },
  {
    id: "dovetail",
    name: "Dovetail",
    description: "Dovetail customer intelligence platform.",
    category: "Analytics",
    color: "#FF3366",
    authType: "api_key",
  },
  {
    id: "g2",
    name: "G2",
    description: "Bring real buyer signals into AI workflows.",
    category: "Analytics",
    color: "#FF492C",
    authType: "mcp",
    spineNative: true,
  },
  // ── Commerce ───────────────────────────────────────────────────────────────
  {
    id: "shopify",
    name: "Shopify",
    description: "Manage products, orders, and customers.",
    category: "Commerce",
    color: "#96BF48",
    authType: "oauth2",
  },
  {
    id: "stripe",
    name: "Stripe",
    description: "Payment processing and financial infrastructure tools.",
    category: "Commerce",
    color: "#635BFF",
    authType: "mcp",
    spineNative: true,
  },
  {
    id: "xero",
    name: "Xero",
    description: "Access your Xero financials from any conversation.",
    category: "Commerce",
    color: "#13B5EA",
    authType: "mcp",
    spineNative: true,
  },
  {
    id: "brex",
    name: "Brex",
    description: "Intelligent finance automation.",
    category: "Commerce",
    color: "#000000",
    authType: "mcp",
    spineNative: true,
  },
  {
    id: "razorpay",
    name: "Razorpay",
    description: "Razorpay payments, settlements, and dashboard data.",
    category: "Commerce",
    color: "#2F80ED",
    authType: "mcp",
    spineNative: true,
  },
  {
    id: "embat",
    name: "Embat",
    description: "Ask Embat about cash, debt, payments, and accounting.",
    category: "Commerce",
    color: "#1A1A2E",
    authType: "mcp",
    spineNative: true,
  },
  {
    id: "wix",
    name: "Wix",
    description: "Manage and build sites and apps on Wix.",
    category: "Commerce",
    color: "#FAAD08",
    authType: "mcp",
    spineNative: true,
    authTags: ["oauth2", "api_key"],
  },
  {
    id: "ticket-tailor",
    name: "Ticket Tailor",
    description: "Event platform for managing tickets, orders & more.",
    category: "Commerce",
    color: "#F9A825",
    authType: "mcp",
    spineNative: true,
  },
  {
    id: "zomato",
    name: "Zomato",
    description: "Fast & easy online food ordering and delivery service.",
    category: "Commerce",
    color: "#E23744",
    authType: "mcp",
    spineNative: true,
  },
  {
    id: "bitly",
    name: "Bitly",
    description: "Shorten links, generate QR Codes, and track performance.",
    category: "Commerce",
    color: "#EE6123",
    authType: "mcp",
    spineNative: true,
  },
  // ── Content ────────────────────────────────────────────────────────────────
  {
    id: "sanity",
    name: "Sanity",
    description: "Fetch and manage structured content.",
    category: "Content",
    color: "#F03E2F",
    authType: "oauth2",
    authTags: ["mcp", "api_key"],
    spineNative: true,
  },
  {
    id: "contentful",
    name: "Contentful",
    description: "Contentful content entries, assets, and spaces.",
    category: "Content",
    color: "#2478CC",
    authType: "api_key",
  },
  {
    id: "beehiiv",
    name: "beehiiv",
    description: "Newsletter publishing, subscriptions, and automations.",
    category: "Content",
    color: "#000000",
    authType: "oauth2",
    authTags: ["mcp", "api_key"],
    spineNative: true,
  },
  {
    id: "webflow",
    name: "Webflow",
    description: "Manage Webflow CMS, pages, assets and sites.",
    category: "Content",
    color: "#4353FF",
    authType: "oauth2",
    authTags: ["mcp", "api_key"],
    spineNative: true,
  },
  {
    id: "cloudinary",
    name: "Cloudinary",
    description: "Manage, transform and deliver your images & videos.",
    category: "Content",
    color: "#3448C5",
    authType: "mcp",
    spineNative: true,
  },
  {
    id: "oreilly",
    name: "O'Reilly",
    description: "Discover O'Reilly's expert learning content.",
    category: "Content",
    color: "#D3002D",
    authType: "mcp",
    spineNative: true,
  },
  {
    id: "crowdin",
    name: "Crowdin",
    description: "Crowdin localization projects and translations.",
    category: "Content",
    color: "#2B5BE0",
    authType: "oauth2",
    authTags: ["api_key"],
  },
  {
    id: "firecrawl",
    name: "Firecrawl",
    description: "Firecrawl web scraping and crawling for LLMs.",
    category: "Content",
    color: "#FE5C02",
    authType: "api_key",
  },
  {
    id: "resend",
    name: "Resend",
    description: "Send transactional and marketing email.",
    category: "Content",
    color: "#000000",
    authType: "oauth2",
    authTags: ["mcp", "api_key"],
    spineNative: true,
  },
  {
    id: "sendgrid",
    name: "SendGrid",
    description: "Send email with the SendGrid API.",
    category: "Content",
    color: "#1A82E2",
    authType: "api_key",
  },
  {
    id: "mailgun",
    name: "Mailgun",
    description: "Send and receive email with Mailgun.",
    category: "Content",
    color: "#F06B66",
    authType: "api_key",
  },
  {
    id: "clerk",
    name: "Clerk",
    description: "Clerk users, organizations, and sessions.",
    category: "Content",
    color: "#6C47FF",
    authType: "api_key",
  },
  // ── Data ───────────────────────────────────────────────────────────────────
  {
    id: "clickhouse",
    name: "ClickHouse",
    description: "Query and explore your ClickHouse Cloud data.",
    category: "Data",
    color: "#FAFF69",
    authType: "mcp",
    spineNative: true,
  },
  {
    id: "neon",
    name: "Neon",
    description: "Neon Postgres projects and branches.",
    category: "Data",
    color: "#00E59B",
    authType: "api_key",
  },
  {
    id: "pinecone",
    name: "Pinecone",
    description: "Pinecone vector database indexes and queries.",
    category: "Data",
    color: "#1D1D1F",
    authType: "api_key",
  },
  {
    id: "supabase",
    name: "Supabase",
    description: "Manage databases, authentication, and storage.",
    category: "Data",
    color: "#3ECF8E",
    authType: "mcp",
    spineNative: true,
  },
  {
    id: "make",
    name: "Make",
    description: "Run Make scenarios and manage your Make account.",
    category: "Data",
    color: "#6D00CC",
    authType: "mcp",
    spineNative: true,
  },
  {
    id: "zapier",
    name: "Zapier",
    description: "Automate workflows across thousands of apps via conversation.",
    category: "Data",
    color: "#FF4A00",
    authType: "mcp",
    spineNative: true,
  },
  {
    id: "photon",
    name: "Photon",
    description: "Multi-platform messaging for AI agents.",
    category: "Data",
    color: "#1A1A2E",
    authType: "api_key",
  },
  // ── Other ──────────────────────────────────────────────────────────────────
  {
    id: "workday",
    name: "Workday",
    description: "Access HR, workforce, and finance data.",
    category: "Other",
    color: "#F5A623",
    authType: "oauth2",
  },
  {
    id: "bamboohr",
    name: "BambooHR",
    description: "BambooHR HR platform.",
    category: "Other",
    color: "#73C41D",
    authType: "oauth2",
    authTags: ["api_key"],
  },
  {
    id: "docusign",
    name: "Docusign",
    description: "Docusign electronic signature and agreement platform.",
    category: "Other",
    color: "#FFCC00",
    authType: "oauth2",
  },
  {
    id: "hubspot",
    name: "HubSpot",
    description: "HubSpot CRM contacts, companies, deals, and tickets.",
    category: "Other",
    color: "#FF7A59",
    authType: "oauth2",
  },
  {
    id: "intercom",
    name: "Intercom",
    description: "Intercom conversations, contacts, and articles.",
    category: "Other",
    color: "#1F8EED",
    authType: "oauth2",
  },
  {
    id: "zendesk",
    name: "Zendesk",
    description: "Zendesk tickets, users, and organizations.",
    category: "Other",
    color: "#03363D",
    authType: "oauth2",
  },
  {
    id: "calendly",
    name: "Calendly",
    description: "Calendly scheduling, event types, and invitees.",
    category: "Other",
    color: "#006BFF",
    authType: "oauth2",
    authTags: ["api_key"],
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    description: "LinkedIn profile data and content posting.",
    category: "Other",
    color: "#0077B5",
    authType: "oauth2",
  },
  {
    id: "reddit",
    name: "Reddit",
    description: "Reddit posts, comments, and subreddits.",
    category: "Other",
    color: "#FF4500",
    authType: "oauth2",
  },
  {
    id: "spotify",
    name: "Spotify",
    description: "Spotify playlists, library, and playback.",
    category: "Other",
    color: "#1DB954",
    authType: "oauth2",
  },
  {
    id: "twitch",
    name: "Twitch",
    description: "Twitch streams, users, and channel data.",
    category: "Other",
    color: "#9146FF",
    authType: "oauth2",
  },
  {
    id: "telegram",
    name: "Telegram Bot",
    description: "Send messages via the Telegram Bot API.",
    category: "Other",
    color: "#26A5E4",
    authType: "api_key",
  },
  {
    id: "monday",
    name: "monday.com",
    description: "monday.com boards, items, and workspaces.",
    category: "Other",
    color: "#FF3D57",
    authType: "oauth2",
    authTags: ["api_key"],
  },
  {
    id: "candid",
    name: "Candid",
    description: "Research nonprofits and funders using Candid's data.",
    category: "Other",
    color: "#1A6B3A",
    authType: "mcp",
    spineNative: true,
  },
  {
    id: "whoop",
    name: "WHOOP",
    description: "WHOOP wearable recovery, sleep, strain, and workout data.",
    category: "Other",
    color: "#00F19F",
    authType: "oauth2",
  },
  {
    id: "zeplin",
    name: "Zeplin",
    description: "Zeplin design projects, screens, and styleguides.",
    category: "Other",
    color: "#FDBD39",
    authType: "oauth2",
  },
  {
    id: "local-falcon",
    name: "Local Falcon",
    description: "AI visibility and local search intelligence platform.",
    category: "Other",
    color: "#2D8CFF",
    authType: "mcp",
    spineNative: true,
  },
  {
    id: "crowdin-other",
    name: "Crowdin",
    description: "Crowdin localization projects.",
    category: "Other",
    color: "#2B5BE0",
    authType: "oauth2",
  },
  {
    id: "docusign",
    name: "Docusign",
    description: "Docusign electronic signature.",
    category: "Other",
    color: "#FFCC00",
    authType: "oauth2",
  },
];

export const extendedCatalogCategories: Exclude<ExtendedCategory, "All">[] = [
  "AI",
  "Analytics",
  "Commerce",
  "Communication",
  "Content",
  "Data",
  "Developer",
  "Productivity",
  "Other",
];

/** Counts per Vercel Connect category (from the Connect tab, 2026-08-01) */
export const connectCategoryCounts: Record<Exclude<ExtendedCategory, "All">, number> = {
  AI: 12,
  Analytics: 6,
  Commerce: 10,
  Communication: 8,
  Content: 11,
  Data: 7,
  Developer: 17,
  Productivity: 17,
  Other: 24,
};

/** IW Spine tool manifest — the 19 verbs published at mcp.integratewise.ai */
export interface SpineTool {
  name: string;
  badge: "read" | "write";
  description: string;
  example: string;
}

export const spineTools: SpineTool[] = [
  {
    name: "spine.query",
    badge: "read",
    description:
      "Query canonical entities from the Spine — deals, accounts, contacts, tasks, meetings, and more. Returns governed, de-duplicated records regardless of source system.",
    example: '{"entity": "deals", "filters": {"status": "active"}, "limit": 10}',
  },
  {
    name: "spine.search",
    badge: "read",
    description:
      "Semantic search across all Spine entities using natural language. Returns ranked results with provenance.",
    example: '{"query": "enterprise accounts at risk of churn this quarter"}',
  },
  {
    name: "entity.get",
    badge: "read",
    description:
      "Fetch complete details of a single Spine entity including relationships, timeline, and provenance chain.",
    example: '{"entity": "accounts", "id": "acc_123", "includeRelationships": true}',
  },
  {
    name: "memory.read",
    badge: "read",
    description:
      "Read working memory for the session — user context, active work items, recent decisions, org-level signals.",
    example: '{"scope": "all"}',
  },
  {
    name: "memory.propose",
    badge: "write",
    description:
      "Propose a write to Spine or working memory. All writes go through governance: proposal → triage → HITL approval → execution. Returns a proposalId.",
    example:
      '{"scope": "spine", "action": "update", "entity": "deals", "data": {"stage": "negotiation"}, "rationale": "Customer confirmed verbal agreement", "urgency": "normal"}',
  },
  {
    name: "inbox.list",
    badge: "read",
    description:
      "List items in the IntegrateWise inbox — pending approvals, triage items, signals awaiting review, and proposals queued for HITL.",
    example: '{"filter": "pending", "type": "all", "limit": 20}',
  },
  {
    name: "connectors.status",
    badge: "read",
    description:
      "List connected systems and their sync status. Shows which source apps are feeding data into the Spine.",
    example: '{"filter": "connected", "category": "CRM"}',
  },
  {
    name: "twin.ask",
    badge: "read",
    description:
      "Ask the IntegrateWise Twin a question about your business data. Answers are grounded in Spine records — all claims traceable.",
    example: '{"question": "Which deals closed last month and what were the key blockers?"}',
  },
  {
    name: "twin.assign",
    badge: "write",
    description:
      "Delegate a governed task to the Twin. Returns a proposal ID — no action runs until approved.",
    example: '{"task": "prepare renewal summary for Acme", "urgency": "high"}',
  },
  {
    name: "governance.approve",
    badge: "write",
    description: "Record a human approval token for a queued proposal. Unlocks execution.",
    example: '{"proposalId": "gov-1041", "decision": "approve"}',
  },
  {
    name: "entity.read",
    badge: "read",
    description: "Read a canonical entity projection from Spine.",
    example: '{"entity": "opportunities", "id": "opp_abc"}',
  },
  {
    name: "entity.propose",
    badge: "write",
    description: "Propose a governed entity mutation. Goes through HITL before touching Spine.",
    example: '{"entity": "accounts", "id": "acc_123", "changes": {"tier": "enterprise"}}',
  },
  {
    name: "connector.status",
    badge: "read",
    description: "Check health of a single connected tool.",
    example: '{"provider": "salesforce"}',
  },
  {
    name: "workspace.page.read",
    badge: "read",
    description: "Read a Workbench canvas page.",
    example: '{"pageId": "page_q3_rollout"}',
  },
  {
    name: "workspace.page.propose",
    badge: "write",
    description: "Propose a page block change on a Workbench canvas.",
    example: '{"pageId": "page_q3_rollout", "blockId": "b7", "change": {"content": "Done"}}',
  },
  {
    name: "inbox.read",
    badge: "read",
    description: "Read cross-channel communications projection.",
    example: '{"channel": "slack", "limit": 10}',
  },
  {
    name: "signal.list",
    badge: "read",
    description: "List recent classified signals.",
    example: '{"since": "1h", "category": "CRM"}',
  },
  {
    name: "memory.promote",
    badge: "write",
    description: "Propose an operational-memory candidate for Spine.",
    example: '{"content": "Acme prefers async communication over calls", "entity": "acc_123"}',
  },
  {
    name: "audit.query",
    badge: "read",
    description: "Query immutable governance audit log.",
    example: '{"since": "7d", "type": "approval"}',
  },
];

export const originLabel: Record<ConnectorOrigin, string> = {
  iw_direct: "IW Direct",
  host_delegated: "Host Delegated",
  host_composed: "Host Composed",
};

/* ----------------------------------------------------------------------------
 * Home / My Work projections (composite attention, not table reads)
 * ------------------------------------------------------------------------- */

export interface AttentionItem {
  id: string;
  title: string;
  source: string;
  kind: "approval" | "signal" | "work" | "message";
  freshness: Freshness;
  at: string;
}

export const homeAttention: AttentionItem[] = [
  {
    id: "h1",
    title: "3 proposals await your approval",
    source: "Governance",
    kind: "approval",
    freshness: "live",
    at: "now",
  },
  {
    id: "h2",
    title: "Acme renewal quote signed",
    source: "DocuSign",
    kind: "signal",
    freshness: "live",
    at: "2m",
  },
  {
    id: "h3",
    title: "Incident cluster on gateway worker",
    source: "Sentry",
    kind: "signal",
    freshness: "fresh",
    at: "18m",
  },
  {
    id: "h4",
    title: "Renewal summary drafted for review",
    source: "Twin",
    kind: "work",
    freshness: "fresh",
    at: "4m",
  },
  {
    id: "h5",
    title: "J. Rivera replied on #acme-deal",
    source: "Slack",
    kind: "message",
    freshness: "fresh",
    at: "26m",
  },
];

export interface WorkItem {
  id: string;
  title: string;
  status: "in-progress" | "blocked" | "review" | "done";
  projection: string;
  owner: "You" | "Twin";
  due: string;
}

export const myWork: WorkItem[] = [
  {
    id: "w1",
    title: "Approve renewal summary email — Acme",
    status: "review",
    projection: "proj.approval",
    owner: "You",
    due: "Today",
  },
  {
    id: "w2",
    title: "Review incident escalation proposal",
    status: "review",
    projection: "proj.approval",
    owner: "You",
    due: "Today",
  },
  {
    id: "w3",
    title: "Q3 connector rollout page",
    status: "in-progress",
    projection: "proj.canvas",
    owner: "You",
    due: "Fri",
  },
  {
    id: "w4",
    title: "Gateway retry budget per connector",
    status: "blocked",
    projection: "proj.work",
    owner: "You",
    due: "Fri",
  },
  {
    id: "w5",
    title: "Assemble QBR context for Acme",
    status: "in-progress",
    projection: "proj.context",
    owner: "Twin",
    due: "Mon",
  },
  {
    id: "w6",
    title: "Publish 19-tool MCP manifest",
    status: "done",
    projection: "proj.work",
    owner: "You",
    due: "Done",
  },
];

/* ----------------------------------------------------------------------------
 * Workbench canvas blocks (entity-shaped draft projection)
 * ------------------------------------------------------------------------- */

export type BlockType = "heading" | "text" | "todo" | "callout" | "divider";

export interface Block {
  id: string;
  type: BlockType;
  content: string;
  checked?: boolean;
}

export const initialBlocks: Block[] = [
  { id: "b1", type: "heading", content: "Q3 Integration Rollout" },
  {
    id: "b2",
    type: "text",
    content:
      "Shared Workbench canvas for the Q3 connector rollout. This is an entity-shaped projection plus local draft state — canonical truth is promoted only through governed writeback.",
  },
  {
    id: "b3",
    type: "callout",
    content:
      "Twin prepared 3 edits from yesterday’s standup. They are drafts — nothing is promoted to Spine until you approve in Governance.",
  },
  { id: "b4", type: "divider", content: "" },
  { id: "b5", type: "heading", content: "This week" },
  { id: "b6", type: "todo", content: "Ship Salesforce bidirectional sync", checked: true },
  {
    id: "b7",
    type: "todo",
    content: "Gateway worker: add retry budget per connector",
    checked: false,
  },
  { id: "b8", type: "todo", content: "MCP marketplace: publish 19-tool manifest", checked: true },
  {
    id: "b9",
    type: "todo",
    content: "Approve Twin's Zendesk macro migration plan",
    checked: false,
  },
  {
    id: "b10",
    type: "text",
    content:
      "Cascade discovery is live: host platform → connected tools → workspace. The Fortress Spine remains untouchable by external agents.",
  },
];

/* ----------------------------------------------------------------------------
 * Entity table projection (Workbench)
 * ------------------------------------------------------------------------- */

export interface EntityRow {
  id: string;
  name: string;
  type: string;
  stage: string;
  freshness: Freshness;
  source: string;
}

export const entityRows: EntityRow[] = [
  {
    id: "e1",
    name: "Acme Corp — Renewal Q3",
    type: "Opportunity",
    stage: "Negotiation",
    freshness: "live",
    source: "Salesforce",
  },
  {
    id: "e2",
    name: "Globex — New Business",
    type: "Opportunity",
    stage: "Proposal",
    freshness: "fresh",
    source: "Salesforce",
  },
  {
    id: "e3",
    name: "Initech — Expansion",
    type: "Opportunity",
    stage: "Discovery",
    freshness: "fresh",
    source: "HubSpot",
  },
  {
    id: "e4",
    name: "Umbrella — Renewal",
    type: "Opportunity",
    stage: "Closed Won",
    freshness: "stale",
    source: "Salesforce",
  },
  {
    id: "e5",
    name: "Soylent — Pilot",
    type: "Opportunity",
    stage: "Negotiation",
    freshness: "fresh",
    source: "HubSpot",
  },
];

/* ----------------------------------------------------------------------------
 * Communications projection
 * ------------------------------------------------------------------------- */

export interface Conversation {
  id: string;
  channel: string;
  source: string;
  preview: string;
  at: string;
  unread: boolean;
}

export const conversations: Conversation[] = [
  {
    id: "c1",
    channel: "#acme-deal",
    source: "Slack",
    preview: "J. Rivera: signed quote is in — can we get the renewal summary today?",
    at: "26m",
    unread: true,
  },
  {
    id: "c2",
    channel: "Renewals inbox",
    source: "Gmail",
    preview: 'Draft ready: "Acme Q3 renewal summary" — awaiting your approval to send.',
    at: "4m",
    unread: true,
  },
  {
    id: "c3",
    channel: "#on-call",
    source: "Slack",
    preview: "Twin proposed paging on-call for the gateway error cluster.",
    at: "18m",
    unread: true,
  },
  {
    id: "c4",
    channel: "Support · #4471",
    source: "Zendesk",
    preview: "Ticket resolved and linked to Acme account timeline.",
    at: "1d",
    unread: false,
  },
];

/* ----------------------------------------------------------------------------
 * Marketplace — two activation lanes (Plugin + MCP)
 * ------------------------------------------------------------------------- */

export interface MarketplaceListing {
  id: string;
  name: string;
  lane: "plugin" | "mcp";
  summary: string;
  installs: number;
  tools?: number;
  installed: boolean;
}

export const marketplace: MarketplaceListing[] = [
  {
    id: "m0",
    name: "IW MCP Pool Connector",
    lane: "mcp",
    summary:
      "Published pool of 25+ MCP servers for dev and customer-zero. One manifest — all environments. Download client config or query the live manifest from /api/v1/connectors/mcp-pool.",
    installs: 0,
    tools: 25,
    installed: true,
  },
  {
    id: "m1",
    name: "IW-Spine-Network MCP",
    lane: "mcp",
    summary: "Remote 19-tool protocol endpoint. Text/JSON fallback plus Open Workbench handoff.",
    installs: 12840,
    tools: 19,
    installed: true,
  },
  {
    id: "m2",
    name: "IW-Spine-Network Plugin",
    lane: "plugin",
    summary: "Focused control surface inside ChatGPT, Claude and compatible hosts.",
    installs: 9310,
    installed: true,
  },
  {
    id: "m3",
    name: "Salesforce Revenue Pack",
    lane: "plugin",
    summary: "Opportunity, renewal and pipeline projections with governed writeback.",
    installs: 4120,
    installed: false,
  },
  {
    id: "m4",
    name: "Incident Response MCP",
    lane: "mcp",
    summary: "Correlate signals, propose escalations, and page on-call under approval.",
    installs: 3380,
    tools: 7,
    installed: false,
  },
  {
    id: "m5",
    name: "Finance Close Pack",
    lane: "plugin",
    summary: "Ledger reconciliation and payout projections. Human approval required.",
    installs: 2210,
    installed: false,
  },
  {
    id: "m6",
    name: "Knowledge Search MCP",
    lane: "mcp",
    summary: "Grounded retrieval across connected documents and workspace pages.",
    installs: 5870,
    tools: 5,
    installed: false,
  },
];

/* ----------------------------------------------------------------------------
 * Twin activity (silent by default — logged observations, not chatter)
 * ------------------------------------------------------------------------- */

export interface ActivityItem {
  id: string;
  action: string;
  target: string;
  time: string;
  kind: "observed" | "proposed" | "assembled" | "approved";
}

export const activity: ActivityItem[] = [
  {
    id: "a1",
    action: "Assembled Active Context for Acme renewal",
    target: "Salesforce",
    time: "2m",
    kind: "assembled",
  },
  {
    id: "a2",
    action: "Proposed renewal summary draft",
    target: "Gmail",
    time: "4m",
    kind: "proposed",
  },
  {
    id: "a3",
    action: "Observed signed-quote signal",
    target: "DocuSign",
    time: "2m",
    kind: "observed",
  },
  {
    id: "a4",
    action: "Proposed on-call escalation",
    target: "Slack",
    time: "18m",
    kind: "proposed",
  },
  {
    id: "a5",
    action: "Human approved Stripe invoice sync",
    target: "Stripe",
    time: "26m",
    kind: "approved",
  },
  {
    id: "a6",
    action: "Observed webhook burst; classified duplicate",
    target: "Gateway",
    time: "31m",
    kind: "observed",
  },
];

/* ----------------------------------------------------------------------------
 * Browser states doctrine (every major surface must support these)
 * ------------------------------------------------------------------------- */

export type SurfaceState =
  | "loading"
  | "empty"
  | "ready"
  | "stale"
  | "partial"
  | "degraded"
  | "unauthorized"
  | "forbidden"
  | "conflict"
  | "pending-approval"
  | "executing"
  | "reconciled"
  | "revoked";
