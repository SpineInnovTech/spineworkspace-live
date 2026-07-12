// IntegrateWise configuration constants
export const CONFIG = {
  appName: "IntegrateWise",
  apiUrl: process.env.NEXT_PUBLIC_API_URL || "https://gateway.integratewise.ai/api",
  version: "2.0.0",
};

export interface ToolDef {
  id: string;
  name: string;
  description: string;
  icon: string;
  connected: boolean;
  status?: string;
  envKeys?: string[];
}

export interface ToolSelection {
  ai: string[];
  messaging: string[];
  payments: string[];
  data: string[];
  platform: string[];
  [key: string]: string[];
}

export const TOOL_CATALOG: Record<string, ToolDef[]> = {
  ai: [
    { id: "openai", name: "OpenAI", description: "GPT models & assistants", icon: "Brain", connected: false },
    { id: "anthropic", name: "Anthropic", description: "Claude AI assistant", icon: "Bot", connected: false },
    { id: "google-ai", name: "Google AI", description: "Gemini & Vertex AI", icon: "Sparkles", connected: false },
  ],
  messaging: [
    { id: "slack", name: "Slack", description: "Team messaging", icon: "MessageSquare", connected: false },
    { id: "teams", name: "Microsoft Teams", description: "Team collaboration", icon: "Users", connected: false },
    { id: "discord", name: "Discord", description: "Community chat", icon: "MessageCircle", connected: false },
  ],
  payments: [
    { id: "stripe", name: "Stripe", description: "Payment processing", icon: "CreditCard", connected: false },
    { id: "paypal", name: "PayPal", description: "PayPal payments", icon: "Wallet", connected: false },
  ],
  data: [
    { id: "snowflake", name: "Snowflake", description: "Data warehouse", icon: "Database", connected: false },
    { id: "bigquery", name: "BigQuery", description: "Analytics warehouse", icon: "BarChart", connected: false },
  ],
  platform: [
    { id: "salesforce", name: "Salesforce", description: "CRM platform", icon: "Cloud", connected: false },
    { id: "hubspot", name: "HubSpot", description: "Marketing & CRM", icon: "Target", connected: false },
  ],
};

export function getSelectedTools(): ToolSelection | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem("integratewise-selected-tools");
    return raw ? (JSON.parse(raw) as ToolSelection) : null;
  } catch {
    return null;
  }
}

export function persistSelectedTools(selection: ToolSelection): void {
  if (typeof window === "undefined") return;
  localStorage.setItem("integratewise-selected-tools", JSON.stringify(selection));
}

export const INTEGRATION_CATEGORIES = [
  { id: "crm", label: "CRM", description: "Customer relationship management tools" },
  { id: "marketing", label: "Marketing", description: "Marketing automation and analytics" },
  { id: "sales", label: "Sales", description: "Sales enablement and pipeline tools" },
  { id: "support", label: "Support", description: "Customer support and helpdesk" },
  { id: "finance", label: "Finance", description: "Accounting and financial tools" },
  { id: "productivity", label: "Productivity", description: "Project management and collaboration" },
  { id: "communication", label: "Communication", description: "Email, chat, and meetings" },
  { id: "data", label: "Data", description: "Data warehouses and analytics" },
  { id: "developer", label: "Developer", description: "Dev tools and CI/CD" },
  { id: "security", label: "Security", description: "Identity and access management" },
];

export const INTEGRATION_TOOLS: Record<string, { id: string; name: string; category: string; description: string; icon: string; connected: boolean }[]> = {
  crm: [
    { id: "salesforce", name: "Salesforce", category: "crm", description: "World's #1 CRM", icon: "Cloud", connected: false },
    { id: "hubspot", name: "HubSpot", category: "crm", description: "Inbound marketing & sales", icon: "Target", connected: false },
    { id: "pipedrive", name: "Pipedrive", category: "crm", description: "Sales pipeline management", icon: "Pipeline", connected: false },
  ],
  marketing: [
    { id: "mailchimp", name: "Mailchimp", category: "marketing", description: "Email marketing", icon: "Mail", connected: false },
    { id: "marketo", name: "Marketo", category: "marketing", description: "Marketing automation", icon: "Zap", connected: false },
  ],
  sales: [
    { id: "outreach", name: "Outreach", category: "sales", description: "Sales engagement", icon: "Phone", connected: false },
    { id: "gong", name: "Gong", category: "sales", description: "Conversation intelligence", icon: "Mic", connected: false },
  ],
  support: [
    { id: "zendesk", name: "Zendesk", category: "support", description: "Customer support", icon: "Headphones", connected: false },
    { id: "intercom", name: "Intercom", category: "support", description: "Customer messaging", icon: "MessageCircle", connected: false },
  ],
  finance: [
    { id: "quickbooks", name: "QuickBooks", category: "finance", description: "Accounting software", icon: "Calculator", connected: false },
    { id: "stripe", name: "Stripe", category: "finance", description: "Payment processing", icon: "CreditCard", connected: false },
  ],
  productivity: [
    { id: "asana", name: "Asana", category: "productivity", description: "Project management", icon: "CheckSquare", connected: false },
    { id: "notion", name: "Notion", category: "productivity", description: "All-in-one workspace", icon: "Notebook", connected: false },
  ],
  communication: [
    { id: "slack", name: "Slack", category: "communication", description: "Team messaging", icon: "MessageSquare", connected: false },
    { id: "teams", name: "Microsoft Teams", category: "communication", description: "Team collaboration", icon: "Users", connected: false },
  ],
  data: [
    { id: "snowflake", name: "Snowflake", category: "data", description: "Data warehouse", icon: "Database", connected: false },
    { id: "bigquery", name: "BigQuery", category: "data", description: "Analytics warehouse", icon: "BarChart", connected: false },
  ],
  developer: [
    { id: "github", name: "GitHub", category: "developer", description: "Code hosting", icon: "Code", connected: false },
    { id: "jira", name: "Jira", category: "developer", description: "Issue tracking", icon: "Bug", connected: false },
  ],
  security: [
    { id: "okta", name: "Okta", category: "security", description: "Identity management", icon: "Shield", connected: false },
    { id: "auth0", name: "Auth0", category: "security", description: "Authentication platform", icon: "Lock", connected: false },
  ],
};

export default CONFIG;
