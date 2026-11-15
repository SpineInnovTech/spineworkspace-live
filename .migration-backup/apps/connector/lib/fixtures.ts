import type {
  AccessContext,
  CrossAppUrls,
  GrantStatus,
  HealthStatus,
  LifecycleStatus,
  MatrixCellState,
} from "@spineworkspace/design-system";
import { HOST_CLIENTS } from "@spineworkspace/design-system";

export const APP_URLS: CrossAppUrls = {
  auth: process.env.NEXT_PUBLIC_ONE_ACCESS_AUTH_URL ?? "http://localhost:3010",
  activation: process.env.NEXT_PUBLIC_ONE_ACCESS_ACTIVATION_URL ?? "http://localhost:3011",
  connector: process.env.NEXT_PUBLIC_ONE_ACCESS_CONNECTOR_URL ?? "http://localhost:3012",
};

export const DEFAULT_CONTEXT: AccessContext = {
  tenant: { id: "tnt_acme", name: "Acme Corp", slug: "acme" },
  workspace: {
    id: "wks_prod",
    tenantId: "tnt_acme",
    name: "Production",
    environment: "production",
  },
  host: HOST_CLIENTS["chatgpt"],
  environment: "production",
};

export type ArtifactType =
  | "connector"
  | "mcp-server"
  | "plugin"
  | "agent"
  | "model"
  | "workbench-template"
  | "automation-template";

export interface Artifact {
  id: string;
  name: string;
  type: ArtifactType;
  publisher: string;
  description: string;
  hosts: string[];
  capabilities: number;
  auth: string;
  installed: boolean;
  health: HealthStatus;
  verified: boolean;
  featured?: boolean;
  popular?: boolean;
}

export const ARTIFACTS: Artifact[] = [
  {
    id: "art_stripe",
    name: "Stripe",
    type: "connector",
    publisher: "SpineWorkspace",
    description: "Payments, invoices, subscriptions, and customers.",
    hosts: ["ChatGPT", "Claude", "SpineWorkspace Web"],
    capabilities: 12,
    auth: "OAuth 2.0",
    installed: true,
    health: "healthy",
    verified: true,
    featured: true,
    popular: true,
  },
  {
    id: "art_openai",
    name: "OpenAI",
    type: "connector",
    publisher: "SpineWorkspace",
    description: "Models, usage, and completions.",
    hosts: ["ChatGPT", "Claude"],
    capabilities: 8,
    auth: "API key",
    installed: true,
    health: "healthy",
    verified: true,
    popular: true,
  },
  {
    id: "art_hubspot",
    name: "HubSpot",
    type: "connector",
    publisher: "SpineWorkspace",
    description: "CRM contacts, deals, and marketing.",
    hosts: ["SpineWorkspace Web", "Agent Runtime"],
    capabilities: 14,
    auth: "OAuth 2.0",
    installed: false,
    health: "unknown",
    verified: true,
    featured: true,
  },
  {
    id: "art_salesforce",
    name: "Salesforce",
    type: "connector",
    publisher: "SpineWorkspace",
    description: "Accounts, opportunities, and cases.",
    hosts: ["Claude", "SpineWorkspace Web"],
    capabilities: 16,
    auth: "OAuth 2.0",
    installed: true,
    health: "degraded",
    verified: true,
  },
  {
    id: "art_snowflake",
    name: "Snowflake",
    type: "connector",
    publisher: "SpineWorkspace",
    description: "Warehouse tables, views, and queries.",
    hosts: ["SpineWorkspace Platform", "External Application"],
    capabilities: 6,
    auth: "Key pair",
    installed: false,
    health: "unknown",
    verified: true,
  },
  {
    id: "art_slack",
    name: "Slack",
    type: "connector",
    publisher: "SpineWorkspace",
    description: "Channels, messages, and notifications.",
    hosts: ["ChatGPT", "Claude", "SpineWorkspace Web"],
    capabilities: 9,
    auth: "OAuth 2.0",
    installed: false,
    health: "unknown",
    verified: true,
    popular: true,
  },
  {
    id: "art_github_mcp",
    name: "GitHub MCP",
    type: "mcp-server",
    publisher: "Community",
    description: "Repos, issues, and pull requests over MCP.",
    hosts: ["MCP Client", "Claude"],
    capabilities: 11,
    auth: "PAT",
    installed: false,
    health: "unknown",
    verified: false,
  },
  {
    id: "art_notion_mcp",
    name: "Notion MCP",
    type: "mcp-server",
    publisher: "Community",
    description: "Pages, databases, and search over MCP.",
    hosts: ["MCP Client", "Claude"],
    capabilities: 7,
    auth: "OAuth 2.0",
    installed: false,
    health: "unknown",
    verified: false,
  },
  {
    id: "art_revops_agent",
    name: "RevOps Agent",
    type: "agent",
    publisher: "SpineWorkspace",
    description: "Autonomous revenue operations workflows.",
    hosts: ["Agent Runtime", "SpineWorkspace Platform"],
    capabilities: 5,
    auth: "Grant",
    installed: true,
    health: "healthy",
    verified: true,
    featured: true,
  },
  {
    id: "art_support_agent",
    name: "Support Triage Agent",
    type: "agent",
    publisher: "SpineWorkspace",
    description: "Classify and route support conversations.",
    hosts: ["Agent Runtime"],
    capabilities: 4,
    auth: "Grant",
    installed: false,
    health: "unknown",
    verified: true,
  },
  {
    id: "art_gpt5",
    name: "GPT-5",
    type: "model",
    publisher: "OpenAI",
    description: "Frontier reasoning model.",
    hosts: ["ChatGPT", "SpineWorkspace Platform"],
    capabilities: 3,
    auth: "API key",
    installed: true,
    health: "healthy",
    verified: true,
  },
  {
    id: "art_rev_dashboard",
    name: "Revenue Dashboard",
    type: "workbench-template",
    publisher: "SpineWorkspace",
    description: "Prebuilt revenue analytics workbench.",
    hosts: ["SpineWorkspace Web", "SpineWorkspace Platform"],
    capabilities: 2,
    auth: "None",
    installed: false,
    health: "unknown",
    verified: true,
  },
];

export interface Connection {
  id: string;
  provider: string;
  account: string;
  auth: string;
  scopes: string[];
  hosts: string[];
  health: HealthStatus;
  sync: string;
  expiry: string;
}

export const CONNECTIONS: Connection[] = [
  {
    id: "con_stripe",
    provider: "Stripe",
    account: "acct_acme_prod",
    auth: "OAuth 2.0",
    scopes: ["read", "write"],
    hosts: ["ChatGPT", "Claude"],
    health: "healthy",
    sync: "2 min ago",
    expiry: "2026-09-01",
  },
  {
    id: "con_openai",
    provider: "OpenAI",
    account: "org_acme",
    auth: "API key",
    scopes: ["read"],
    hosts: ["ChatGPT"],
    health: "healthy",
    sync: "5 min ago",
    expiry: "—",
  },
  {
    id: "con_salesforce",
    provider: "Salesforce",
    account: "acme.salesforce.com",
    auth: "OAuth 2.0",
    scopes: ["read"],
    hosts: ["Claude"],
    health: "degraded",
    sync: "3 h ago",
    expiry: "2026-08-04",
  },
  {
    id: "con_hubspot",
    provider: "HubSpot",
    account: "acme.hubapi.com",
    auth: "OAuth 2.0",
    scopes: ["read", "write"],
    hosts: [],
    health: "expired",
    sync: "6 d ago",
    expiry: "Expired",
  },
  {
    id: "con_netsuite",
    provider: "NetSuite",
    account: "acme.netsuite.com",
    auth: "Token",
    scopes: ["read"],
    hosts: [],
    health: "configuration-required",
    sync: "Never",
    expiry: "—",
  },
];

export interface Capability {
  id: string;
  name: string;
  source: string;
  sourceType: "connector" | "mcp" | "plugin" | "agent" | "ai" | "native";
  description: string;
  installed: boolean;
  recent?: boolean;
  recommended?: boolean;
}

export const CAPABILITIES: Capability[] = [
  {
    id: "cap_stripe_invoices",
    name: "stripe.invoices.list",
    source: "Stripe",
    sourceType: "connector",
    description: "List invoices for a customer.",
    installed: true,
    recent: true,
  },
  {
    id: "cap_stripe_charges",
    name: "stripe.charges.create",
    source: "Stripe",
    sourceType: "connector",
    description: "Create a charge.",
    installed: true,
  },
  {
    id: "cap_stripe_subs",
    name: "stripe.subscriptions.get",
    source: "Stripe",
    sourceType: "connector",
    description: "Retrieve subscription details.",
    installed: true,
    recommended: true,
  },
  {
    id: "cap_openai_models",
    name: "openai.models.list",
    source: "OpenAI",
    sourceType: "connector",
    description: "List available models.",
    installed: true,
  },
  {
    id: "cap_openai_usage",
    name: "openai.usage.get",
    source: "OpenAI",
    sourceType: "connector",
    description: "Get usage and spend.",
    installed: true,
    recent: true,
  },
  {
    id: "cap_sf_accounts",
    name: "salesforce.accounts.search",
    source: "Salesforce",
    sourceType: "connector",
    description: "Search accounts.",
    installed: true,
    recommended: true,
  },
  {
    id: "cap_sf_opps",
    name: "salesforce.opportunities.list",
    source: "Salesforce",
    sourceType: "connector",
    description: "List opportunities.",
    installed: true,
  },
  {
    id: "cap_hs_contacts",
    name: "hubspot.contacts.create",
    source: "HubSpot",
    sourceType: "connector",
    description: "Create a contact.",
    installed: false,
    recommended: true,
  },
  {
    id: "cap_hs_deals",
    name: "hubspot.deals.list",
    source: "HubSpot",
    sourceType: "connector",
    description: "List deals.",
    installed: false,
  },
  {
    id: "cap_gh_repos",
    name: "github.repos.get",
    source: "GitHub MCP",
    sourceType: "mcp",
    description: "Get repository details.",
    installed: false,
  },
  {
    id: "cap_gh_issues",
    name: "github.issues.create",
    source: "GitHub MCP",
    sourceType: "mcp",
    description: "Create an issue.",
    installed: false,
  },
  {
    id: "cap_notion_search",
    name: "notion.search",
    source: "Notion MCP",
    sourceType: "mcp",
    description: "Search pages and databases.",
    installed: false,
  },
  {
    id: "cap_agent_revops",
    name: "agent.revops.sync",
    source: "RevOps Agent",
    sourceType: "agent",
    description: "Run revenue sync workflow.",
    installed: true,
    recent: true,
  },
  {
    id: "cap_ai_summarize",
    name: "ai.summarize.account",
    source: "Native AI",
    sourceType: "ai",
    description: "Summarize an account across sources.",
    installed: true,
    recommended: true,
  },
  {
    id: "cap_native_lineage",
    name: "native.lineage.trace",
    source: "Native",
    sourceType: "native",
    description: "Trace data lineage.",
    installed: true,
  },
];

export interface HostProjection {
  hostId: string;
  hostName: string;
  connections: number;
  capabilities: number;
  grants: number;
  unsupported: number;
}

export const HOST_PROJECTIONS: HostProjection[] = [
  {
    hostId: "chatgpt",
    hostName: "ChatGPT",
    connections: 2,
    capabilities: 9,
    grants: 14,
    unsupported: 1,
  },
  {
    hostId: "claude",
    hostName: "Claude",
    connections: 2,
    capabilities: 8,
    grants: 9,
    unsupported: 2,
  },
  {
    hostId: "spineworkspace-web",
    hostName: "SpineWorkspace Web",
    connections: 3,
    capabilities: 12,
    grants: 6,
    unsupported: 0,
  },
  {
    hostId: "agent-runtime",
    hostName: "Agent Runtime",
    connections: 1,
    capabilities: 4,
    grants: 2,
    unsupported: 5,
  },
  {
    hostId: "mcp-client",
    hostName: "MCP Client",
    connections: 0,
    capabilities: 0,
    grants: 0,
    unsupported: 8,
  },
];

export interface Grant {
  id: string;
  subject: string;
  audience: string;
  context: string;
  connection: string;
  scopes: string[];
  purpose: string;
  status: GrantStatus;
  issued: string;
  expires: string;
  lastUse: string;
}

export const GRANTS: Grant[] = [
  {
    id: "gr_01",
    subject: "jane@acme.com",
    audience: "ChatGPT",
    context: "chat",
    connection: "Stripe",
    scopes: ["stripe.read"],
    purpose: "Read invoices",
    status: "active",
    issued: "2026-07-09",
    expires: "2026-08-09",
    lastUse: "2 min ago",
  },
  {
    id: "gr_02",
    subject: "jane@acme.com",
    audience: "Claude",
    context: "mcp",
    connection: "Salesforce",
    scopes: ["salesforce.read"],
    purpose: "Account summaries",
    status: "active",
    issued: "2026-07-05",
    expires: "2026-08-05",
    lastUse: "18 min ago",
  },
  {
    id: "gr_03",
    subject: "marco@acme.com",
    audience: "Agent Runtime",
    context: "automation",
    connection: "HubSpot",
    scopes: ["hubspot.read", "hubspot.write"],
    purpose: "Deal sync",
    status: "pending-approval",
    issued: "—",
    expires: "—",
    lastUse: "Never",
  },
  {
    id: "gr_04",
    subject: "jane@acme.com",
    audience: "External Application",
    context: "api",
    connection: "Snowflake",
    scopes: ["snowflake.read"],
    purpose: "Reporting",
    status: "revoked",
    issued: "2026-06-01",
    expires: "—",
    lastUse: "6 d ago",
  },
  {
    id: "gr_05",
    subject: "system",
    audience: "ChatGPT",
    context: "chat",
    connection: "OpenAI",
    scopes: ["openai.read"],
    purpose: "Usage lookup",
    status: "active",
    issued: "2026-07-01",
    expires: "2026-09-01",
    lastUse: "5 min ago",
  },
];

export interface Publication {
  id: string;
  name: string;
  type: ArtifactType;
  version: string;
  status: LifecycleStatus;
  publisher: string;
  updated: string;
  scopes: number;
}

export const PUBLICATIONS: Publication[] = [
  {
    id: "pub_stripe",
    name: "Stripe",
    type: "connector",
    version: "2.4.1",
    status: "published",
    publisher: "SpineWorkspace",
    updated: "3 d ago",
    scopes: 12,
  },
  {
    id: "pub_hubspot",
    name: "HubSpot",
    type: "connector",
    version: "1.9.0",
    status: "in-review",
    publisher: "SpineWorkspace",
    updated: "1 d ago",
    scopes: 14,
  },
  {
    id: "pub_github_mcp",
    name: "GitHub MCP",
    type: "mcp-server",
    version: "0.8.2",
    status: "draft",
    publisher: "Community",
    updated: "5 h ago",
    scopes: 11,
  },
  {
    id: "pub_netsuite",
    name: "NetSuite",
    type: "connector",
    version: "1.2.0",
    status: "approved",
    publisher: "SpineWorkspace",
    updated: "2 d ago",
    scopes: 9,
  },
  {
    id: "pub_legacy",
    name: "Legacy ERP",
    type: "connector",
    version: "0.9.0",
    status: "deprecated",
    publisher: "Community",
    updated: "30 d ago",
    scopes: 4,
  },
  {
    id: "pub_custom",
    name: "Custom Internal",
    type: "plugin",
    version: "0.1.0",
    status: "rejected",
    publisher: "Acme",
    updated: "12 d ago",
    scopes: 2,
  },
];

export interface DiscoveryRun {
  id: string;
  source: string;
  status: "complete" | "running" | "failed";
  found: number;
  started: string;
  duration: string;
}

export const DISCOVERY_RUNS: DiscoveryRun[] = [
  {
    id: "run_01",
    source: "ChatGPT (canonical)",
    status: "complete",
    found: 14,
    started: "09:42",
    duration: "4s",
  },
  {
    id: "run_02",
    source: "Workspace connections",
    status: "complete",
    found: 9,
    started: "09:42",
    duration: "6s",
  },
  {
    id: "run_03",
    source: "MCP registry",
    status: "running",
    found: 3,
    started: "09:43",
    duration: "—",
  },
];

export interface DiscoveredResource {
  id: string;
  name: string;
  kind: string;
  source: string;
  confidence: number;
  status: "imported" | "pending" | "conflict" | "duplicate";
}

export const DISCOVERED_RESOURCES: DiscoveredResource[] = [
  {
    id: "res_01",
    name: "stripe.invoices.list",
    kind: "capability",
    source: "ChatGPT",
    confidence: 0.99,
    status: "imported",
  },
  {
    id: "res_02",
    name: "salesforce.accounts.search",
    kind: "capability",
    source: "Claude",
    confidence: 0.97,
    status: "imported",
  },
  {
    id: "res_03",
    name: "hubspot.contacts.create",
    kind: "capability",
    source: "Catalog",
    confidence: 0.92,
    status: "pending",
  },
  {
    id: "res_04",
    name: "github.repos.get",
    kind: "capability",
    source: "MCP registry",
    confidence: 0.81,
    status: "pending",
  },
  {
    id: "res_05",
    name: "stripe.customers.list",
    kind: "capability",
    source: "ChatGPT",
    confidence: 0.88,
    status: "duplicate",
  },
  {
    id: "res_06",
    name: "legacy.accounts.get",
    kind: "capability",
    source: "OpenAPI",
    confidence: 0.54,
    status: "conflict",
  },
];

export interface ActivityEvent {
  id: string;
  kind: string;
  message: string;
  actor: string;
  at: string;
}

export const ACTIVITY: ActivityEvent[] = [
  {
    id: "ev_01",
    kind: "invocation",
    message: "stripe.invoices.list invoked by ChatGPT",
    actor: "jane@acme.com",
    at: "2 min ago",
  },
  {
    id: "ev_02",
    kind: "grant",
    message: "Scoped grant issued to ChatGPT for Stripe",
    actor: "system",
    at: "2 min ago",
  },
  {
    id: "ev_03",
    kind: "discovery",
    message: "Discovery run completed for ChatGPT (canonical)",
    actor: "system",
    at: "09:42",
  },
  {
    id: "ev_04",
    kind: "connection",
    message: "Salesforce connection degraded",
    actor: "system",
    at: "08:15",
  },
  {
    id: "ev_05",
    kind: "approval",
    message: "HubSpot grant pending approval",
    actor: "marco@acme.com",
    at: "07:30",
  },
  {
    id: "ev_06",
    kind: "denial",
    message: "Snowflake grant denied for External Application",
    actor: "jane@acme.com",
    at: "Mon 14:03",
  },
  {
    id: "ev_07",
    kind: "publication",
    message: "HubSpot connector submitted for review",
    actor: "publisher",
    at: "Mon 11:20",
  },
  {
    id: "ev_08",
    kind: "projection",
    message: "Host projection updated for Agent Runtime",
    actor: "system",
    at: "Mon 09:00",
  },
];

export interface MatrixRow {
  id: string;
  name: string;
  cells: MatrixCellState[];
}

export const MATRIX_COLUMNS = ["ChatGPT", "Claude", "Web", "Agent", "MCP"];

export const CAPABILITY_MATRIX: MatrixRow[] = [
  {
    id: "m1",
    name: "stripe.invoices.list",
    cells: ["connected", "connected", "connected", "shared", "unsupported-host"],
  },
  {
    id: "m2",
    name: "salesforce.accounts.search",
    cells: ["available", "connected", "connected", "missing-auth", "unsupported-host"],
  },
  {
    id: "m3",
    name: "hubspot.contacts.create",
    cells: ["approval-required", "available", "available", "not-installed", "not-installed"],
  },
  {
    id: "m4",
    name: "openai.usage.get",
    cells: ["connected", "available", "connected", "denied", "unsupported-host"],
  },
  {
    id: "m5",
    name: "github.repos.get",
    cells: ["not-installed", "available", "not-installed", "not-installed", "available"],
  },
  {
    id: "m6",
    name: "agent.revops.sync",
    cells: ["unsupported-host", "unsupported-host", "available", "connected", "unsupported-host"],
  },
];
