/**
 * Continuity readiness for agent activation — derived from Business Context, not fixtures.
 */

import { domainForSlug } from "@/lib/projection-scope";

/** Resolve Work route names without turning an unknown domain into a tenant-wide read. */
export function agentBusinessContextDomain(domain?: string): string | undefined {
  if (!domain) return undefined;
  const key = domain.trim().toLowerCase();
  const workAliases: Record<string, string> = {
    salesops: "sales",
    "product-engineering": "productengineering",
    humanresources: "people",
    founderops: "executive",
  };
  const resolved = workAliases[key] ?? key;
  // Canonical labels (including Executive and CustomerSuccess) are already
  // accepted by fetchBusinessContext; unknown labels remain explicit errors.
  return domainForSlug(resolved) ?? resolved;
}

export interface AgentContinuitySnapshot {
  totalMemories: number;
  signalsAvailable: number;
  creamyComplete: boolean;
  degraded: boolean;
  source: "persisted" | "unavailable";
  detail?: string;
}

export function continuityFromBusinessContextPayload(body: unknown): AgentContinuitySnapshot {
  const envelope =
    body && typeof body === "object" && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : null;
  const context = envelope?.businessContext;
  const collections = ["goals", "evidence", "signals", "work", "kpis"] as const;
  const valid =
    context && typeof context === "object" && !Array.isArray(context) &&
    collections.every((key) => Array.isArray((context as Record<string, unknown>)[key])) &&
    (envelope?.source === "spine" || envelope?.source === "empty") &&
    typeof envelope?.degraded === "boolean";

  if (!valid || !context || !envelope) {
    return {
      totalMemories: 0,
      signalsAvailable: 0,
      creamyComplete: false,
      degraded: true,
      source: "unavailable",
      detail: "Business Context unavailable — only a dry run is available; no live dispatch.",
    };
  }

  const records = context as Record<string, unknown>;
  const count = (value: unknown) => (Array.isArray(value) ? value.length : 0);
  const totalMemories = count(records.goals) + count(records.evidence) + count(records.work);
  const signalsAvailable = count(records.signals);

  return {
    totalMemories,
    signalsAvailable,
    creamyComplete: !envelope.degraded && totalMemories > 0,
    degraded: envelope.degraded as boolean,
    source: "persisted",
    detail: envelope.degraded
      ? "Partial Business Context — gaps must be disclosed in proposals."
      : undefined,
  };
}

export async function fetchAgentContinuitySnapshot(
  domain?: string
): Promise<AgentContinuitySnapshot> {
  try {
    const contextDomain = agentBusinessContextDomain(domain);
    const qs = contextDomain ? `?domain=${encodeURIComponent(contextDomain)}` : "";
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
