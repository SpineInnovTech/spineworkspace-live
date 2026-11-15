/**
 * Web-side connector catalog adapter.
 *
 * Imports ONLY the browser-safe catalog/registry from @spineworkspace/connectors
 * (the package's root index pulls in Node-only deps via spine-emitter, so we
 * import the `.catalog` / `.registry` scopes defined in the package exports).
 *
 * This gives the Operational Fabric view the full, real connector set
 * (65+ connectors), accelerators, and MCP servers already implemented in the
 * repo — surfaced as live, discoverable, connectable entries.
 */

export type Department = string;
export type Industry = string;

interface AcceleratorCatalogEntry {
  id: string;
  name: string;
  required_connector_ids: string[];
}

interface McpServerEntry {
  id: string;
  name: string;
}

interface McpToolEntry {
  id: string;
  name: string;
  description?: string;
  required_connector_ids: string[];
}

// ─── Canonical 12 departments (display order) ──────────────────────────────
export const CONNECTOR_DEPARTMENTS: Department[] = [
  "sales",
  "marketing",
  "customer-success",
  "finance",
  "operations",
  "engineering",
  "people",
  "personal",
];
export const CONNECTOR_INDUSTRIES: Industry[] = ["general"];

// ─── Emoji + description map for catalog entries (product display layer) ────
// The package holds the canonical connector definitions; this map adds
// presentation metadata (icon + plain-language description) the catalog omits.
const CONNECTOR_PRESENTATION: Record<
  string,
  { emoji: string; description: string; canonicalObjects: string[]; capabilities: string[] }
> = {
  salesforce: {
    emoji: "☁️",
    description: "Accounts, contacts, opportunities, activities",
    canonicalObjects: ["Customer", "Opportunity", "Activity", "Incident", "Contact"],
    capabilities: [
      "Read Accounts",
      "Read Contacts",
      "Read Opportunities",
      "Send Updates",
      "Read Activities",
    ],
  },
  hubspot: {
    emoji: "🟠",
    description: "Contacts, deals, companies, tickets",
    canonicalObjects: ["Customer", "Opportunity", "Company", "Ticket", "Activity"],
    capabilities: ["Read Companies", "Read Contacts", "Read Deals", "Read Tickets", "Send Updates"],
  },
  pipedrive: {
    emoji: "🔵",
    description: "Deals, contacts, activities",
    canonicalObjects: ["Opportunity", "Contact", "Activity"],
    capabilities: ["Read Deals", "Read Contacts", "Read Activities"],
  },
  "zoho-crm": {
    emoji: "🟡",
    description: "Leads, accounts, deals",
    canonicalObjects: ["Lead", "Customer", "Opportunity"],
    capabilities: ["Read Leads", "Read Accounts", "Read Deals"],
  },
  freshsales: {
    emoji: "🟢",
    description: "Leads, contacts, deals, accounts",
    canonicalObjects: ["Lead", "Contact", "Opportunity", "Customer"],
    capabilities: ["Read Leads", "Read Contacts", "Read Deals"],
  },
  close: {
    emoji: "🔶",
    description: "Leads, contacts, opportunities",
    canonicalObjects: ["Lead", "Contact", "Opportunity"],
    capabilities: ["Read Leads", "Read Contacts", "Read Opportunities"],
  },
  zendesk: {
    emoji: "🌟",
    description: "Tickets, users, organizations",
    canonicalObjects: ["Ticket", "User", "Organization"],
    capabilities: ["Read Tickets", "Create Tickets", "Read Users", "Read Organizations"],
  },
  intercom: {
    emoji: "💬",
    description: "Conversations, contacts, companies",
    canonicalObjects: ["Conversation", "Contact", "Company"],
    capabilities: ["Read Conversations", "Send Messages", "Read Contacts", "Read Companies"],
  },
  helpscout: {
    emoji: "💜",
    description: "Conversations, customers, mailboxes",
    canonicalObjects: ["Conversation", "Customer", "Mailbox"],
    capabilities: ["Read Conversations", "Read Customers"],
  },
  front: {
    emoji: "🟪",
    description: "Conversations, inboxes, teammates",
    canonicalObjects: ["Conversation", "Inbox", "Teammate"],
    capabilities: ["Read Conversations", "Send Replies"],
  },
  freshdesk: {
    emoji: "🟢",
    description: "Tickets, contacts, agents",
    canonicalObjects: ["Ticket", "Contact", "Agent"],
    capabilities: ["Read Tickets", "Create Tickets", "Read Contacts"],
  },
  kustomer: {
    emoji: "🔵",
    description: "Conversations, customers, queues",
    canonicalObjects: ["Conversation", "Customer", "Queue"],
    capabilities: ["Read Conversations", "Read Customers"],
  },
  "whatsapp-business": {
    emoji: "💬",
    description: "Messages, templates, contacts",
    canonicalObjects: ["Message", "Template", "Contact"],
    capabilities: ["Send Messages", "Read Messages"],
  },
  slack: {
    emoji: "💬",
    description: "Messages, channels, workflows",
    canonicalObjects: ["Conversation", "Channel", "Message", "User"],
    capabilities: [
      "Read Channels",
      "Read Messages",
      "Send Messages",
      "Threads",
      "Users",
      "Presence",
    ],
  },
  "microsoft-teams": {
    emoji: "🟣",
    description: "Channels, chats, meetings",
    canonicalObjects: ["Channel", "Chat", "Meeting"],
    capabilities: ["Read Channels", "Send Messages", "Read Meetings"],
  },
  zoom: {
    emoji: "📹",
    description: "Meetings, recordings, participants",
    canonicalObjects: ["Meeting", "Recording", "Participant"],
    capabilities: ["List Meetings", "Get Recordings", "Read Participants"],
  },
  twilio: {
    emoji: "📞",
    description: "SMS, voice, WhatsApp",
    canonicalObjects: ["Message", "Call", "Conversation"],
    capabilities: ["Send SMS", "Make Calls", "Read Messages"],
  },
  discord: {
    emoji: "🎮",
    description: "Guilds, channels, messages",
    canonicalObjects: ["Guild", "Channel", "Message"],
    capabilities: ["Read Channels", "Read Messages", "Send Messages"],
  },
  gmail: {
    emoji: "📧",
    description: "Emails, threads, contacts",
    canonicalObjects: ["Message", "Contact", "Thread", "Attachment"],
    capabilities: ["Read Emails", "Send Emails", "Search Messages", "Read Threads"],
  },
  outlook: {
    emoji: "📨",
    description: "Emails, calendar, contacts",
    canonicalObjects: ["Message", "Contact", "Event"],
    capabilities: ["Read Emails", "Send Emails", "Read Calendar"],
  },
  "google-calendar": {
    emoji: "📅",
    description: "Events, meetings, availability",
    canonicalObjects: ["Meeting", "Event", "Availability", "Attendee"],
    capabilities: ["List Events", "Create Events", "Read Availability", "Manage Attendees"],
  },
  "hubspot-marketing": {
    emoji: "🟠",
    description: "Campaigns, emails, forms",
    canonicalObjects: ["Campaign", "Email", "Form"],
    capabilities: ["Read Campaigns", "Read Emails", "Read Forms"],
  },
  braze: {
    emoji: "🔴",
    description: "Campaigns, messages, segments",
    canonicalObjects: ["Campaign", "Message", "Segment"],
    capabilities: ["Read Campaigns", "Send Messages"],
  },
  sendgrid: {
    emoji: "📤",
    description: "Email campaigns, templates",
    canonicalObjects: ["Campaign", "Template"],
    capabilities: ["Send Emails", "Read Templates"],
  },
  mailchimp: {
    emoji: "🐵",
    description: "Campaigns, audiences, automations",
    canonicalObjects: ["Campaign", "Audience", "Automation"],
    capabilities: ["Read Campaigns", "Read Audiences"],
  },
  marketo: {
    emoji: "🔶",
    description: "Campaigns, leads, programs",
    canonicalObjects: ["Campaign", "Lead", "Program"],
    capabilities: ["Read Campaigns", "Read Leads"],
  },
  "customer-io": {
    emoji: "🔵",
    description: "Campaigns, people, events",
    canonicalObjects: ["Campaign", "Person", "Event"],
    capabilities: ["Read Campaigns", "Track Events"],
  },
  segment: {
    emoji: "📊",
    description: "Sources, destinations, tracks",
    canonicalObjects: ["Source", "Destination", "Track"],
    capabilities: ["Read Sources", "Read Destinations"],
  },
  quickbooks: {
    emoji: "📒",
    description: "Invoices, expenses, accounts",
    canonicalObjects: ["Invoice", "Expense", "Account"],
    capabilities: ["Read Invoices", "Read Expenses", "Read Accounts"],
  },
  xero: {
    emoji: "⚫",
    description: "Invoices, bills, accounts",
    canonicalObjects: ["Invoice", "Bill", "Account"],
    capabilities: ["Read Invoices", "Read Bills", "Read Accounts"],
  },
  freshbooks: {
    emoji: "🟢",
    description: "Invoices, clients, expenses",
    canonicalObjects: ["Invoice", "Client", "Expense"],
    capabilities: ["Read Invoices", "Read Clients"],
  },
  chargebee: {
    emoji: "💳",
    description: "Subscriptions, invoices, plans",
    canonicalObjects: ["Subscription", "Invoice", "Plan"],
    capabilities: ["Read Subscriptions", "Read Invoices"],
  },
  stripe: {
    emoji: "💳",
    description: "Invoices, subscriptions, payments",
    canonicalObjects: ["Invoice", "Subscription", "Payment", "Customer"],
    capabilities: ["Read Invoices", "Read Subscriptions", "Read Payments", "Create Charges"],
  },
  paddle: {
    emoji: "🟩",
    description: "Products, subscriptions, transactions",
    canonicalObjects: ["Product", "Subscription", "Transaction"],
    capabilities: ["Read Products", "Read Subscriptions"],
  },
  tally: {
    emoji: "🧮",
    description: "Vouchers, ledgers, inventory",
    canonicalObjects: ["Voucher", "Ledger", "Inventory"],
    capabilities: ["Read Vouchers", "Read Ledgers"],
  },
  razorpay: {
    emoji: "💰",
    description: "Orders, payments, settlements",
    canonicalObjects: ["Order", "Payment", "Settlement"],
    capabilities: ["Read Orders", "Read Payments", "Read Settlements"],
  },
  vyapar: {
    emoji: "📒",
    description: "Invoices, inventory, expenses (India SMB)",
    canonicalObjects: ["Invoice", "Inventory", "Expense"],
    capabilities: ["Read Invoices", "Read Inventory"],
  },
  khatabook: {
    emoji: "📒",
    description: "Ledger, transactions, customers (India SMB)",
    canonicalObjects: ["Ledger", "Transaction", "Customer"],
    capabilities: ["Read Ledger", "Read Transactions"],
  },
  "google-analytics": {
    emoji: "📈",
    description: "Events, conversions, audiences",
    canonicalObjects: ["Event", "Conversion", "Audience"],
    capabilities: ["Read Reports", "Read Events"],
  },
  amplitude: {
    emoji: "📊",
    description: "Events, cohorts, charts",
    canonicalObjects: ["Event", "Cohort", "Chart"],
    capabilities: ["Read Events", "Read Cohorts"],
  },
  heap: {
    emoji: "📊",
    description: "Events, users, funnels",
    canonicalObjects: ["Event", "User", "Funnel"],
    capabilities: ["Read Events", "Read Funnels"],
  },
  mixpanel: {
    emoji: "📊",
    description: "Events, profiles, funnels",
    canonicalObjects: ["Event", "Profile", "Funnel"],
    capabilities: ["Read Events", "Read Profiles"],
  },
  metabase: {
    emoji: "📊",
    description: "Questions, dashboards, databases",
    canonicalObjects: ["Question", "Dashboard", "Database"],
    capabilities: ["Read Questions", "Read Dashboards"],
  },
  tableau: {
    emoji: "📊",
    description: "Workbooks, views, dashboards",
    canonicalObjects: ["Workbook", "View", "Dashboard"],
    capabilities: ["Read Workbooks", "Read Views"],
  },
  github: {
    emoji: "🐙",
    description: "Repos, PRs, issues, deployments",
    canonicalObjects: ["Repository", "PullRequest", "Issue", "Deployment"],
    capabilities: ["Read Repos", "Read PRs", "Read Issues", "Create Issues", "Read Deployments"],
  },
  gitlab: {
    emoji: "🦊",
    description: "Projects, MRs, issues",
    canonicalObjects: ["Project", "MergeRequest", "Issue"],
    capabilities: ["Read Projects", "Read MRs", "Read Issues"],
  },
  bitbucket: {
    emoji: "🪣",
    description: "Repos, PRs, issues",
    canonicalObjects: ["Repository", "PullRequest", "Issue"],
    capabilities: ["Read Repos", "Read PRs"],
  },
  jira: {
    emoji: "🐛",
    description: "Issues, sprints, projects",
    canonicalObjects: ["Task", "Sprint", "Project", "Issue"],
    capabilities: [
      "Read Issues",
      "Create Issues",
      "Read Sprints",
      "Read Projects",
      "Update Issues",
    ],
  },
  linear: {
    emoji: "⚡",
    description: "Issues, projects, cycles",
    canonicalObjects: ["Task", "Project", "Cycle"],
    capabilities: ["Read Issues", "Create Issues", "Read Projects", "Read Cycles"],
  },
  notion: {
    emoji: "📝",
    description: "Pages, databases, documents",
    canonicalObjects: ["Document", "Database", "Page", "Block"],
    capabilities: ["Read Pages", "Read Databases", "Create Pages", "Update Blocks"],
  },
  "google-drive": {
    emoji: "📁",
    description: "Files, folders, shared drives",
    canonicalObjects: ["Document", "File", "Folder"],
    capabilities: ["Read Files", "List Folders", "Download Files", "Search Drive"],
  },
  "google-sheets": {
    emoji: "📊",
    description: "Spreadsheets, rows, sheets",
    canonicalObjects: ["Spreadsheet", "Row", "Sheet"],
    capabilities: ["Read Sheets", "Read Rows", "Update Cells"],
  },
  dropbox: {
    emoji: "📦",
    description: "Files, folders, shares",
    canonicalObjects: ["File", "Folder", "Share"],
    capabilities: ["Read Files", "List Folders"],
  },
  onedrive: {
    emoji: "☁️",
    description: "Files, folders, drives",
    canonicalObjects: ["File", "Folder", "Drive"],
    capabilities: ["Read Files", "List Folders"],
  },
  airtable: {
    emoji: "🗂️",
    description: "Bases, tables, records",
    canonicalObjects: ["Base", "Table", "Record"],
    capabilities: ["Read Bases", "Read Records", "Create Records"],
  },
  calendly: {
    emoji: "📅",
    description: "Events, invitees, schedules",
    canonicalObjects: ["Meeting", "Invitee", "Schedule"],
    capabilities: ["Read Events", "Read Invitees"],
  },
  shopify: {
    emoji: "🛍️",
    description: "Orders, products, customers",
    canonicalObjects: ["Order", "Product", "Customer"],
    capabilities: ["Read Orders", "Read Products", "Read Customers"],
  },
  woocommerce: {
    emoji: "🛒",
    description: "Orders, products, customers",
    canonicalObjects: ["Order", "Product", "Customer"],
    capabilities: ["Read Orders", "Read Products"],
  },
  bigcommerce: {
    emoji: "🛒",
    description: "Orders, products, customers",
    canonicalObjects: ["Order", "Product", "Customer"],
    capabilities: ["Read Orders", "Read Products"],
  },
  shiprocket: {
    emoji: "🚚",
    description: "Shipments, orders, pickups",
    canonicalObjects: ["Shipment", "Order", "Pickup"],
    capabilities: ["Read Shipments", "Read Orders"],
  },
  openai: {
    emoji: "🤖",
    description: "Chat completions, embeddings, tool calls",
    canonicalObjects: ["Model", "Embedding", "Completion"],
    capabilities: ["Chat Completion", "Embeddings", "Tool Calling", "Image Generation"],
  },
  anthropic: {
    emoji: "🤖",
    description: "Claude chat, tool use, embeddings",
    canonicalObjects: ["Model", "Embedding", "Completion"],
    capabilities: ["Chat Completion", "Tool Use", "Embeddings"],
  },
  cohere: {
    emoji: "🤖",
    description: "Embeddings, rerank, chat",
    canonicalObjects: ["Model", "Embedding"],
    capabilities: ["Embeddings", "Rerank", "Chat"],
  },
  perplexity: {
    emoji: "🤖",
    description: "Search-augmented chat completions",
    canonicalObjects: ["Model", "Completion"],
    capabilities: ["Search Chat", "Citations"],
  },
  kimi: {
    emoji: "🤖",
    description: "Long-context chat completions",
    canonicalObjects: ["Model", "Completion"],
    capabilities: ["Chat Completion", "Long Context"],
  },
};

// ─── Browser-safe catalog shape consumed by the Operational Fabric view ──────
export interface WebConnectorCatalogEntry {
  id: string;
  name: string;
  domain: string;
  category: string;
  authType: "oauth" | "api_key";
  emoji: string;
  description: string;
  departments: Department[];
  industries: Industry[];
  canonicalObjects: string[];
  capabilities: string[];
  mcpTools?: string[];
  webhookSupport?: boolean;
  supportedEntities?: string[];
}

function displayName(id: string): string {
  return id
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function inferDomain(id: string): string {
  if (["salesforce", "hubspot", "pipedrive", "zoho-crm", "freshsales", "close"].includes(id)) {
    return "crm";
  }
  if (["zendesk", "intercom", "helpscout", "front", "freshdesk", "kustomer"].includes(id)) {
    return "support";
  }
  if (["slack", "microsoft-teams", "zoom", "twilio", "discord", "gmail", "outlook"].includes(id)) {
    return "communication";
  }
  if (["stripe", "quickbooks", "xero", "freshbooks", "chargebee", "paddle"].includes(id)) {
    return "finance";
  }
  return "productivity";
}

function toWebEntry([id, pres]: [
  string,
  (typeof CONNECTOR_PRESENTATION)[string],
]): WebConnectorCatalogEntry {
  return {
    id,
    name: displayName(id),
    domain: inferDomain(id),
    category: inferDomain(id),
    authType: "oauth",
    emoji: pres.emoji,
    description: pres.description,
    departments: [],
    industries: ["general"],
    canonicalObjects: pres.canonicalObjects,
    capabilities: pres.capabilities,
    mcpTools: pres.capabilities.map(
      (capability) => `${id}.${capability.toLowerCase().replaceAll(" ", "_")}`
    ),
    webhookSupport: true,
    supportedEntities: pres.canonicalObjects,
  };
}

/** Browser-safe snapshot used by the restored standalone Workbench. */
export const WEB_CONNECTOR_CATALOG: WebConnectorCatalogEntry[] =
  Object.entries(CONNECTOR_PRESENTATION).map(toWebEntry);

/** Serializable catalog (no class refs) — mirrors the backend response. */
export const WEB_SERIALIZABLE_CATALOG = WEB_CONNECTOR_CATALOG;

/** Accelerators (require connectors to activate). */
export const WEB_ACCELERATOR_CATALOG: AcceleratorCatalogEntry[] = [
  {
    id: "revenue-operations",
    name: "Revenue Operations",
    required_connector_ids: ["salesforce", "slack"],
  },
  {
    id: "customer-success",
    name: "Customer Success",
    required_connector_ids: ["hubspot", "zendesk"],
  },
  {
    id: "finance-operations",
    name: "Finance Operations",
    required_connector_ids: ["stripe", "quickbooks"],
  },
];

/** MCP servers available in the platform. */
export const WEB_MCP_SERVERS: McpServerEntry[] = [
  { id: "mcp-pool", name: "MCP Pool" },
  { id: "integration-management", name: "Integration Management MCP" },
];

/** MCP tools (each backed by a connector). */
export const WEB_MCP_TOOLS: McpToolEntry[] = [
  {
    id: "connectors.list",
    name: "List connectors",
    description: "Discover available integration capabilities.",
    required_connector_ids: [],
  },
  {
    id: "sync.status",
    name: "Sync status",
    description: "Inspect connector synchronization health.",
    required_connector_ids: [],
  },
];

/** Unique domains present in the catalog (for filtering). */
export const CONNECTOR_DOMAINS: string[] = Array.from(
  new Set(WEB_CONNECTOR_CATALOG.map((c) => c.domain))
).sort();

/** Unique categories present in the catalog (for filtering). */
export const CONNECTOR_CATEGORIES: string[] = Array.from(
  new Set(WEB_CONNECTOR_CATALOG.map((c) => c.category))
).sort();
