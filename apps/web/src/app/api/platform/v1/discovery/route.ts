/**
 * GET /api/platform/v1/discovery — Discover connectors, capabilities, agents, tools per tenant
 */

import { NextRequest, NextResponse } from "next/server";
import { getTenantConfig } from "@integratewise/contracts/tenant-mcp-pool";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantId = searchParams.get("tenant_id");
    const type = searchParams.get("type"); // connectors | capabilities | agents | tools | all

    if (!tenantId) {
      return NextResponse.json({ error: "tenant_id required" }, { status: 400 });
    }

    const config = getTenantConfig(tenantId);
    if (!config) {
      return NextResponse.json({ error: "Tenant not found" }, { status: 404 });
    }

    const discovery = {
      tenant_id: tenantId,
      discovered_at: new Date().toISOString(),
      connectors: type === "all" || type === "connectors" || !type ? config.connectors : undefined,
      tools: type === "all" || type === "tools" || !type ? config.tools : undefined,
      agents: type === "all" || type === "agents" || !type ? config.agents : undefined,
      capabilities: type === "all" || type === "capabilities" || !type ? [] : undefined, // Will be populated from D1
    };

    return NextResponse.json(discovery);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal error" },
      { status: 500 }
    );
  }
}
