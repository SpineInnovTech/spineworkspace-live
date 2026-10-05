import { NextRequest, NextResponse } from "next/server";

import {
  ALL_SPINEWORKSPACE_AGENTS,
  CORE_SYSTEM_AGENTS,
  DOMAIN_SPECIALIZED_AGENTS,
  SPECIALIZED_SUBAGENTS,
} from "@/lib/agents/agent-registry";
import {
  catalogInventorySummary,
  resolveAgentRuntimeBinding,
  RUNTIME_SUPPLEMENTARY_CORE_AGENTS,
} from "@/lib/agents/agent-runtime-inventory";
import { bearerFromRequestHeaders } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const authenticated = Boolean(bearerFromRequestHeaders(request.headers));

  const agents = ALL_SPINEWORKSPACE_AGENTS.map((agent) => {
    const binding = resolveAgentRuntimeBinding(agent.id);
    return {
      ...agent,
      runtimeActorId: binding.runtimeActorId,
      executionPlane: binding.executionPlane,
      twinFacing: binding.twinFacing,
      userSelectableInWork: binding.userSelectableInWork,
      /** Catalog `active` ≠ live availability — requires session + continuity + runtime. */
      liveAvailabilityHint: authenticated
        ? "Resolve via POST /api/agents/execute readiness checks"
        : "authentication_required",
    };
  });

  return NextResponse.json({
    summary: catalogInventorySummary(),
    uiCoreAgents: CORE_SYSTEM_AGENTS.map((a) => a.id),
    supplementaryCoreAgents: RUNTIME_SUPPLEMENTARY_CORE_AGENTS,
    domainSpecialists: DOMAIN_SPECIALIZED_AGENTS.map((a) => a.id),
    taskSubagents: SPECIALIZED_SUBAGENTS.map((a) => a.id),
    agents,
    hermesNaming: {
      twinRuntimeActor: "hermes-agent",
      twinCatalogId: "spine-twin",
      hermesCognitionCatalogId: "hermes",
      governedExecutionCatalogId: "governed-executor",
      legacyServicesHermesNote:
        "services/hermes is the historical execution coordinator; user-facing Twin uses hermes-agent runtime per ADR-2026-09-19-01.",
    },
  });
}
