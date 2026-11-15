/**
 * One Access Connection Data
 *
 * Simplified client-facing connection data.
 * Full connection fabric under one-access-console.
 */

export const MOCK_CONNECTIONS = [
  {
    id: "conn_hubspot_001",
    tenant_id: "spineworkspace-dev",
    provider_id: "hubspot",
    name: "HubSpot Production",
    status: "connected",
    granted_scopes: ["crm.objects.contacts.read"],
    authorized_hosts: ["spineworkspace-web"],
    last_sync_at: "2026-08-02T10:00:00Z",
    created_at: "2026-01-15T10:00:00Z",
    updated_at: "2026-08-02T10:00:00Z",
  },
];
