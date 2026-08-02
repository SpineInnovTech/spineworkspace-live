/**
 * POST /api/platform/v1/orchestrator/execute — Execute a capability
 * GET /api/platform/v1/orchestrator/executions — List executions
 */

import { NextRequest, NextResponse } from "next/server";
import { Orchestrator, createOrchestrator } from "@integratewise/orchestrator";

// In-memory orchestrator (will be D1-backed in production)
const orchestrators = new Map<string, Orchestrator>();

function getOrchestrator(tenantId: string): Orchestrator {
  if (!orchestrators.has(tenantId)) {
    orchestrators.set(
      tenantId,
      createOrchestrator({
        tenant_id: tenantId,
        max_concurrent_executions: 10,
        default_timeout_ms: 30000,
        governance_policies: [
          {
            capability: "crm.account.update",
            risk: "medium",
            approval_required: true,
            audit_required: true,
          },
          {
            capability: "email.message.send",
            risk: "medium",
            approval_required: true,
            audit_required: true,
          },
        ],
      })
    );
  }
  return orchestrators.get(tenantId)!;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { tenant_id, user_id, capability, params } = body;

    if (!tenant_id || !user_id || !capability) {
      return NextResponse.json(
        { error: "tenant_id, user_id, and capability required" },
        { status: 400 }
      );
    }

    const orchestrator = getOrchestrator(tenant_id);
    const plan = await orchestrator.resolve(
      { capability, params },
      { tenant_id, user_id, role: "user", tier: "pro", connected_sources: [], allowed_entity_types: [] }
    );

    // Execute the plan
    const result = await orchestrator.execute(plan.id);

    return NextResponse.json({ execution: result });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal error" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantId = searchParams.get("tenant_id");

    if (!tenantId) {
      return NextResponse.json({ error: "tenant_id required" }, { status: 400 });
    }

    const orchestrator = getOrchestrator(tenantId);
    const executions = orchestrator.listExecutions(tenantId);

    return NextResponse.json({ executions });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal error" },
      { status: 500 }
    );
  }
}
