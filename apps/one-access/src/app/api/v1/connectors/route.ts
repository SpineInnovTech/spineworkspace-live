/**
 * Universal Connectors API
 *
 * Universal connection and authorization management.
 */

import { NextRequest, NextResponse } from "next/server";

const MOCK_CONNECTIONS = [
  {
    id: "conn_hubspot_001",
    tenant_id: "integratewise-dev",
    provider_id: "hubspot",
    name: "HubSpot Production",
    status: "connected",
    granted_scopes: ["crm.objects.contacts.read", "crm.objects.deals.read", "crm.objects.companies.read"],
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

// GET /api/v1/connectors - List all connections
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const tenantId = searchParams.get("tenant_id") || "integratewise-dev";
  const providerId = searchParams.get("provider_id");
  const status = searchParams.get("status");

  let connections = MOCK_CONNECTIONS.filter(c => c.tenant_id === tenantId);

  if (providerId) {
    connections = connections.filter(c => c.provider_id === providerId);
  }
  if (status) {
    connections = connections.filter(c => c.status === status);
  }

  return NextResponse.json({ connections });
}

// GET /api/v1/connectors/[connectorId] - Get connection detail
export async function GET_DETAIL(
  request: NextRequest,
  { params }: { params: { connectorId: string } }
) {
  const connection = MOCK_CONNECTIONS.find(c => c.id === params.connectorId);

  if (!connection) {
    return NextResponse.json({ error: "Connection not found" }, { status: 404 });
  }

  return NextResponse.json({ connection });
}

// POST /api/v1/connectors/[connectorId]/authorization - Authorize connection for host
export async function POST_AUTHORIZATION(
  request: NextRequest,
  { params }: { params: { connectorId: string } }
) {
  const body = await request.json();
  const { host_id, scopes } = body;

  // In production: validate host, check scopes, issue grant
  return NextResponse.json({
    grant_id: `grant_${crypto.randomUUID()}`,
    connection_id: params.connectorId,
    host_id,
    scopes,
    expires_at: new Date(Date.now() + 3600000).toISOString(),
  });
}