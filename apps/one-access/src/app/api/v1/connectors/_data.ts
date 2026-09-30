/**
 * One Access Connectors Data
 *
 * Simplified mock data for client-facing use only.
 * Full connection fabric data under one-access-console.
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
  },
];
