import type { AdminConnectorRegistryEntry, AdminTenantSummary } from "../types";

export const seedTenants: AdminTenantSummary[] = [
  { id: "t_acme", name: "Acme Inc.", plan: "growth", activeConnections: 3, seats: 24, status: "active", createdAt: "2026-07-01T09:00:00Z" },
  { id: "t_globex", name: "Globex Corp", plan: "enterprise", activeConnections: 9, seats: 140, status: "active", createdAt: "2026-02-14T09:00:00Z" },
  { id: "t_initech", name: "Initech", plan: "starter", activeConnections: 1, seats: 6, status: "trial", createdAt: "2026-06-30T09:00:00Z" },
  { id: "t_umbrella", name: "Umbrella Corp", plan: "enterprise", activeConnections: 12, seats: 310, status: "active", createdAt: "2025-11-02T09:00:00Z" },
  { id: "t_stark", name: "Stark Industries", plan: "growth", activeConnections: 5, seats: 58, status: "suspended", createdAt: "2025-09-18T09:00:00Z" },
];

export const seedConnectorRegistry: AdminConnectorRegistryEntry[] = [
  { id: "conn_slack", name: "Slack", version: "3.2.1", status: "ga", installs: 842 },
  { id: "conn_salesforce", name: "Salesforce", version: "5.0.0", status: "ga", installs: 611 },
  { id: "conn_hubspot", name: "HubSpot", version: "2.4.3", status: "ga", installs: 588 },
  { id: "conn_zendesk", name: "Zendesk", version: "1.9.0", status: "ga", installs: 402 },
  { id: "conn_github", name: "GitHub", version: "4.1.2", status: "ga", installs: 771 },
  { id: "conn_snowflake", name: "Snowflake", version: "0.8.0", status: "beta", installs: 63 },
  { id: "conn_notion", name: "Notion", version: "1.1.0", status: "beta", installs: 118 },
];
