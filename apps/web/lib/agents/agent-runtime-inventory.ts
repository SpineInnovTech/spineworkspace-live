/**
 * Reconciles UI catalog agents with runtime actors and model routing profiles.
 *
 * Naming (ADR-2026-09-19-01):
 * - **hermes-agent** — user-facing Twin runtime (Silent Twin / spine-twin catalog entry).
 * - **hermes** (catalog) — Hermes Cognition: skill orchestration + model routing (not the Twin face).
 * - **governed-executor** — post-approval execution; distinct from legacy `services/hermes` coordinator.
 */

import { ROUTE_PROFILES, type RouteProfile } from "@spineworkspace/types";
import {
  ALL_SPINEWORKSPACE_AGENTS,
  CORE_SYSTEM_AGENTS,
  DOMAIN_SPECIALIZED_AGENTS,
  SPECIALIZED_SUBAGENTS,
  type AgentDefinition,
} from "@/lib/agents/agent-registry";

export { ROUTE_PROFILES, type RouteProfile };

export type AgentExecutionPlane =
  | "twin-runtime"
  | "hermes-cognition"
  | "governed-executor"
  | "ingestion"
  | "discovery"
  | "domain-specialist"
  | "task-subagent"
  | "platform-support";

export interface AgentRuntimeBinding {
  catalogId: string;
  runtimeActorId: string;
  executionPlane: AgentExecutionPlane;
  /** User-facing Twin (one per ADR); only spine-twin is true. */
  twinFacing: boolean;
  userSelectableInWork: boolean;
}

/** Seven UI catalog core agents (tests lock this count). */
export const UI_CORE_AGENT_COUNT = 7;

/** Runtime exports not shown in the seven-entry UI fleet picker. */
export const RUNTIME_SUPPLEMENTARY_CORE_AGENTS: Pick<
  AgentDefinition,
  "id" | "name" | "role" | "category" | "description" | "status" | "routeProfile"
>[] = [
  {
    id: "configuration-agent",
    name: "Configuration Agent",
    role: "Workspace & Projection Configuration",
    category: "core",
    description: "Adjusts tenant-scoped projection and routing configuration under policy.",
    status: "standby",
    routeProfile: "reasoning-standard",
  },
  {
    id: "collaboration-log-agent",
    name: "Collaboration Log Agent",
    role: "Collaboration & Handoff Logging",
    category: "core",
    description: "Records multi-actor collaboration episodes for continuity and audit.",
    status: "active",
    routeProfile: "fast-interactive",
  },
];

const RUNTIME_BINDINGS: Record<string, Omit<AgentRuntimeBinding, "catalogId">> = {
  "triage-bot": {
    runtimeActorId: "triage-bot",
    executionPlane: "ingestion",
    twinFacing: false,
    userSelectableInWork: true,
  },
  "spine-twin": {
    runtimeActorId: "hermes-agent",
    executionPlane: "twin-runtime",
    twinFacing: true,
    userSelectableInWork: true,
  },
  hermes: {
    runtimeActorId: "hermes-cognition",
    executionPlane: "hermes-cognition",
    twinFacing: false,
    userSelectableInWork: true,
  },
  "governed-executor": {
    runtimeActorId: "governed-executor",
    executionPlane: "governed-executor",
    twinFacing: false,
    userSelectableInWork: true,
  },
  "discovery-agent": {
    runtimeActorId: "discovery-agent",
    executionPlane: "discovery",
    twinFacing: false,
    userSelectableInWork: true,
  },
  "schema-agent": {
    runtimeActorId: "schema-ai-synthesizer",
    executionPlane: "discovery",
    twinFacing: false,
    userSelectableInWork: true,
  },
  "adaptive-autotuner": {
    runtimeActorId: "adaptive-autotuner",
    executionPlane: "platform-support",
    twinFacing: false,
    userSelectableInWork: false,
  },
  "configuration-agent": {
    runtimeActorId: "configuration-agent",
    executionPlane: "platform-support",
    twinFacing: false,
    userSelectableInWork: false,
  },
  "collaboration-log-agent": {
    runtimeActorId: "collaboration-log-agent",
    executionPlane: "platform-support",
    twinFacing: false,
    userSelectableInWork: false,
  },
};

export function resolveAgentRuntimeBinding(catalogId: string): AgentRuntimeBinding {
  const agent = ALL_SPINEWORKSPACE_AGENTS.find((a) => a.id === catalogId);
  const preset = RUNTIME_BINDINGS[catalogId];
  if (preset) {
    return { catalogId, ...preset };
  }
  if (agent?.category === "domain-twin") {
    return {
      catalogId,
      runtimeActorId: catalogId,
      executionPlane: "domain-specialist",
      twinFacing: false,
      userSelectableInWork: true,
    };
  }
  if (agent?.category === "specialized-subagent") {
    return {
      catalogId,
      runtimeActorId: catalogId,
      executionPlane: "task-subagent",
      twinFacing: false,
      userSelectableInWork: true,
    };
  }
  return {
    catalogId,
    runtimeActorId: catalogId,
    executionPlane: "platform-support",
    twinFacing: false,
    userSelectableInWork: false,
  };
}

export function catalogInventorySummary() {
  return {
    uiCore: CORE_SYSTEM_AGENTS.length,
    domainSpecialists: DOMAIN_SPECIALIZED_AGENTS.length,
    taskSubagents: SPECIALIZED_SUBAGENTS.length,
    supplementaryCore: RUNTIME_SUPPLEMENTARY_CORE_AGENTS.length,
    totalCatalog: ALL_SPINEWORKSPACE_AGENTS.length,
    routeProfiles: [...ROUTE_PROFILES],
    twinRuntimeCatalogId: "spine-twin",
    twinRuntimeActorId: "hermes-agent",
    hermesCognitionCatalogId: "hermes",
  };
}
