/**
 * Shared connector fixtures for the Universal Connectors API.
 * Underscore-prefixed so Next.js does not treat this as a route.
 */

export interface OneAccessConnection {
  id: string;
  tenant_id: string;
  provider_id: string;
  name: string;
  status: string;
  granted_scopes: string[];
  authorized_hosts: string[];
  last_sync_at: string;
  created_at: string;
  updated_at: string;
}

export const MOCK_CONNECTIONS: OneAccessConnection[] = [
  {
    id: "conn_hubspot_001",
    tenant_id: "integratewise-dev",
    provider_id: "hubspot",
    name: "HubSpot Production",
    status: "connected",
    granted_scopes: [
      "crm.objects.contacts.read",
      "crm.objects.deals.read",
      "crm.objects.companies.read",
    ],
    authorized_hosts: ["integratewise-web", "integratewise-platform"],
    last_sync_at: "2026-08-02T10:00:00Z",
    created_at: "2026-01-15T10:00:00Z",
    updated_at: "2026-08-02T10:00:00Z",
  },
  {
    id: "conn_slack_001",
    tenant_id: "integratewise-dev",
    provider_id: "slack",
    name: "Slack Workspace",
    status: "connected",
    granted_scopes: ["channels:read", "chat:write", "users:read", "files:read"],
    authorized_hosts: ["integratewise-web", "chatgpt", "claude"],
    last_sync_at: "2026-08-02T09:30:00Z",
    created_at: "2026-02-01T10:00:00Z",
    updated_at: "2026-08-02T09:30:00Z",
  },
];
