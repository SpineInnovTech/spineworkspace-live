/**
 * Stage agent-origin insights as org_memory promotion candidates (governance_state=staging).
 * Never auto-approves — surfaces on GET /v1/memory/promotion/pending (G-41).
 */

import { randomUUID } from "crypto";

const pipelineUrl = () =>
  process.env.PIPELINE_URL || "https://pipeline.test.spineworkspace.com";

export type StageAgentMemoryCandidateInput = {
  tenantId: string;
  topic: string;
  content: string;
  category?: string;
  confidence?: number;
  lineageRef?: string | null;
  requestedBy: string;
  requestReason: string;
  /** succeeded | partial | failed — preserved for learning candidates on non-happy paths. */
  outcomeStatus?: "succeeded" | "partial" | "failed";
  /** Originating audience for governance (AI vs human-initiated). */
  audience?: "ai" | "human" | "personal_ai";
  participationId?: string | null;
  /** Server-computed refs only (never from browser). */
  evidenceRefs?: string[];
  metadata?: Record<string, unknown>;
};

export type StageAgentMemoryCandidateResult =
  | { ok: true; memoryId: string }
  | { ok: false; error: string; status: number };

export async function stageAgentMemoryCandidate(
  input: StageAgentMemoryCandidateInput
): Promise<StageAgentMemoryCandidateResult> {
  const secret = process.env.PIPELINE_SERVICE_SECRET;
  if (!secret) {
    return { ok: false, error: "pipeline_secret_unconfigured", status: 503 };
  }

  const topic = input.topic.trim().slice(0, 200);
  const content = input.content.trim().slice(0, 8000);
  if (!topic || !content) {
    return { ok: false, error: "topic_and_content_required", status: 400 };
  }

  const now = new Date().toISOString();
  const memoryId = randomUUID();

  try {
    const res = await fetch(`${pipelineUrl()}/v1/memory/write`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/json",
        "x-tenant-id": input.tenantId,
      },
      body: JSON.stringify({
        table: "org_memory",
        operation: "upsert",
        data: {
          id: memoryId,
          tenant_id: input.tenantId,
          topic,
          category: input.category ?? "agent_insight",
          content,
          governance_state: "staging",
          confidence: input.confidence ?? 0.65,
          lineage_ref: input.lineageRef ?? null,
          metadata: JSON.stringify({
            ...(input.metadata ?? {}),
            role: "memory_candidate",
            origin: "agent_result_ingestion",
            outcome_status: input.outcomeStatus ?? "partial",
            audience: input.audience ?? "ai",
            participation_id: input.participationId ?? null,
            evidence_refs: input.evidenceRefs ?? [],
            org_memory_grounding: false,
            publication_state: "staging_only",
          }),
          related_entity_ids: "[]",
          related_departments: "[]",
          access_scope: "org",
          tier: "standard",
          requested_by: input.requestedBy,
          requested_at: now,
          request_source: "agent_execute",
          request_reason: input.requestReason.slice(0, 500),
          created_at: now,
          updated_at: now,
        },
      }),
      cache: "no-store",
    });

    if (!res.ok) {
      return { ok: false, error: "pipeline_memory_write_failed", status: res.status };
    }

    return { ok: true, memoryId };
  } catch {
    return { ok: false, error: "pipeline_unreachable", status: 502 };
  }
}
