"use client";

import { useState, useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  Check,
  Loader2,
  Search,
  X,
  ExternalLink,
  RefreshCw,
  Zap,
  Globe,
  Network,
  ShieldCheck,
  Activity,
  Wifi,
  WifiOff,
  Filter,
  LayoutGrid,
  List,
  Share2,
  Copy,
  AlertTriangle,
  PauseCircle,
} from "lucide-react";
import {
  usePlatformConnectors,
  useConnectProvider,
  useDisconnectConnector,
  useTriggerSync,
  usePlatformHealth,
} from "@/lib/platform/hooks";
import { getConnectorLogo } from "@/lib/connectors/logos";
import type { PlatformConnector, ConnectorStatus } from "@/lib/platform/client";

// ── Connector catalog ─────────────────────────────────────────────────────────

type Category =
  | "All"
  | "CRM"
  | "Communication"
  | "Productivity"
  | "Finance"
  | "DevOps"
  | "Marketing"
  | "Data"
  | "AI"
  | "Infrastructure";

interface CatalogConnector {
  id: string;
  name: string;
  provider: string;
  description: string;
  category: Category;
  color: string;
  authType: "oauth2" | "api_key" | "webhook";
  features: string[];
  docsUrl: string;
  popular?: boolean;
  spineNative?: boolean;
  publishedToNetwork?: boolean;
}

const CATALOG: CatalogConnector[] = [
  // CRM
  {
    id: "hubspot",
    name: "HubSpot",
    provider: "HubSpot",
    description: "Contacts, deals, companies and tickets",
    category: "CRM",
    color: "#FF7A59",
    authType: "oauth2",
    features: ["Contacts", "Deals", "Companies", "Tickets", "Pipeline"],
    docsUrl: "https://developers.hubspot.com",
    popular: true,
    publishedToNetwork: true,
  },
  {
    id: "salesforce",
    name: "Salesforce",
    provider: "Salesforce",
    description: "CRM records, opportunities and cases",
    category: "CRM",
    color: "#00A1E0",
    authType: "oauth2",
    features: ["Leads", "Opportunities", "Accounts", "Cases"],
    docsUrl: "https://developer.salesforce.com",
    publishedToNetwork: true,
  },
  {
    id: "pipedrive",
    name: "Pipedrive",
    provider: "Pipedrive",
    description: "Deals, people and organizations",
    category: "CRM",
    color: "#2B2D42",
    authType: "api_key",
    features: ["Deals", "People", "Organizations", "Activities"],
    docsUrl: "https://developers.pipedrive.com",
  },
  {
    id: "attio",
    name: "Attio",
    provider: "Attio",
    description: "Modern CRM with relationship intelligence",
    category: "CRM",
    color: "#6C47FF",
    authType: "api_key",
    features: ["Records", "Lists", "Notes", "Tasks"],
    docsUrl: "https://developers.attio.com",
    spineNative: true,
  },
  {
    id: "zoho-crm",
    name: "Zoho CRM",
    provider: "Zoho",
    description: "Leads, accounts, deals and contacts",
    category: "CRM",
    color: "#E42527",
    authType: "oauth2",
    features: ["Leads", "Accounts", "Deals", "Contacts"],
    docsUrl: "https://www.zoho.com/crm/developer",
  },
  {
    id: "close",
    name: "Close",
    provider: "Close",
    description: "Leads, contacts, opportunities",
    category: "CRM",
    color: "#5CC05C",
    authType: "api_key",
    features: ["Leads", "Contacts", "Opportunities"],
    docsUrl: "https://developer.close.com",
  },

  // Communication
  {
    id: "slack",
    name: "Slack",
    provider: "Slack",
    description: "Messages, channels, and commands",
    category: "Communication",
    color: "#4A154B",
    authType: "oauth2",
    features: ["Messages", "Channels", "Commands", "Mentions"],
    docsUrl: "https://api.slack.com",
    popular: true,
    publishedToNetwork: true,
  },
  {
    id: "gmail",
    name: "Gmail",
    provider: "Google",
    description: "Email send, read, and manage",
    category: "Communication",
    color: "#EA4335",
    authType: "oauth2",
    features: ["Read", "Send", "Labels", "Threads"],
    docsUrl: "https://developers.google.com/gmail",
    popular: true,
    publishedToNetwork: true,
  },
  {
    id: "discord",
    name: "Discord",
    provider: "Discord",
    description: "Server messages and interactions",
    category: "Communication",
    color: "#5865F2",
    authType: "oauth2",
    features: ["Messages", "Guilds", "Interactions"],
    docsUrl: "https://discord.com/developers",
  },
  {
    id: "teams",
    name: "Microsoft Teams",
    provider: "Microsoft",
    description: "Teams messages and meetings",
    category: "Communication",
    color: "#6264A7",
    authType: "oauth2",
    features: ["Messages", "Channels", "Meetings"],
    docsUrl: "https://learn.microsoft.com/en-us/graph",
  },
  {
    id: "intercom",
    name: "Intercom",
    provider: "Intercom",
    description: "Customer conversations and support",
    category: "Communication",
    color: "#1F8EED",
    authType: "oauth2",
    features: ["Conversations", "Users", "Companies", "Events"],
    docsUrl: "https://developers.intercom.com",
    publishedToNetwork: true,
  },
  {
    id: "zendesk",
    name: "Zendesk",
    provider: "Zendesk",
    description: "Tickets, users and organizations",
    category: "Communication",
    color: "#03363D",
    authType: "oauth2",
    features: ["Tickets", "Users", "Organizations"],
    docsUrl: "https://developer.zendesk.com",
  },
  {
    id: "helpscout",
    name: "Help Scout",
    provider: "Help Scout",
    description: "Conversations, customers, mailboxes",
    category: "Communication",
    color: "#1292EE",
    authType: "oauth2",
    features: ["Conversations", "Customers", "Mailboxes"],
    docsUrl: "https://developer.helpscout.com",
  },
  {
    id: "front",
    name: "Front",
    provider: "Front",
    description: "Conversations, inboxes, teammates",
    category: "Communication",
    color: "#FA3B1B",
    authType: "oauth2",
    features: ["Conversations", "Inboxes", "Teammates"],
    docsUrl: "https://dev.frontapp.com",
  },
  {
    id: "twilio",
    name: "Twilio",
    provider: "Twilio",
    description: "SMS, voice, and messaging",
    category: "Communication",
    color: "#F22F46",
    authType: "api_key",
    features: ["SMS", "Voice", "Messaging", "Verify"],
    docsUrl: "https://www.twilio.com/docs",
  },
  {
    id: "zoom",
    name: "Zoom",
    provider: "Zoom",
    description: "Meetings, webinars and recordings",
    category: "Communication",
    color: "#2D8CFF",
    authType: "oauth2",
    features: ["Meetings", "Webinars", "Recordings"],
    docsUrl: "https://marketplace.zoom.us/docs/api-reference",
  },

  // Productivity
  {
    id: "notion",
    name: "Notion",
    provider: "Notion",
    description: "Pages, databases and knowledge",
    category: "Productivity",
    color: "#191919",
    authType: "oauth2",
    features: ["Pages", "Databases", "Comments", "Search"],
    docsUrl: "https://developers.notion.com",
    popular: true,
  },
  {
    id: "google-calendar",
    name: "Google Calendar",
    provider: "Google",
    description: "Events, schedules and availability",
    category: "Productivity",
    color: "#4285F4",
    authType: "oauth2",
    features: ["Events", "Calendars", "RSVP", "Availability"],
    docsUrl: "https://developers.google.com/calendar",
    publishedToNetwork: true,
  },
  {
    id: "linear",
    name: "Linear",
    provider: "Linear",
    description: "Issues, projects and cycles",
    category: "Productivity",
    color: "#5E6AD2",
    authType: "api_key",
    features: ["Issues", "Projects", "Cycles", "Roadmaps"],
    docsUrl: "https://developers.linear.app",
    spineNative: true,
  },
  {
    id: "asana",
    name: "Asana",
    provider: "Asana",
    description: "Tasks, projects and portfolios",
    category: "Productivity",
    color: "#FC636B",
    authType: "oauth2",
    features: ["Tasks", "Projects", "Portfolios"],
    docsUrl: "https://developers.asana.com",
  },
  {
    id: "todoist",
    name: "Todoist",
    provider: "Doist",
    description: "Tasks, labels and projects",
    category: "Productivity",
    color: "#DB4035",
    authType: "oauth2",
    features: ["Tasks", "Projects", "Labels"],
    docsUrl: "https://developer.todoist.com",
  },
  {
    id: "google-drive",
    name: "Google Drive",
    provider: "Google",
    description: "Files, folders and documents",
    category: "Productivity",
    color: "#34A853",
    authType: "oauth2",
    features: ["Files", "Folders", "Sharing", "Search"],
    docsUrl: "https://developers.google.com/drive",
  },
  {
    id: "coda",
    name: "Coda",
    provider: "Coda",
    description: "Docs, tables and automations",
    category: "Productivity",
    color: "#F46A54",
    authType: "api_key",
    features: ["Docs", "Tables", "Rows", "Automations"],
    docsUrl: "https://coda.io/developers",
    spineNative: true,
  },
  {
    id: "clickup",
    name: "ClickUp",
    provider: "ClickUp",
    description: "Tasks, docs, goals and spaces",
    category: "Productivity",
    color: "#7B68EE",
    authType: "api_key",
    features: ["Tasks", "Docs", "Goals", "Spaces"],
    docsUrl: "https://clickup.com/api",
  },
  {
    id: "trello",
    name: "Trello",
    provider: "Atlassian",
    description: "Boards, lists and cards",
    category: "Productivity",
    color: "#0052CC",
    authType: "oauth2",
    features: ["Boards", "Lists", "Cards"],
    docsUrl: "https://developer.atlassian.com/cloud/trello",
  },
  {
    id: "confluence",
    name: "Confluence",
    provider: "Atlassian",
    description: "Pages, spaces and templates",
    category: "Productivity",
    color: "#0052CC",
    authType: "oauth2",
    features: ["Pages", "Spaces", "Templates"],
    docsUrl: "https://developer.atlassian.com/cloud/confluence",
  },
  {
    id: "dropbox",
    name: "Dropbox",
    provider: "Dropbox",
    description: "Files, folders and sharing",
    category: "Productivity",
    color: "#0061FF",
    authType: "oauth2",
    features: ["Files", "Folders", "Sharing"],
    docsUrl: "https://www.dropbox.com/developers",
  },
  {
    id: "box",
    name: "Box",
    provider: "Box",
    description: "Files, folders and collaboration",
    category: "Productivity",
    color: "#0061D5",
    authType: "oauth2",
    features: ["Files", "Folders", "Collaboration"],
    docsUrl: "https://developer.box.com",
  },

  // Finance
  {
    id: "stripe",
    name: "Stripe",
    provider: "Stripe",
    description: "Payments, subscriptions and invoices",
    category: "Finance",
    color: "#635BFF",
    authType: "api_key",
    features: ["Payments", "Subscriptions", "Invoices", "Customers"],
    docsUrl: "https://stripe.com/docs/api",
    popular: true,
    publishedToNetwork: true,
  },
  {
    id: "quickbooks",
    name: "QuickBooks",
    provider: "Intuit",
    description: "Accounting, invoices and expenses",
    category: "Finance",
    color: "#2CA01C",
    authType: "oauth2",
    features: ["Invoices", "Expenses", "Reports", "Customers"],
    docsUrl: "https://developer.intuit.com",
  },
  {
    id: "xero",
    name: "Xero",
    provider: "Xero",
    description: "Accounting and payroll",
    category: "Finance",
    color: "#13B5EA",
    authType: "oauth2",
    features: ["Invoices", "Contacts", "Bank Feeds", "Payroll"],
    docsUrl: "https://developer.xero.com",
  },
  {
    id: "chargebee",
    name: "Chargebee",
    provider: "Chargebee",
    description: "Subscription billing and revenue ops",
    category: "Finance",
    color: "#FF6B2B",
    authType: "api_key",
    features: ["Subscriptions", "Invoices", "Customers", "Plans"],
    docsUrl: "https://apidocs.chargebee.com",
  },

  // DevOps
  {
    id: "github",
    name: "GitHub",
    provider: "GitHub",
    description: "Repos, issues, PRs and CI",
    category: "DevOps",
    color: "#24292F",
    authType: "oauth2",
    features: ["Repos", "Issues", "PRs", "Deployments"],
    docsUrl: "https://docs.github.com/en/rest",
    popular: true,
    publishedToNetwork: true,
  },
  {
    id: "vercel",
    name: "Vercel",
    provider: "Vercel",
    description: "Deployments, projects and domains",
    category: "DevOps",
    color: "#000000",
    authType: "api_key",
    features: ["Deployments", "Projects", "Domains", "Logs"],
    docsUrl: "https://vercel.com/docs/rest-api",
    spineNative: true,
  },
  {
    id: "jira",
    name: "Jira",
    provider: "Atlassian",
    description: "Issues, sprints and epics",
    category: "DevOps",
    color: "#0052CC",
    authType: "oauth2",
    features: ["Issues", "Sprints", "Epics", "Boards"],
    docsUrl: "https://developer.atlassian.com/cloud/jira",
  },
  {
    id: "pagerduty",
    name: "PagerDuty",
    provider: "PagerDuty",
    description: "Incidents, alerts and on-call",
    category: "DevOps",
    color: "#06AC38",
    authType: "api_key",
    features: ["Incidents", "Alerts", "Services", "On-Call"],
    docsUrl: "https://developer.pagerduty.com",
  },
  {
    id: "sentry",
    name: "Sentry",
    provider: "Sentry",
    description: "Errors, performance and sessions",
    category: "DevOps",
    color: "#362D59",
    authType: "api_key",
    features: ["Errors", "Performance", "Sessions", "Releases"],
    docsUrl: "https://docs.sentry.io/api",
    spineNative: false,
  },
  {
    id: "gitlab",
    name: "GitLab",
    provider: "GitLab",
    description: "Repos, CI/CD and merge requests",
    category: "DevOps",
    color: "#FC6D26",
    authType: "oauth2",
    features: ["Repos", "CI/CD", "Merge Requests"],
    docsUrl: "https://docs.gitlab.com/ee/api",
  },
  {
    id: "datadog",
    name: "Datadog",
    provider: "Datadog",
    description: "Metrics, logs and APM",
    category: "DevOps",
    color: "#632CA6",
    authType: "api_key",
    features: ["Metrics", "Logs", "APM", "Alerts"],
    docsUrl: "https://docs.datadoghq.com/api",
  },

  // Marketing
  {
    id: "apollo",
    name: "Apollo.io",
    provider: "Apollo",
    description: "Prospecting, sequences and enrichment",
    category: "Marketing",
    color: "#FF6B35",
    authType: "api_key",
    features: ["Contacts", "Sequences", "Enrichment", "Lists"],
    docsUrl: "https://apolloio.github.io/apollo-api-docs",
    spineNative: true,
  },
  {
    id: "mailchimp",
    name: "Mailchimp",
    provider: "Mailchimp",
    description: "Campaigns, lists and automation",
    category: "Marketing",
    color: "#FFE01B",
    authType: "api_key",
    features: ["Campaigns", "Lists", "Automation", "Reports"],
    docsUrl: "https://mailchimp.com/developer",
  },
  {
    id: "sendgrid",
    name: "SendGrid",
    provider: "Twilio",
    description: "Email delivery and analytics",
    category: "Marketing",
    color: "#1A82E2",
    authType: "api_key",
    features: ["Send", "Templates", "Stats", "Suppressions"],
    docsUrl: "https://docs.sendgrid.com",
  },
  {
    id: "mixpanel",
    name: "Mixpanel",
    provider: "Mixpanel",
    description: "Product analytics and cohorts",
    category: "Marketing",
    color: "#7856FF",
    authType: "api_key",
    features: ["Events", "Users", "Funnels", "Cohorts"],
    docsUrl: "https://developer.mixpanel.com",
  },
  {
    id: "amplitude",
    name: "Amplitude",
    provider: "Amplitude",
    description: "Product analytics and experiments",
    category: "Marketing",
    color: "#1954A0",
    authType: "api_key",
    features: ["Events", "Users", "Funnels", "Experiments"],
    docsUrl: "https://www.docs.developers.amplitude.com",
  },
  {
    id: "segment",
    name: "Segment",
    provider: "Twilio",
    description: "Customer data platform",
    category: "Marketing",
    color: "#52BD95",
    authType: "api_key",
    features: ["Tracks", "Identifies", "Sources", "Destinations"],
    docsUrl: "https://segment.com/docs/connections/sources/catalog",
  },
  {
    id: "klaviyo",
    name: "Klaviyo",
    provider: "Klaviyo",
    description: "Email, SMS and loyalty for ecommerce",
    category: "Marketing",
    color: "#000000",
    authType: "api_key",
    features: ["Campaigns", "Flows", "Lists", "Profiles"],
    docsUrl: "https://developers.klaviyo.com",
  },

  // Data
  {
    id: "postgres",
    name: "PostgreSQL",
    provider: "PostgreSQL",
    description: "SQL database queries and writes",
    category: "Data",
    color: "#336791",
    authType: "api_key",
    features: ["Query", "Write", "Schema", "Functions"],
    docsUrl: "https://www.postgresql.org/docs",
    spineNative: true,
  },
  {
    id: "snowflake",
    name: "Snowflake",
    provider: "Snowflake",
    description: "Cloud data warehouse",
    category: "Data",
    color: "#29B5E8",
    authType: "api_key",
    features: ["Query", "Warehouses", "Schemas", "Tasks"],
    docsUrl: "https://docs.snowflake.com",
  },
  {
    id: "bigquery",
    name: "BigQuery",
    provider: "Google",
    description: "Analytics data warehouse",
    category: "Data",
    color: "#669DF6",
    authType: "oauth2",
    features: ["Query", "Jobs", "Tables", "Datasets"],
    docsUrl: "https://cloud.google.com/bigquery/docs",
  },
  {
    id: "airtable",
    name: "Airtable",
    provider: "Airtable",
    description: "Bases, tables and records",
    category: "Data",
    color: "#FFBF00",
    authType: "api_key",
    features: ["Records", "Tables", "Views", "Automations"],
    docsUrl: "https://airtable.com/developers",
  },
  {
    id: "mongodb",
    name: "MongoDB",
    provider: "MongoDB",
    description: "Document database and Atlas",
    category: "Data",
    color: "#00ED64",
    authType: "api_key",
    features: ["Collections", "Documents", "Indexes", "Atlas"],
    docsUrl: "https://www.mongodb.com/docs/atlas",
  },

  // AI
  {
    id: "openai",
    name: "OpenAI",
    provider: "OpenAI",
    description: "GPT models, embeddings and fine-tuning",
    category: "AI",
    color: "#10A37F",
    authType: "api_key",
    features: ["Chat", "Embeddings", "Images", "Fine-tune"],
    docsUrl: "https://platform.openai.com/docs",
    spineNative: true,
  },
  {
    id: "anthropic",
    name: "Anthropic",
    provider: "Anthropic",
    description: "Claude models and constitutional AI",
    category: "AI",
    color: "#D4A574",
    authType: "api_key",
    features: ["Messages", "Vision", "Tool Use", "Streaming"],
    docsUrl: "https://docs.anthropic.com",
    spineNative: true,
    publishedToNetwork: true,
  },
  {
    id: "huggingface",
    name: "Hugging Face",
    provider: "Hugging Face",
    description: "Models, datasets and spaces",
    category: "AI",
    color: "#FFD21E",
    authType: "api_key",
    features: ["Inference", "Models", "Datasets", "Spaces"],
    docsUrl: "https://huggingface.co/docs/api-inference",
  },
  {
    id: "perplexity",
    name: "Perplexity",
    provider: "Perplexity AI",
    description: "AI search and research",
    category: "AI",
    color: "#1FB8CD",
    authType: "api_key",
    features: ["Search", "Research", "Citations"],
    docsUrl: "https://docs.perplexity.ai",
    spineNative: true,
  },
  {
    id: "mistral",
    name: "Mistral AI",
    provider: "Mistral",
    description: "Open-source frontier models",
    category: "AI",
    color: "#FF7000",
    authType: "api_key",
    features: ["Chat", "Embeddings", "Code", "Streaming"],
    docsUrl: "https://docs.mistral.ai",
  },
  {
    id: "cohere",
    name: "Cohere",
    provider: "Cohere",
    description: "Language AI for enterprise",
    category: "AI",
    color: "#D18EE2",
    authType: "api_key",
    features: ["Generate", "Embed", "Classify", "Rerank"],
    docsUrl: "https://docs.cohere.com",
  },

  // Infrastructure
  {
    id: "cloudflare",
    name: "Cloudflare",
    provider: "Cloudflare",
    description: "Workers, KV, D1 and R2 storage",
    category: "Infrastructure",
    color: "#F48120",
    authType: "api_key",
    features: ["Workers", "KV", "D1", "R2", "Pages"],
    docsUrl: "https://developers.cloudflare.com",
    spineNative: true,
  },
  {
    id: "aws",
    name: "AWS",
    provider: "Amazon",
    description: "S3, Lambda, SQS and more",
    category: "Infrastructure",
    color: "#FF9900",
    authType: "api_key",
    features: ["S3", "Lambda", "SQS", "DynamoDB"],
    docsUrl: "https://docs.aws.amazon.com",
  },
  {
    id: "supabase",
    name: "Supabase",
    provider: "Supabase",
    description: "Postgres, Auth, Storage and Realtime",
    category: "Infrastructure",
    color: "#3ECF8E",
    authType: "api_key",
    features: ["Postgres", "Auth", "Storage", "Realtime"],
    docsUrl: "https://supabase.com/docs",
    spineNative: true,
  },
  {
    id: "neon",
    name: "Neon",
    provider: "Neon",
    description: "Serverless Postgres with branching",
    category: "Infrastructure",
    color: "#00E59B",
    authType: "api_key",
    features: ["Postgres", "Branches", "Compute", "Pooling"],
    docsUrl: "https://neon.tech/docs",
    spineNative: true,
  },
  {
    id: "upstash",
    name: "Upstash Redis",
    provider: "Upstash",
    description: "Serverless Redis for edge",
    category: "Infrastructure",
    color: "#00E9A3",
    authType: "api_key",
    features: ["Redis", "Kafka", "QStash", "Search"],
    docsUrl: "https://docs.upstash.com",
    spineNative: true,
  },
  {
    id: "n8n",
    name: "n8n",
    provider: "n8n",
    description: "Workflow automation and integrations",
    category: "Infrastructure",
    color: "#EA4B71",
    authType: "api_key",
    features: ["Workflows", "Triggers", "Actions", "Webhooks"],
    docsUrl: "https://docs.n8n.io",
    spineNative: true,
  },
  {
    id: "zapier",
    name: "Zapier",
    provider: "Zapier",
    description: "5000+ app automations",
    category: "Infrastructure",
    color: "#FF4A00",
    authType: "api_key",
    features: ["Triggers", "Actions", "Zaps", "Webhooks"],
    docsUrl: "https://zapier.com/developer",
  },
  {
    id: "make",
    name: "Make",
    provider: "Make",
    description: "No-code workflow automation",
    category: "Infrastructure",
    color: "#6D00CC",
    authType: "api_key",
    features: ["Scenarios", "Modules", "Webhooks", "Connections"],
    docsUrl: "https://www.make.com/en/api-documentation",
  },
];

const CATEGORIES: Category[] = [
  "All",
  "CRM",
  "Communication",
  "Productivity",
  "Finance",
  "DevOps",
  "Marketing",
  "Data",
  "AI",
  "Infrastructure",
];

const CATEGORY_COUNTS = CATEGORIES.reduce(
  (acc, cat) => {
    acc[cat] = cat === "All" ? CATALOG.length : CATALOG.filter((c) => c.category === cat).length;
    return acc;
  },
  {} as Record<Category, number>
);

// ── Status helpers ─────────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<ConnectorStatus, { label: string; color: string; dot: string }> = {
  connected: { label: "Connected", color: "text-emerald-500", dot: "bg-emerald-500" },
  healthy: { label: "Healthy", color: "text-emerald-500", dot: "bg-emerald-500" },
  syncing_creamy: { label: "Full sync", color: "text-blue-500", dot: "bg-blue-500 animate-pulse" },
  syncing_delta: { label: "Delta sync", color: "text-blue-500", dot: "bg-blue-500 animate-pulse" },
  syncing_full: { label: "Full sync", color: "text-blue-500", dot: "bg-blue-500 animate-pulse" },
  initializing: { label: "Starting", color: "text-amber-500", dot: "bg-amber-500 animate-pulse" },
  degraded: { label: "Degraded", color: "text-amber-500", dot: "bg-amber-500" },
  reauth_required: { label: "Re-auth", color: "text-amber-500", dot: "bg-amber-500" },
  paused: { label: "Paused", color: "text-muted-foreground", dot: "bg-muted-foreground" },
  pending_auth: { label: "Auth needed", color: "text-amber-500", dot: "bg-amber-500" },
  failed: { label: "Failed", color: "text-red-500", dot: "bg-red-500" },
  error: { label: "Error", color: "text-red-500", dot: "bg-red-500" },
  disconnected: {
    label: "Disconnected",
    color: "text-muted-foreground",
    dot: "bg-muted-foreground",
  },
};

const LIVE_STATUSES: ConnectorStatus[] = [
  "connected",
  "healthy",
  "syncing_creamy",
  "syncing_delta",
  "syncing_full",
];

// ── ConnectorLogo ──────────────────────────────────────────────────────────────

function ConnectorLogo({
  connector,
  size = "md",
}: {
  connector: CatalogConnector;
  size?: "sm" | "md" | "lg";
}) {
  const sizeMap = { sm: 32, md: 40, lg: 48 };
  const px = sizeMap[size];
  const logo = getConnectorLogo(connector.id, true);

  if (logo) {
    return (
      <div
        className={cn(
          "flex-shrink-0 flex items-center justify-center rounded-lg p-1.5 bg-muted/30 border border-border/40",
          size === "sm" && "h-8 w-8",
          size === "md" && "h-10 w-10",
          size === "lg" && "h-12 w-12"
        )}
      >
        <img
          src={logo.src}
          alt={logo.alt}
          width={px - 12}
          height={px - 12}
          className="object-contain"
          crossOrigin="anonymous"
          onError={(e) => {
            // Fallback to branded initial if CDN fails
            const el = e.currentTarget;
            el.style.display = "none";
            const parent = el.parentElement;
            if (parent) {
              parent.style.backgroundColor = connector.color;
              parent.style.border = "none";
              parent.classList.add("text-white", "font-bold", "text-xs");
              parent.textContent = connector.name.slice(0, 2).toUpperCase();
            }
          }}
        />
      </div>
    );
  }

  // Fallback: branded color block with initials
  return (
    <div
      className={cn(
        "flex-shrink-0 flex items-center justify-center rounded-lg font-bold text-white",
        size === "sm" && "h-8 w-8 text-xs",
        size === "md" && "h-10 w-10 text-sm",
        size === "lg" && "h-12 w-12 text-base"
      )}
      style={{ backgroundColor: connector.color }}
    >
      {connector.name.slice(0, 2).toUpperCase()}
    </div>
  );
}

// ── StatusPill ────────────────────────────────────────────────────────────────

function StatusPill({ platformConnector }: { platformConnector?: PlatformConnector }) {
  if (!platformConnector) return null;
  const cfg = STATUS_CONFIG[platformConnector.status] || STATUS_CONFIG.disconnected;
  const isLive = LIVE_STATUSES.includes(platformConnector.status);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold border",
        isLive
          ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500"
          : "bg-amber-500/10 border-amber-500/20 text-amber-500"
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", cfg.dot)} />
      {cfg.label}
    </span>
  );
}

// ── ConnectorCard ─────────────────────────────────────────────────────────────

function ConnectorCard({
  connector,
  platformConnector,
  onConnect,
  onDisconnect,
  onSync,
  connecting,
  syncing,
  view,
}: {
  connector: CatalogConnector;
  platformConnector?: PlatformConnector;
  onConnect: (id: string) => void;
  onDisconnect: (connectorId: string, provider: string) => void;
  onSync: (provider: string, connectorId: string) => void;
  connecting: string | null;
  syncing: string | null;
  view: "grid" | "list";
}) {
  const isConnecting = connecting === connector.id;
  const isSyncing = platformConnector ? syncing === platformConnector.id : false;
  const isConnected = !!platformConnector && LIVE_STATUSES.includes(platformConnector.status);
  const needsReauth =
    platformConnector?.status === "reauth_required" || platformConnector?.status === "pending_auth";

  if (view === "list") {
    return (
      <div
        className={cn(
          "flex items-center gap-4 px-4 py-3 border border-border/50 rounded-lg transition-colors hover:bg-muted/20",
          isConnected && "border-primary/20 bg-primary/[0.02]",
          needsReauth && "border-amber-500/20"
        )}
      >
        <ConnectorLogo connector={connector} size="sm" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-sm text-foreground">{connector.name}</span>
            <StatusPill platformConnector={platformConnector} />
            {connector.spineNative && (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary border border-primary/20">
                <Zap className="h-2.5 w-2.5" />
                Spine
              </span>
            )}
            {connector.publishedToNetwork && (
              <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-500 border border-cyan-500/20">
                <Network className="h-2.5 w-2.5" />
                Network
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground truncate mt-0.5">{connector.description}</p>
        </div>
        <div className="hidden sm:flex items-center gap-1 flex-shrink-0">
          {connector.features.slice(0, 3).map((f) => (
            <Badge key={f} variant="secondary" className="text-[10px] px-1.5 py-0">
              {f}
            </Badge>
          ))}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {isConnected ? (
            <>
              {platformConnector && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 w-7 p-0"
                  title="Sync now"
                  onClick={() => onSync(connector.id, platformConnector.id)}
                  disabled={isSyncing}
                >
                  <RefreshCw className={cn("h-3 w-3", isSyncing && "animate-spin")} />
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                className="h-7 text-xs"
                onClick={() =>
                  platformConnector && onDisconnect(platformConnector.id, connector.id)
                }
                disabled={isConnecting}
              >
                {isConnecting ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <X className="h-3 w-3" />
                )}
                <span className="ml-1 hidden sm:inline">Disconnect</span>
              </Button>
            </>
          ) : (
            <Button
              size="sm"
              className="h-7 text-xs"
              onClick={() => onConnect(connector.id)}
              disabled={isConnecting}
            >
              {isConnecting ? <Loader2 className="h-3 w-3 animate-spin" /> : null}
              {needsReauth ? "Re-auth" : "Connect"}
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "group relative flex flex-col border border-border/50 rounded-xl p-4 transition-all duration-150 hover:border-border hover:shadow-sm hover:bg-muted/20",
        isConnected && "border-primary/30 bg-primary/[0.02] shadow-sm",
        needsReauth && "border-amber-500/30"
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <ConnectorLogo connector={connector} />
        <div className="flex flex-col items-end gap-1">
          <StatusPill platformConnector={platformConnector} />
          {connector.popular && !isConnected && (
            <span className="text-[10px] font-medium text-muted-foreground">Popular</span>
          )}
        </div>
      </div>

      {/* Name + badges */}
      <div className="flex items-center gap-1.5 flex-wrap mb-1">
        <h3 className="text-sm font-semibold text-foreground">{connector.name}</h3>
        {connector.spineNative && (
          <span className="inline-flex items-center gap-0.5 rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary border border-primary/20">
            <Zap className="h-2.5 w-2.5" />
            Spine
          </span>
        )}
        {connector.publishedToNetwork && (
          <span className="inline-flex items-center gap-0.5 rounded-full bg-cyan-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-500 border border-cyan-500/20">
            <Network className="h-2.5 w-2.5" />
            Network
          </span>
        )}
      </div>

      <p className="text-xs text-muted-foreground leading-relaxed mb-3 flex-1">
        {connector.description}
      </p>

      {/* Platform live data */}
      {platformConnector?.recordCount !== undefined && (
        <div className="flex items-center gap-1.5 mb-3">
          <Activity className="h-3 w-3 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">
            {platformConnector.recordCount.toLocaleString()} records
          </span>
          {platformConnector.lastSyncAt && (
            <>
              <span className="text-muted-foreground/40">·</span>
              <span className="text-xs text-muted-foreground">
                synced {new Date(platformConnector.lastSyncAt).toLocaleDateString()}
              </span>
            </>
          )}
        </div>
      )}

      {/* Features */}
      <div className="flex flex-wrap gap-1 mb-4">
        {connector.features.slice(0, 4).map((f) => (
          <Badge key={f} variant="secondary" className="text-[10px] px-1.5 py-0">
            {f}
          </Badge>
        ))}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        {isConnected ? (
          <>
            <Button
              variant="outline"
              size="sm"
              className="flex-1 h-8 text-xs bg-transparent"
              onClick={() => platformConnector && onDisconnect(platformConnector.id, connector.id)}
              disabled={isConnecting}
            >
              {isConnecting ? (
                <Loader2 className="mr-1.5 h-3 w-3 animate-spin" />
              ) : (
                <Check className="mr-1.5 h-3 w-3 text-emerald-500" />
              )}
              Connected
            </Button>
            {platformConnector && (
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                title="Sync now"
                onClick={() => onSync(connector.id, platformConnector.id)}
                disabled={isSyncing}
              >
                <RefreshCw className={cn("h-3.5 w-3.5", isSyncing && "animate-spin")} />
              </Button>
            )}
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0" asChild>
              <a href={connector.docsUrl} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </Button>
          </>
        ) : needsReauth ? (
          <Button
            size="sm"
            className="w-full h-8 text-xs bg-amber-600 hover:bg-amber-700 text-white border-0"
            onClick={() => onConnect(connector.id)}
            disabled={isConnecting}
          >
            {isConnecting ? (
              <Loader2 className="mr-1.5 h-3 w-3 animate-spin" />
            ) : (
              <AlertTriangle className="mr-1.5 h-3 w-3" />
            )}
            Re-authenticate
          </Button>
        ) : (
          <Button
            size="sm"
            className="w-full h-8 text-xs"
            onClick={() => onConnect(connector.id)}
            disabled={isConnecting}
          >
            {isConnecting && <Loader2 className="mr-1.5 h-3 w-3 animate-spin" />}
            Connect
          </Button>
        )}
      </div>
    </div>
  );
}

// ── Publish-to-Network panel ──────────────────────────────────────────────────

function PublishPanel({ onClose }: { onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  const mcpUrl = "https://mcp.integratewise.ai/pool";

  const copy = () => {
    navigator.clipboard.writeText(mcpUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const anthropicLogo = getConnectorLogo("anthropic", true);
  const openaiLogo = getConnectorLogo("openai", true);
  const perplexityLogo = getConnectorLogo("perplexity", true);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-lg mx-4 rounded-2xl border border-border bg-card shadow-2xl p-6">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
        <div className="flex items-center gap-3 mb-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10 border border-cyan-500/20">
            <Network className="h-5 w-5 text-cyan-500" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-foreground">Publish IW-Spine-Network</h2>
            <p className="text-xs text-muted-foreground">
              Share your connector pool with any AI runtime
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-lg border border-border/50 bg-muted/30 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-foreground uppercase tracking-wider">
                MCP Pool URL
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-500">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live
              </span>
            </div>
            <div className="flex items-center gap-2">
              <code className="flex-1 rounded-md border border-border bg-background px-3 py-2 text-xs font-mono text-foreground truncate">
                {mcpUrl}
              </code>
              <Button
                variant="outline"
                size="sm"
                className="h-8 w-8 p-0 flex-shrink-0 bg-transparent"
                onClick={copy}
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Claude MCP", logo: anthropicLogo, color: "#D4A574", status: "Ready" },
              { label: "ChatGPT Tools", logo: openaiLogo, color: "#10A37F", status: "Ready" },
              { label: "Perplexity", logo: perplexityLogo, color: "#1FB8CD", status: "Beta" },
            ].map((runtime) => (
              <div
                key={runtime.label}
                className="flex flex-col items-center gap-2 rounded-lg border border-border/50 bg-muted/20 p-3"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted/40 border border-border/40 p-1">
                  {runtime.logo ? (
                    <img
                      src={runtime.logo.src}
                      alt={runtime.logo.alt}
                      width={20}
                      height={20}
                      className="object-contain"
                      crossOrigin="anonymous"
                    />
                  ) : (
                    <div className="h-5 w-5 rounded" style={{ backgroundColor: runtime.color }} />
                  )}
                </div>
                <span className="text-[11px] font-medium text-foreground text-center leading-tight">
                  {runtime.label}
                </span>
                <span
                  className={cn(
                    "text-[10px] font-semibold",
                    runtime.status === "Ready" ? "text-emerald-500" : "text-amber-500"
                  )}
                >
                  {runtime.status}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-foreground">What gets published</p>
            <div className="space-y-1.5">
              {[
                { icon: ShieldCheck, label: "Spine entities & memory (scoped, governed)" },
                { icon: Zap, label: "Connected tool capabilities (tenant-authorized)" },
                { icon: Activity, label: "8-stage pipeline verbs (spine.query, memory.read, …)" },
                { icon: Globe, label: `Connector graph (${CATALOG.length}+ integrations)` },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center gap-2 text-xs text-muted-foreground"
                >
                  <item.icon className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                  {item.label}
                </div>
              ))}
            </div>
          </div>

          <Button className="w-full" onClick={onClose}>
            <Share2 className="mr-2 h-4 w-4" />
            Publish to IW-Spine-Network
          </Button>
        </div>
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export function ConnectorMarketplace() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<Category>("All");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [showPublish, setShowPublish] = useState(false);
  const [filter, setFilter] = useState<"all" | "connected" | "network" | "spine">("all");

  // ── Platform live data ──────────────────────────────────────────────────────
  const {
    connectors: platformConnectors,
    connectorsByProvider,
    isLoading: platformLoading,
    mutate: refreshPlatform,
  } = usePlatformConnectors();

  const { connect, isConnecting: connectingProvider, error: connectError } = useConnectProvider();
  const { disconnect, disconnecting } = useDisconnectConnector();
  const { triggerSync, syncing } = useTriggerSync();
  const { isOnline } = usePlatformHealth();

  // Merge platform status into catalog: which IDs are "connecting" right now
  const [localConnecting, setLocalConnecting] = useState<string | null>(null);
  const connecting = localConnecting;

  // Stats
  const liveCount = platformConnectors.filter((c) => LIVE_STATUSES.includes(c.status)).length;
  const networkCount = CATALOG.filter((c) => c.publishedToNetwork).length;
  const spineCount = CATALOG.filter((c) => c.spineNative).length;

  const filtered = useMemo(() => {
    return CATALOG.filter((c) => {
      if (category !== "All" && c.category !== category) return false;
      if (filter === "connected" && !connectorsByProvider[c.id]) return false;
      if (filter === "network" && !c.publishedToNetwork) return false;
      if (filter === "spine" && !c.spineNative) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          c.name.toLowerCase().includes(q) ||
          c.provider.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [category, filter, search, connectorsByProvider]);

  const handleConnect = async (id: string) => {
    setLocalConnecting(id);
    try {
      const result = await connect(id);
      // If no OAuth redirect happened (API key flow), refresh list
      if (!result?.authUrl) await refreshPlatform();
    } finally {
      setLocalConnecting(null);
    }
  };

  const handleDisconnect = async (connectorId: string, provider: string) => {
    setLocalConnecting(provider);
    try {
      await disconnect(connectorId, provider);
    } finally {
      setLocalConnecting(null);
    }
  };

  const handleSync = (provider: string, connectorId: string) => {
    triggerSync(provider, connectorId);
  };

  const isRefreshing = platformLoading;

  return (
    <div className="flex flex-col h-full">
      {showPublish && <PublishPanel onClose={() => setShowPublish(false)} />}

      {/* Header */}
      <div className="flex-shrink-0 border-b border-border bg-card/60 backdrop-blur-sm px-6 py-4">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <Network className="h-5 w-5 text-cyan-500" />
              <h1 className="text-lg font-semibold text-foreground">IW-Spine-Network</h1>
              <Badge
                variant="outline"
                className="text-[10px] font-semibold text-cyan-500 border-cyan-500/30"
              >
                Pool
              </Badge>
              {/* Gateway status */}
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold border",
                  isOnline
                    ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500"
                    : "bg-muted/40 border-border/40 text-muted-foreground"
                )}
              >
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    isOnline ? "bg-emerald-500" : "bg-muted-foreground"
                  )}
                />
                {isOnline ? "Gateway live" : "Gateway offline"}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              Connect your tools. Every integration contributes its capability graph to Spine.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-8 bg-transparent gap-1.5"
              onClick={() => refreshPlatform()}
              disabled={isRefreshing}
            >
              <RefreshCw className={cn("h-3.5 w-3.5", isRefreshing && "animate-spin")} />
              Refresh
            </Button>
            <Button
              size="sm"
              className="h-8 gap-1.5 bg-cyan-600 hover:bg-cyan-700 text-white border-0"
              onClick={() => setShowPublish(true)}
            >
              <Share2 className="h-3.5 w-3.5" />
              Publish Network
            </Button>
          </div>
        </div>

        {/* Stats row */}
        <div className="flex items-center gap-6 mt-4">
          {[
            { label: "Total connectors", value: CATALOG.length, icon: Globe },
            { label: "Connected", value: liveCount, icon: Wifi, active: liveCount > 0 },
            { label: "On Network", value: networkCount, icon: Network },
            { label: "Spine-native", value: spineCount, icon: Zap },
          ].map((stat) => (
            <div key={stat.label} className="flex items-center gap-2">
              <stat.icon
                className={cn(
                  "h-4 w-4 flex-shrink-0",
                  stat.active ? "text-emerald-500" : "text-muted-foreground"
                )}
              />
              <div>
                <span className="text-sm font-semibold text-foreground">{stat.value}</span>
                <span className="text-xs text-muted-foreground ml-1">{stat.label}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="flex-shrink-0 border-b border-border bg-background px-6 py-3">
        <div className="flex items-center gap-3 flex-wrap">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              placeholder="Search connectors…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-8 text-sm bg-muted/30 border-border/50"
            />
          </div>

          {/* Status filter */}
          <div className="flex items-center gap-1 rounded-lg border border-border/50 p-0.5 bg-muted/20">
            {(["all", "connected", "network", "spine"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  "px-2.5 py-1 rounded-md text-xs font-medium transition-colors capitalize",
                  filter === f
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {f === "all"
                  ? "All"
                  : f === "connected"
                    ? `Connected${liveCount > 0 ? ` (${liveCount})` : ""}`
                    : f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>

          <div className="flex-1" />

          {/* View toggle */}
          <div className="flex items-center gap-1 rounded-lg border border-border/50 p-0.5 bg-muted/20">
            <button
              onClick={() => setView("grid")}
              className={cn(
                "p-1.5 rounded-md transition-colors",
                view === "grid"
                  ? "bg-background shadow-sm text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setView("list")}
              className={cn(
                "p-1.5 rounded-md transition-colors",
                view === "list"
                  ? "bg-background shadow-sm text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Category tabs */}
        <div className="flex items-center gap-1 mt-3 overflow-x-auto pb-0.5 scrollbar-hide">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={cn(
                "flex-shrink-0 flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-colors whitespace-nowrap",
                category === cat
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              )}
            >
              {cat}
              <span
                className={cn(
                  "rounded-full px-1 py-0 text-[10px] font-semibold",
                  category === cat
                    ? "bg-primary-foreground/20 text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {CATEGORY_COUNTS[cat]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {isRefreshing && filtered.length === 0 ? (
          <div
            className={cn(
              view === "grid" ? "grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-4" : "space-y-2"
            )}
          >
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className={cn(
                  "animate-pulse rounded-xl bg-muted/40",
                  view === "grid" ? "h-52" : "h-16"
                )}
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <WifiOff className="h-10 w-10 text-muted-foreground/40 mb-4" />
            <p className="text-sm font-medium text-foreground">No connectors found</p>
            <p className="text-xs text-muted-foreground mt-1">Try a different search or category</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4 bg-transparent"
              onClick={() => {
                setSearch("");
                setCategory("All");
                setFilter("all");
              }}
            >
              Clear filters
            </Button>
          </div>
        ) : (
          <div
            className={cn(
              view === "grid"
                ? "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                : "space-y-2"
            )}
          >
            {filtered.map((connector) => (
              <ConnectorCard
                key={connector.id}
                connector={connector}
                platformConnector={connectorsByProvider[connector.id]}
                onConnect={handleConnect}
                onDisconnect={handleDisconnect}
                onSync={handleSync}
                connecting={connecting}
                syncing={syncing}
                view={view}
              />
            ))}
          </div>
        )}

        {/* Error notice */}
        {connectError && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-xs text-red-500">
            <AlertTriangle className="h-4 w-4 flex-shrink-0" />
            {connectError}
          </div>
        )}

        {/* Footer */}
        {filtered.length > 0 && (
          <div className="mt-8 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>
              All connectors route through Spine governance. Credentials are encrypted and
              tenant-scoped.
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
