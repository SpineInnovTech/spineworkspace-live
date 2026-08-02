/**
 * GET /api/platform/v1/agents — List agents for a tenant
 * POST /api/platform/v1/agents — Register an agent
 */

import { NextRequest, NextResponse } from "next/server";
import { getTenantConfig } from "@integratewise/contracts/tenant-mcp-pool";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantId = searchParams.get("tenant_id");

    if (!tenantId) {
      return NextResponse.json({ error: "tenant_id required" }, { status: 400 });
    }

    const config = getTenantConfig(tenantId);
    if (!config) {
      return NextResponse.json({ error: "Tenant not found" }, { status: 404 });
    }

    return NextResponse.json({ agents: config.agents });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { tenant_id, agent_id, name, type, capabilities, config: agentConfig } = body;

    if (!tenant_id || !agent_id || !name || !type) {
      return NextResponse.json(
        { error: "tenant_id, agent_id, name, and type required" },
        { status: 400 }
      );
    }

    // In production, this would write to D1
    const agent = {
      agent_id,
      name,
      type,
      capabilities: capabilities || [],
      status: "active",
      config: agentConfig || {},
    };

    return NextResponse.json({ agent }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal error" },
      { status: 500 }
    );
  }
}
