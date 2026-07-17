export interface IntegrationConnection {
  id: string;
  name: string;
  platform: string;
  category:
    | "AI"
    | "Development"
    | "CRM"
    | "Communication"
    | "Productivity"
    | "Operations"
    | "Finance"
    | "Marketing"
    | "Support"
    | "Sales";
  status: "connected" | "needs_auth" | "unavailable";
  health: number;
  lastSync?: string;
  capabilities: string[];
  requiredAction?: string;
}

export interface Capability {
  id: string;
  name: string;
  description: string;
  category:
    | "AI"
    | "Development"
    | "CRM"
    | "Communication"
    | "Productivity"
    | "Operations"
    | "Finance"
    | "Marketing"
    | "Support"
    | "Sales";
  status: "available" | "beta" | "planning" | "deprecated";
  capabilities: string[];
  requiredConnections: string[];
  requiresSetup?: boolean;
  setupInstructions?: string;
}

// Integration Center Data - Real connections from Hermes
export const INTEGRATIONS: IntegrationConnection[] = [
  {
    id: "gmail",
    name: "Gmail",
    platform: "Google",
    category: "Communication",
    status: "connected",
    health: 98,
    lastSync: "2 minutes ago",
    capabilities: ["Read emails", "Send emails"],
  },
  {
    id: "google-calendar",
    name: "Google Calendar",
    platform: "Google",
    category: "Productivity",
    status: "connected",
    health: 96,
    lastSync: "5 minutes ago",
    capabilities: ["List events", "Get event details"],
  },
  {
    id: "cloudflare-docs",
    name: "Cloudflare Docs",
    platform: "Cloudflare",
    category: "Development",
    status: "connected",
    health: 99,
    lastSync: "10 minutes ago",
    capabilities: ["Deploy workers", "Query docs"],
  },
  {
    id: "firecrawl",
    name: "Firecrawl",
    platform: "Firecrawl",
    category: "Development",
    status: "connected",
    health: 95,
    lastSync: "15 minutes ago",
    capabilities: ["Web scraping", "Content extraction"],
  },
  {
    id: "vercel",
    name: "Vercel",
    platform: "Vercel",
    category: "Development",
    status: "connected",
    health: 91,
    lastSync: "20 minutes ago",
    capabilities: ["Deploy apps", "Manage deployments"],
  },
  {
    id: "huggingface",
    name: "Hugging Face",
    platform: "Hugging Face",
    category: "AI",
    status: "connected",
    health: 88,
    lastSync: "30 minutes ago",
    capabilities: ["Model access", "Datasets"],
  },
  {
    id: "playwright",
    name: "Playwright",
    platform: "Playwright",
    category: "Development",
    status: "connected",
    health: 92,
    lastSync: "25 minutes ago",
    capabilities: ["Browser automation", "Testing"],
  },
  {
    id: "github",
    name: "GitHub",
    platform: "GitHub",
    category: "Development",
    status: "needs_auth",
    health: 0,
    capabilities: ["Query repos", "Read files"],
    requiredAction: "Connect GitHub account",
  },
  {
    id: "hubspot",
    name: "HubSpot",
    platform: "HubSpot",
    category: "CRM",
    status: "needs_auth",
    health: 0,
    capabilities: ["Contact management", "Deal tracking"],
    requiredAction: "Configure HubSpot OAuth",
  },
  {
    id: "stripe",
    name: "Stripe",
    platform: "Stripe",
    category: "Finance",
    status: "needs_auth",
    health: 0,
    capabilities: ["Payment processing", "Billing"],
    requiredAction: "Connect Stripe account",
  },
  {
    id: "notion",
    name: "Notion",
    platform: "Notion",
    category: "Productivity",
    status: "needs_auth",
    health: 0,
    capabilities: ["Page access", "Database queries"],
    requiredAction: "Browser authorization required",
  },
  {
    id: "supabase",
    name: "Supabase",
    platform: "Supabase",
    category: "Development",
    status: "needs_auth",
    health: 0,
    capabilities: ["Database access", "Auth"],
    requiredAction: "Configure connection string",
  },
  {
    id: "filesystem-integration",
    name: "Filesystem",
    platform: "Local",
    category: "Development",
    status: "connected",
    health: 85,
    lastSync: "1 hour ago",
    capabilities: ["File operations", "Path traversal"],
  },
  {
    id: "postgres-integration",
    name: "PostgreSQL",
    platform: "PostgreSQL",
    category: "Development",
    status: "unavailable",
    health: 0,
    capabilities: ["Query database"],
    requiredAction: "Service not listening on localhost",
  },
];

export const CAPABILITIES: Capability[] = [
  {
    id: "read-gmail",
    name: "Read Gmail",
    description: "Access and read email messages from Gmail accounts.",
    category: "Communication",
    status: "available",
    capabilities: ["Read emails", "Filter by sender", "Search messages"],
    requiredConnections: ["Gmail"],
    requiresSetup: false,
  },
  {
    id: "send-email",
    name: "Send Email",
    description: "Send emails through connected email providers (Gmail, Outlook).",
    category: "Communication",
    status: "available",
    capabilities: ["Send emails", "Send to multiple recipients", "Include attachments"],
    requiredConnections: ["Gmail"],
    requiresSetup: false,
  },
  {
    id: "read-calendar",
    name: "Read Calendar",
    description: "Access calendar events and schedule information.",
    category: "Productivity",
    status: "available",
    capabilities: ["List events", "Get event details", "Create schedules"],
    requiredConnections: ["Google Calendar"],
    requiresSetup: false,
  },
  {
    id: "deploy-cloudflare-worker",
    name: "Deploy Cloudflare Worker",
    description: "Deploy and manage Cloudflare Workers from code.",
    category: "Development",
    status: "available",
    capabilities: ["Create workers", "Deploy code", "Manage environments"],
    requiredConnections: ["Cloudflare"],
    requiresSetup: false,
  },
  {
    id: "query-github",
    name: "Query GitHub",
    description: "Search and retrieve GitHub repository information.",
    category: "Development",
    status: "available",
    capabilities: ["Search repos", "Read files", "Get issues/PRs"],
    requiredConnections: ["GitHub"],
    requiresSetup: false,
  },
  {
    id: "search-knowledge",
    name: "Search Knowledge",
    description: "Search across all integrated knowledge sources.",
    category: "Operations",
    status: "available",
    capabilities: ["Unified search", "Context aggregation", "Source filtering"],
    requiredConnections: ["Knowledge Bank", "Org Memory"],
    requiresSetup: false,
  },
  {
    id: "generate-customer-health",
    name: "Generate Customer Health",
    description: "Analyze customer data and generate health scores and insights.",
    category: "Operations",
    status: "available",
    capabilities: ["Calculate scores", "Identify risks", "Generate reports"],
    requiredConnections: ["CRM Data", "Usage Analytics"],
    requiresSetup: true,
    setupInstructions: "Connect CRM and configure usage metrics first",
  },
  {
    id: "run-marketing-campaign",
    name: "Run Marketing Campaign",
    description: "Execute marketing automation campaigns across channels.",
    category: "Marketing",
    status: "available",
    capabilities: ["Email campaigns", "Social media", "Analytics"],
    requiredConnections: ["Email Service", "Social Platforms"],
    requiresSetup: true,
    setupInstructions: "Configure email templates and social accounts",
  },
  {
    id: "execute-sales-workflow",
    name: "Execute Sales Workflow",
    description: "Automate sales processes like lead qualification and follow-up.",
    category: "Sales",
    status: "available",
    capabilities: ["Lead capture", "Lead scoring", "Automated outreach"],
    requiredConnections: ["CRM", "Email Service", "Calendar"],
    requiresSetup: true,
    setupInstructions: "Set up CRM integration and email templates",
  },
];

export const INTEGRATION_CATEGORIES = [
  { key: "Connected", count: 9, healthScore: 96 },
  { key: "Needs Authorization", count: 4, healthScore: 0 },
  { key: "Unavailable", count: 1, healthScore: 0 },
];

export const CAPABILITY_CATEGORIES = [
  { key: "AI", count: 1, healthScore: 88 },
  { key: "Development", count: 5, healthScore: 93 },
  { key: "CRM", count: 1, healthScore: 0 },
  { key: "Communication", count: 2, healthScore: 100 },
  { key: "Productivity", count: 3, healthScore: 96 },
  { key: "Operations", count: 2, healthScore: 85 },
  { key: "Marketing", count: 1, healthScore: 0 },
  { key: "Sales", count: 1, healthScore: 0 },
  { key: "Finance", count: 1, healthScore: 0 },
  { key: "Support", count: 0, healthScore: 0 },
];
