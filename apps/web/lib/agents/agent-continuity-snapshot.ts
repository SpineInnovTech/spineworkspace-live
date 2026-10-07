/**
 * Continuity readiness for agent activation — derived from Business Context, not fixtures.
 */

export interface AgentContinuitySnapshot {
  totalMemories: number;
  signalsAvailable: number;
  creamyComplete: boolean;
  degraded: boolean;
  source: "persisted" | "unavailable";
  detail?: string;
}

export function continuityFromBusinessContextPayload(body: {
  degraded?: boolean;
  goals?: unknown[];
  evidence?: unknown[];
  signals?: unknown[];
  work?: unknown[];
  kpis?: unknown[];
} | null): AgentContinuitySnapshot {
  if (!body) {
    return {
      totalMemories: 0,
      signalsAvailable: 0,
      creamyComplete: false,
      degraded: true,
      source: "unavailable",
      detail: "Business Context unavailable — agent activation limited to read-only proposals.",
    };
  }

  const goals = body.goals?.length ?? 0;
  const evidence = body.evidence?.length ?? 0;
  const work = body.work?.length ?? 0;
  const totalMemories = goals + evidence + work;
  const signalsAvailable = body.signals?.length ?? 0;

  return {
    totalMemories,
    signalsAvailable,
    creamyComplete: !body.degraded && totalMemories > 0,
    degraded: Boolean(body.degraded),
    source: "persisted",
    detail: body.degraded ? "Partial Business Context — gaps must be disclosed in proposals." : undefined,
  };
}

export async function fetchAgentContinuitySnapshot(domain?: string): Promise<AgentContinuitySnapshot> {
  try {
    const qs = domain ? `?domain=${encodeURIComponent(domain)}` : "";
    const res = await fetch(`/api/spine/business-context${qs}`, { cache: "no-store" });
    if (!res.ok) {
      return continuityFromBusinessContextPayload(null);
    }
    const body = (await res.json()) as Parameters<typeof continuityFromBusinessContextPayload>[0];
    return continuityFromBusinessContextPayload(body);
  } catch {
    return continuityFromBusinessContextPayload(null);
  }
}
