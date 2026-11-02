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

export function continuityFromBusinessContextPayload(body: unknown): AgentContinuitySnapshot {
  const context =
    body && typeof body === "object" && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : null;
  const collections = ["goals", "evidence", "signals", "work", "kpis"] as const;
  const valid =
    context &&
    collections.some((key) => Array.isArray(context[key])) &&
    collections.every((key) => context[key] === undefined || Array.isArray(context[key])) &&
    (context.degraded === undefined || typeof context.degraded === "boolean");

  if (!valid || !context) {
    return {
      totalMemories: 0,
      signalsAvailable: 0,
      creamyComplete: false,
      degraded: true,
      source: "unavailable",
      detail: "Business Context unavailable — only a dry run is available; no live dispatch.",
    };
  }

  const count = (value: unknown) => (Array.isArray(value) ? value.length : 0);
  const totalMemories = count(context.goals) + count(context.evidence) + count(context.work);
  const signalsAvailable = count(context.signals);

  return {
    totalMemories,
    signalsAvailable,
    creamyComplete: !context.degraded && totalMemories > 0,
    degraded: Boolean(context.degraded),
    source: "persisted",
    detail: context.degraded
      ? "Partial Business Context — gaps must be disclosed in proposals."
      : undefined,
  };
}

export async function fetchAgentContinuitySnapshot(
  domain?: string
): Promise<AgentContinuitySnapshot> {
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
