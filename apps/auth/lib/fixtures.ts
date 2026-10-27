import type {
  AccessContext,
  CrossAppUrls,
  GrantStatus,
  HealthStatus,
} from "@spineworkspace/one-access-ui";
import { HOST_CLIENTS } from "@spineworkspace/one-access-ui";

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

export type RedirectState = "safe" | "unknown" | "mismatched" | "blocked";

export interface ClientApp {
  id: string;
  name: string;
  clientId: string;
  host: string;
  redirectUris: string[];
  scopes: string[];
  environments: string[];
  status: "active" | "disabled" | "pending";
  trusted: boolean;
  lastActive: string;
  grants: number;
}

export const CLIENT_APPS: ClientApp[] = [
  {
    id: "cli_chatgpt",
    name: "ChatGPT Marketplace App",
    clientId: "oa_chatgpt_9f2k",
    host: "ChatGPT",
    redirectUris: ["https://chatgpt.com/connector/callback"],
    scopes: ["stripe.read", "openai.read", "hubspot.read"],
    environments: ["production"],
    status: "active",
    trusted: true,
    lastActive: "2 min ago",
    grants: 14,
  },
  {
    id: "cli_claude",
    name: "Claude Connector",
    clientId: "oa_claude_7x1m",
    host: "Claude",
    redirectUris: ["https://claude.ai/api/mcp/callback"],
    scopes: ["salesforce.read", "stripe.read"],
    environments: ["production", "staging"],
    status: "active",
    trusted: true,
    lastActive: "18 min ago",
    grants: 9,
  },
  {
    id: "cli_agent",
    name: "RevOps Agent Runtime",
    clientId: "oa_agent_3q8p",
    host: "Agent Runtime",
    redirectUris: ["https://agents.acme.com/auth/return"],
    scopes: ["hubspot.read", "hubspot.write"],
    environments: ["staging"],
    status: "pending",
    trusted: false,
    lastActive: "2 h ago",
    grants: 2,
  },
  {
    id: "cli_external",
    name: "External BI Tool",
    clientId: "oa_ext_5t6r",
    host: "External Application",
    redirectUris: ["https://bi.example.com/oauth"],
    scopes: ["snowflake.read"],
    environments: ["production"],
    status: "disabled",
    trusted: false,
    lastActive: "6 d ago",
    grants: 0,
  },
];

export interface Session {
  id: string;
  user: string;
  host: string;
  client: string;
  scopes: string[];
  issued: string;
  expires: string;
  status: "active" | "expired";
  ip: string;
}

export const SESSIONS: Session[] = [
  {
    id: "ses_01",
    user: "jane@acme.com",
    host: "ChatGPT",
    client: "ChatGPT Marketplace App",
    scopes: ["stripe.read", "openai.read"],
    issued: "09:42",
    expires: "17:42",
    status: "active",
    ip: "203.0.113.4",
  },
  {
    id: "ses_02",
    user: "jane@acme.com",
    host: "Claude",
    client: "Claude Connector",
    scopes: ["salesforce.read"],
    issued: "08:15",
    expires: "16:15",
    status: "active",
    ip: "203.0.113.4",
  },
  {
    id: "ses_03",
    user: "marco@acme.com",
    host: "Agent Runtime",
    client: "RevOps Agent Runtime",
    scopes: ["hubspot.read"],
    issued: "Yesterday",
    expires: "Expired",
    status: "expired",
    ip: "198.51.100.9",
  },
];

export interface ConsentRecord {
  id: string;
  user: string;
  client: string;
  scopes: string[];
  decision: "granted" | "denied";
  at: string;
}

export const CONSENTS: ConsentRecord[] = [
  {
    id: "con_01",
    user: "jane@acme.com",
    client: "ChatGPT Marketplace App",
    scopes: ["stripe.read", "openai.read", "hubspot.read"],
    decision: "granted",
    at: "Today 09:42",
  },
  {
    id: "con_02",
    user: "jane@acme.com",
    client: "Claude Connector",
    scopes: ["salesforce.read", "stripe.read"],
    decision: "granted",
    at: "Today 08:15",
  },
  {
    id: "con_03",
    user: "marco@acme.com",
    client: "External BI Tool",
    scopes: ["snowflake.read"],
    decision: "denied",
    at: "Mon 14:03",
  },
];

export interface ProviderConnection {
  id: string;
  provider: string;
  account: string;
  scopes: string[];
  health: HealthStatus;
  sharedWith: string[];
}

export const PROVIDERS: ProviderConnection[] = [
  {
    id: "prv_stripe",
    provider: "Stripe",
    account: "acct_acme_prod",
    scopes: ["read", "write"],
    health: "healthy",
    sharedWith: ["ChatGPT", "Claude"],
  },
  {
    id: "prv_openai",
    provider: "OpenAI",
    account: "org_acme",
    scopes: ["read"],
    health: "healthy",
    sharedWith: ["ChatGPT"],
  },
  {
    id: "prv_salesforce",
    provider: "Salesforce",
    account: "acme.salesforce.com",
    scopes: ["read"],
    health: "degraded",
    sharedWith: ["Claude"],
  },
  {
    id: "prv_hubspot",
    provider: "HubSpot",
    account: "acme.hubapi.com",
    scopes: ["read", "write"],
    health: "expired",
    sharedWith: [],
  },
];

export interface AuthGrant {
  id: string;
  subject: string;
  audience: string;
  connection: string;
  scopes: string[];
  purpose: string;
  status: GrantStatus;
  expires: string;
}

export const AUTH_GRANTS: AuthGrant[] = [
  {
    id: "gr_01",
    subject: "jane@acme.com",
    audience: "ChatGPT Marketplace App",
    connection: "Stripe",
    scopes: ["stripe.read"],
    purpose: "Read invoices in chat",
    status: "active",
    expires: "2026-08-09",
  },
  {
    id: "gr_02",
    subject: "jane@acme.com",
    audience: "Claude Connector",
    connection: "Salesforce",
    scopes: ["salesforce.read"],
    purpose: "Account summaries",
    status: "active",
    expires: "2026-08-05",
  },
  {
    id: "gr_03",
    subject: "marco@acme.com",
    audience: "RevOps Agent Runtime",
    connection: "HubSpot",
    scopes: ["hubspot.read", "hubspot.write"],
    purpose: "Deal sync automation",
    status: "pending-approval",
    expires: "—",
  },
  {
    id: "gr_04",
    subject: "jane@acme.com",
    audience: "External BI Tool",
    connection: "Snowflake",
    scopes: ["snowflake.read"],
    purpose: "Warehouse reporting",
    status: "revoked",
    expires: "—",
  },
];

export interface AuthActivity {
  id: string;
  kind: "login" | "consent" | "grant" | "revoke" | "deny" | "redirect-blocked" | "session";
  message: string;
  actor: string;
  at: string;
}

export const AUTH_ACTIVITY: AuthActivity[] = [
  {
    id: "ev_01",
    kind: "login",
    message: "Signed in via hosted portal",
    actor: "jane@acme.com",
    at: "09:42",
  },
  {
    id: "ev_02",
    kind: "consent",
    message: "Granted stripe.read, openai.read to ChatGPT Marketplace App",
    actor: "jane@acme.com",
    at: "09:42",
  },
  {
    id: "ev_03",
    kind: "grant",
    message: "Issued scoped grant for Stripe to ChatGPT",
    actor: "system",
    at: "09:42",
  },
  {
    id: "ev_04",
    kind: "redirect-blocked",
    message: "Blocked unregistered redirect URI for External BI Tool",
    actor: "system",
    at: "08:57",
  },
  {
    id: "ev_05",
    kind: "deny",
    message: "Denied snowflake.read consent for External BI Tool",
    actor: "marco@acme.com",
    at: "Mon 14:03",
  },
  {
    id: "ev_06",
    kind: "revoke",
    message: "Revoked Snowflake grant for External BI Tool",
    actor: "jane@acme.com",
    at: "Mon 13:48",
  },
];
