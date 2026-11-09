import type { IntelligenceRunRecord, RunIntent, EvidenceAnchor } from "@spineworkspace/cloudflare-adapters";

/** Presentation helpers over the existing runtime contract, not a second run store. */
export type TwinHomeScope = { userId: string; tenantId: string };
export type TwinHistory = { runs: IntelligenceRunRecord[]; durability: "durable" | "ephemeral" };
export const TWIN_QUESTION_LIMIT = 2_000;
export const TWIN_EVIDENCE_LIMIT = 12_000;

/** Pure predicate. Callers must establish the actor using the verified server session. */
export function ownsTwinRun(scope: TwinHomeScope, run: Pick<IntelligenceRunRecord, "tenantId" | "principalId"> | null | undefined): boolean {
  return Boolean(scope.userId?.trim() && scope.tenantId?.trim() && run && run.tenantId === scope.tenantId && run.principalId === scope.userId);
}

export function selectOwnTwinRuns<T extends Pick<IntelligenceRunRecord, "tenantId" | "principalId">>(scope: TwinHomeScope, runs: readonly T[]): T[] {
  return runs.filter((run) => ownsTwinRun(scope, run));
}

export function buildTwinRequest(question: string, evidence: string): { question: string; intent: RunIntent; anchors: EvidenceAnchor[] } {
  const clean = question.trim();
  const context = evidence.trim();
  if (clean.length < 3) throw new Error("Describe an objective using at least 3 characters.");
  if (clean.length > TWIN_QUESTION_LIMIT) throw new Error("Keep your objective within 2,000 characters.");
  if (context.length > TWIN_EVIDENCE_LIMIT) throw new Error("Keep the supplied context within 12,000 characters.");
  return {
    question: clean,
    intent: "reasoning",
    anchors: context ? [{ id: "user-evidence", label: "Context supplied by you", text: context, source: "user-provided" }] : [],
  };
}

const STATES = new Set(["accepted", "preparing_context", "model_running", "waiting_for_human", "waiting_for_tool", "completed", "failed", "cancelled", "unknown"]);
const OUTCOMES = new Set(["answered", "insufficient_evidence", "blocked", "failed"]);
const ACTIVE = new Set(["accepted", "preparing_context", "model_running", "waiting_for_human", "waiting_for_tool"]);
const object = (value: unknown): value is Record<string, unknown> => Boolean(value && typeof value === "object" && !Array.isArray(value));
const strings = (value: unknown): value is string[] => Array.isArray(value) && value.every((v) => typeof v === "string");

/** Validate what this view consumes. Extra fields remain part of the shared contract. */
function isRun(value: unknown): value is IntelligenceRunRecord {
  if (!object(value)) return false;
  for (const key of ["runId", "workId", "tenantId", "principalId", "question", "intent", "createdAt", "promptVersion", "policyVersion"]) {
    if (typeof value[key] !== "string" || !(value[key] as string).trim()) return false;
  }
  if (!Number.isFinite(Date.parse(value.createdAt as string))) return false;
  if (!STATES.has(String(value.state)) || !OUTCOMES.has(String(value.outcome))) return false;
  if (value.persistence !== "durable" && value.persistence !== "ephemeral") return false;
  if (!strings(value.anchorIds) || !Array.isArray(value.attempts) || !Array.isArray(value.proposals)) return false;
  if (value.blockedReason !== undefined && typeof value.blockedReason !== "string") return false;
  const route = value.route;
  if (route !== undefined && (!object(route) || ["routeId", "modelId", "providerId"].some((key) => typeof route[key] !== "string"))) return false;
  for (const item of value.proposals) {
    if (!object(item) || !object(item.proposal) || typeof item.proposal.summary !== "string" || typeof item.proposal.capability !== "string" || typeof item.note !== "string") return false;
    if (!["read", "write", "destructive"].includes(String(item.proposal.effect))) return false;
    if (!["queued_for_approval", "read_only_suggestion", "rejected_destructive"].includes(String(item.disposition))) return false;
  }
  if (value.result !== undefined) {
    const result = value.result;
    if (!object(result) || typeof result.answer !== "string" || typeof result.uncertainty !== "string" || !Array.isArray(result.claims)) return false;
    if (result.status !== "answered" && result.status !== "insufficient_evidence") return false;
    if (result.claims.some((claim) => !object(claim) || typeof claim.text !== "string" || !strings(claim.evidenceIds))) return false;
  }
  return true;
}

export function parseTwinHistory(value: unknown, scope: TwinHomeScope): TwinHistory {
  if (!object(value) || !Array.isArray(value.runs) || !["durable", "ephemeral"].includes(String(value.durability)) || !value.runs.every(isRun)) {
    throw new Error("Twin returned an unsupported history response. No records were displayed.");
  }
  if (value.runs.some((run) => !ownsTwinRun(scope, run))) throw new Error("Twin history scope could not be verified. No records were displayed.");
  const runs = [...new Map(value.runs.map((run) => [run.runId, run])).values()].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  return { runs, durability: value.durability as TwinHistory["durability"] };
}

export function parseTwinResult(value: unknown, scope: TwinHomeScope): IntelligenceRunRecord {
  if (!object(value) || !isRun(value.record)) throw new Error("Twin returned an unsupported result. Check recent runs before submitting again.");
  if (!ownsTwinRun(scope, value.record)) throw new Error("Twin result scope could not be verified. No result was displayed.");
  return value.record;
}

export function describeTwinRun(run: Pick<IntelligenceRunRecord, "state" | "outcome" | "blockedReason">): { label: string; tone: "info" | "warning" | "danger" | "success" | "neutral"; attention: boolean; inProgress: boolean } {
  if (ACTIVE.has(run.state)) return { label: ({ accepted: "Queued", preparing_context: "Preparing context", model_running: "Preparing an answer", waiting_for_human: "Waiting for a decision", waiting_for_tool: "Waiting for a tool" } as Record<string, string>)[run.state], tone: "info", attention: false, inProgress: true };
  if (run.state === "unknown") return { label: "Outcome unknown", tone: "warning", attention: true, inProgress: false };
  if (run.state === "cancelled") return { label: "Cancelled", tone: "neutral", attention: false, inProgress: false };
  if (run.outcome === "blocked") return { label: run.blockedReason === "activation_required" || run.blockedReason === "credential_unavailable" ? "Setup required" : "Blocked", tone: "warning", attention: true, inProgress: false };
  if (run.state === "failed" || run.outcome === "failed") return { label: "Run failed", tone: "danger", attention: true, inProgress: false };
  if (run.outcome === "insufficient_evidence") return { label: "More evidence needed", tone: "warning", attention: true, inProgress: false };
  return { label: "Answer ready", tone: "success", attention: false, inProgress: false };
}

export function summarizeTwinRuns(runs: readonly IntelligenceRunRecord[]) {
  return runs.reduce((counts, run) => {
    const state = describeTwinRun(run);
    counts.loaded++;
    if (state.inProgress) counts.inProgress++;
    if (state.attention) counts.attention++;
    if (run.state === "completed" && run.outcome === "answered") counts.answers++;
    return counts;
  }, { loaded: 0, inProgress: 0, attention: 0, answers: 0 });
}
