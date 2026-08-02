/**
 * Universal Discovery API
 *
 * Universal discovery of hosts, tools, schemas, resources, capabilities, and connections.
 */

import { NextRequest, NextResponse } from "next/server";

// GET /api/v1/discovery - Discovery endpoints
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "all";
  const tenantId = searchParams.get("tenant_id") || "integratewise-dev";
  const hostId = searchParams.get("host_id");

  const discovery = {
    hosts: [
      { id: "integratewise-web", type: "integratewise-web", status: "active" },
      { id: "integratewise-platform", type: "integratewise-platform", status: "active" },
      { id: "chatgpt", type: "chatgpt", status: "active" },
      { id: "claude", type: "claude", status: "active" },
    ],
    connections: [
      { id: "conn_hubspot_001", provider: "hubspot", status: "connected" },
      { id: "conn_slack_001", provider: "slack", status: "connected" },
    ],
    tools: [
      { name: "get_my_continuity", provider: "mcp", category: "entity" },
      { name: "search_knowledge", provider: "mcp", category: "memory" },
      { name: "propose_action", provider: "mcp", category: "workflow" },
      { name: "signal_list", provider: "mcp", category: "entity" },
    ],
    schemas: [
      { source: "hubspot", version: "2026-01", objects: 12 },
      { source: "slack", version: "2026-01", objects: 8 },
    ],
    capabilities: [
      { id: "crm.contacts.read", provider: "hubspot", category: "crm" },
      { id: "crm.deals.read", provider: "hubspot", category: "crm" },
      { id: "messaging.channels.read", provider: "slack", category: "communication" },
    ],
    sources: [
      { id: "catalog", type: "catalog", status: "active" },
      { id: "tenant", type: "tenant", status: "active" },
      { id: "host", type: "host", status: "active" },
    ],
  };

  const filters = { tenant_id: tenantId, host_id: hostId, type };

  if (type !== "all") {
    return NextResponse.json({ [type]: discovery[type as keyof typeof discovery], filters });
  }

  return NextResponse.json({ discovery, filters });
}
