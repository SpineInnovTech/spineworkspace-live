/**
 * lib/shared/integrations.ts
 *
 * Canonical integration definitions registry.
 * All independent application projections reference this to know what
 * integrations exist, what they support, and how to connect them.
 *
 * This is a static registry — the live connection status comes from the Spine.
 */

import type { IntegrationDefinition } from "./types"

export const INTEGRATIONS: IntegrationDefinition[] = [
  // ─── CRM ──────────────────────────────────────────────────────────────────
  {
    id: "salesforce",
    slug: "salesforce",
    label: "Salesforce",
    description: "CRM, Opportunities, Contacts, Accounts",
    category: "CRM",
    authType: "oauth2",
    capabilities: ["read", "write", "sync", "bi_directional"],
  },
  {
    id: "hubspot",
    slug: "hubspot",
    label: "HubSpot",
    description: "CRM, Deals, Marketing Hub, Service Hub",
    category: "CRM",
    authType: "oauth2",
    capabilities: ["read", "write", "sync", "webhook"],
  },
  {
    id: "pipedrive",
    slug: "pipedrive",
    label: "Pipedrive",
    description: "Sales pipeline and deal management",
    category: "CRM",
    authType: "oauth2",
    capabilities: ["read", "write", "sync"],
  },

  // ─── Task / Project ────────────────────────────────────────────────────────
  {
    id: "linear",
    slug: "linear",
    label: "Linear",
    description: "Engineering issues, sprints, projects",
    category: "TASK",
    authType: "oauth2",
    capabilities: ["read", "write", "sync", "webhook", "realtime"],
  },
  {
    id: "jira",
    slug: "jira",
    label: "Jira",
    description: "Project tracking, backlogs, sprints",
    category: "TASK",
    authType: "oauth2",
    capabilities: ["read", "write", "sync", "webhook"],
  },
  {
    id: "asana",
    slug: "asana",
    label: "Asana",
    description: "Work management and project tracking",
    category: "TASK",
    authType: "oauth2",
    capabilities: ["read", "write", "sync"],
  },
  {
    id: "clickup",
    slug: "clickup",
    label: "ClickUp",
    description: "Tasks, docs, goals, sprints",
    category: "TASK",
    authType: "oauth2",
    capabilities: ["read", "write", "sync", "webhook"],
  },

  // ─── Workspace / Comms ────────────────────────────────────────────────────
  {
    id: "slack",
    slug: "slack",
    label: "Slack",
    description: "Messaging, channels, workflows",
    category: "WORKSPACE",
    authType: "oauth2",
    capabilities: ["read", "write", "webhook", "realtime"],
  },
  {
    id: "teams",
    slug: "teams",
    label: "Microsoft Teams",
    description: "Chat, meetings, channels",
    category: "WORKSPACE",
    authType: "oauth2",
    capabilities: ["read", "write", "webhook"],
  },
  {
    id: "notion",
    slug: "notion",
    label: "Notion",
    description: "Docs, databases, wikis",
    category: "WORKSPACE",
    authType: "oauth2",
    capabilities: ["read", "write", "sync"],
  },
  {
    id: "google-workspace",
    slug: "google-workspace",
    label: "Google Workspace",
    description: "Drive, Docs, Sheets, Calendar, Gmail",
    category: "WORKSPACE",
    authType: "oauth2",
    capabilities: ["read", "write", "sync", "webhook"],
  },

  // ─── Finance ──────────────────────────────────────────────────────────────
  {
    id: "quickbooks",
    slug: "quickbooks",
    label: "QuickBooks",
    description: "Accounting, invoices, expenses",
    category: "FINANCE",
    authType: "oauth2",
    capabilities: ["read", "write", "sync"],
  },
  {
    id: "stripe",
    slug: "stripe",
    label: "Stripe",
    description: "Payments, subscriptions, revenue",
    category: "FINANCE",
    authType: "api_key",
    capabilities: ["read", "webhook"],
  },
  {
    id: "xero",
    slug: "xero",
    label: "Xero",
    description: "Cloud accounting and payroll",
    category: "FINANCE",
    authType: "oauth2",
    capabilities: ["read", "write", "sync"],
  },

  // ─── Analytics ────────────────────────────────────────────────────────────
  {
    id: "mixpanel",
    slug: "mixpanel",
    label: "Mixpanel",
    description: "Product analytics and user behavior",
    category: "ANALYTICS",
    authType: "api_key",
    capabilities: ["read"],
  },
  {
    id: "amplitude",
    slug: "amplitude",
    label: "Amplitude",
    description: "Digital analytics platform",
    category: "ANALYTICS",
    authType: "api_key",
    capabilities: ["read"],
  },
  {
    id: "posthog",
    slug: "posthog",
    label: "PostHog",
    description: "Product analytics, session recording, feature flags",
    category: "ANALYTICS",
    authType: "api_key",
    capabilities: ["read", "write"],
  },
  {
    id: "segment",
    slug: "segment",
    label: "Segment",
    description: "Customer data platform and CDP",
    category: "ANALYTICS",
    authType: "api_key",
    capabilities: ["read", "write", "webhook"],
  },
]

export function getIntegrationsByCategory(category: IntegrationDefinition["category"]) {
  return INTEGRATIONS.filter((i) => i.category === category)
}

export function getIntegrationBySlug(slug: string): IntegrationDefinition | undefined {
  return INTEGRATIONS.find((i) => i.slug === slug)
}
