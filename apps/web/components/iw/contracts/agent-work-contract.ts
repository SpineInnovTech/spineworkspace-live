/**
 * Governed agent paths aligned with Work view contract
 * (docs/engineering/SpineWorkspace-Domain-Work-and-Twin-Loops.md).
 *
 * Agent-generated output remains interpretation until evidence + governance say otherwise.
 */

export const AGENT_WIRING_PATHS = [
  "context-ingestion",
  "agent-work-assignment",
  "agent-result-ingestion",
] as const;

export type AgentWiringPath = (typeof AGENT_WIRING_PATHS)[number];

/** Linked identifiers required for every participating agent run. */
export interface AgentParticipationRecord {
  actorId: string;
  agentCatalogId: string;
  /** Runtime actor (e.g. hermes-agent Twin runtime vs hermes cognition orchestrator). */
  runtimeActorId: string;
  workId: string | null;
  contextVersion: string | null;
  capabilityId: string | null;
  approvalId: string | null;
  executionId: string | null;
  evidenceRefs: string[];
  continuityId: string | null;
  routeProfile: string;
  correlationId: string;
  /** interpretation | proposal | verified_outcome | memory_candidate */
  resultKind: "interpretation" | "proposal" | "verified_outcome" | "memory_candidate";
  /** Cloudflare DO anchors (TenantBrain + TwinAgent) when registered. */
  durableObjects?: {
    tenantBrainNamespace: "TENANT_BRAIN";
    tenantBrainInstanceKey: string;
    twinAgentNamespace: "TWIN_AGENT";
    twinAgentInstanceKey: string;
    participationId: string;
  };
}

export const AGENT_WIRING_PATH_LABELS: Record<AgentWiringPath, string> = {
  "context-ingestion":
    "Authorized source → ingestion → Business Context → refreshed projection",
  "agent-work-assignment":
    "Work/view → durable work_id → bounded context → agent/skill selection → dispatch",
  "agent-result-ingestion":
    "Agent result → validation → Work update or memory candidate → governed writers",
};
