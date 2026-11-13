/**
 * Learning Fabric contract. ADR-2026-11-13-03.
 *
 * Adaptive models rank what is likely to be useful. Spine, Governance, and
 * the Capability Fabric keep truth, permission, and execution.
 */

export const LEARNING_FABRIC_PHRASE =
  "Spine provides governed experience and outcomes. Neural adaptation learns from that experience. Agents consume learned policies and preferences. Governance decides what may change.";

export const LEARNING_AUTHORITIES = {
  spine: "what_is_true",
  governance: "what_is_allowed",
  capability_fabric: "what_can_be_done",
  adaptive_models: "what_is_likely_useful",
} as const;

export const PROHIBITED_LEARNING_TARGETS = [
  "rbac",
  "tenant_boundary",
  "governance_policy",
  "connection_binding_scope",
  "approval_requirement",
  "canonical_spine_record",
] as const;

export const ADAPTIVE_TARGETS = ["context", "strategy", "routing", "ranking", "preference"] as const;

export type ProhibitedLearningTarget = (typeof PROHIBITED_LEARNING_TARGETS)[number];
export type AdaptiveTarget = (typeof ADAPTIVE_TARGETS)[number];
export type LearningTarget = ProhibitedLearningTarget | AdaptiveTarget;
export type LearningSpeed = "fast" | "medium" | "slow";
export type LearnedEffect = "recommend" | "adapt_session" | "deploy_model";

export type LearningSignalSource =
  | "verified_outcome"
  | "agent_scratchpad"
  | "provider_response"
  | "unreconciled_action";

export interface LearningSignal {
  outcomeId: string;
  source: LearningSignalSource;
  reconciled: boolean;
  verified: boolean;
  demo?: boolean;
}

export interface LearnedChange {
  target: LearningTarget;
  effect: LearnedEffect;
  speed: LearningSpeed | "online_weight_update";
  governanceApproved: boolean;
}

export interface CapabilityRouteObservation {
  id: string;
  capability: string;
  authorized: boolean;
  success: number;
  latencyMs: number;
  cost: number;
  reconciliationQuality: number;
  failureRate: number;
  tenantPreference: number;
}

export interface RankedRoute {
  id: string;
  capability: string;
  score: number;
  reason: string;
  executable: false;
}

export interface ProjectionSectionRank {
  id: string;
  usefulness: number;
  authorized: true;
}

export interface AgentPerformanceRecord {
  agentId: string;
  taskType: string;
  capability: string;
  model: string;
  tools: string[];
  route: string;
  cost: number;
  latencyMs: number;
  success: boolean;
  humanCorrections: number;
  reconciliation: "matched" | "mismatch" | "pending";
  businessOutcome: string;
}

const PROHIBITED = new Set<string>(PROHIBITED_LEARNING_TARGETS);

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

function lowerIsBetter(value: number, min: number, max: number): number {
  if (max === min) return 1;
  return 1 - (value - min) / (max - min);
}

export function acceptLearningSignal(signal: LearningSignal): { accepted: boolean; reason: string } {
  if (signal.demo || signal.outcomeId.startsWith("demo_") || !signal.outcomeId.trim()) {
    return { accepted: false, reason: "Demo and unnamed outcomes are not training data." };
  }
  if (signal.source !== "verified_outcome" || !signal.reconciled || !signal.verified) {
    return {
      accepted: false,
      reason: "Learning consumes a Spine outcome only after readback and reconciliation.",
    };
  }
  return { accepted: true, reason: "Verified outcome." };
}

export function judgeLearnedChange(change: LearnedChange): { allowed: boolean; reason: string } {
  if (change.speed === "online_weight_update") {
    return {
      allowed: false,
      reason: "Weights update offline, after evaluation, a shadow test, and approval.",
    };
  }
  if (PROHIBITED.has(change.target)) {
    if (change.effect === "recommend") {
      return {
        allowed: true,
        reason: "A model may recommend a policy change. It cannot apply one.",
      };
    }
    return {
      allowed: false,
      reason: "Neural learning cannot change authority, permission, or canonical Spine records.",
    };
  }
  if (change.effect === "recommend") {
    return { allowed: true, reason: "A rank or route is a recommendation. It does not execute." };
  }
  if (change.effect === "adapt_session") {
    if (change.speed !== "fast") {
      return { allowed: false, reason: "Session adaptation is fast. Slower changes deploy a candidate model." };
    }
    if (change.target === "routing" || change.target === "strategy") {
      return {
        allowed: false,
        reason: "Routing and strategy stay recommendations until Capability Fabric and Governance accept them.",
      };
    }
    return {
      allowed: true,
      reason: "Fast adaptation may retune session ranking, context, and temporary preference.",
    };
  }
  if (!change.governanceApproved || change.speed === "fast") {
    return {
      allowed: false,
      reason: "A candidate model deploys only after Governance approval of a medium or slow train.",
    };
  }
  return { allowed: true, reason: "Approved candidate model. It does not rewrite Spine or permissions." };
}

export function rankCapabilityRoutes(routes: CapabilityRouteObservation[]): {
  recommended: RankedRoute | null;
  ranked: RankedRoute[];
  excluded: string[];
} {
  const excluded = routes.filter((route) => !route.authorized).map((route) => route.id);
  const eligible = routes.filter((route) => route.authorized);
  if (eligible.length === 0) return { recommended: null, ranked: [], excluded };

  const latencies = eligible.map((route) => route.latencyMs);
  const costs = eligible.map((route) => route.cost);
  const minLatency = Math.min(...latencies);
  const maxLatency = Math.max(...latencies);
  const minCost = Math.min(...costs);
  const maxCost = Math.max(...costs);

  const ranked = eligible
    .map((route) => {
      const success = clamp01(route.success);
      const reconciliation = clamp01(route.reconciliationQuality);
      const preference = clamp01(route.tenantPreference);
      const reliability = 1 - clamp01(route.failureRate);
      const latency = lowerIsBetter(route.latencyMs, minLatency, maxLatency);
      const cost = lowerIsBetter(route.cost, minCost, maxCost);
      const parts = [
        ["success", 0.3 * success],
        ["reconciliation", 0.2 * reconciliation],
        ["preference", 0.15 * preference],
        ["reliability", 0.15 * reliability],
        ["latency", 0.1 * latency],
        ["cost", 0.1 * cost],
      ] as const;
      const score = parts.reduce((sum, [, value]) => sum + value, 0);
      const strongest = parts.reduce((best, part) => (part[1] > best[1] ? part : best));
      return {
        id: route.id,
        capability: route.capability,
        score,
        reason: `Ranked for ${strongest[0]} among authorized routes.`,
        executable: false as const,
      };
    })
    .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));

  return { recommended: ranked[0] ?? null, ranked, excluded };
}

export function rankProjectionSections(
  sections: Array<{ id: string; authorized: boolean; usefulness: number }>
): ProjectionSectionRank[] {
  return sections
    .filter((section) => section.authorized)
    .map((section) => ({
      id: section.id,
      usefulness: clamp01(section.usefulness),
      authorized: true as const,
    }))
    .sort((a, b) => b.usefulness - a.usefulness || a.id.localeCompare(b.id));
}

export function signalFromPerformance(record: AgentPerformanceRecord): LearningSignal {
  const verified = record.reconciliation === "matched" || record.reconciliation === "mismatch";
  const demo = record.agentId.startsWith("demo_") || record.route.startsWith("demo_");
  return {
    outcomeId: `${record.agentId}:${record.capability}:${record.taskType}`,
    source: verified ? "verified_outcome" : "unreconciled_action",
    reconciled: record.reconciliation !== "pending",
    verified,
    demo,
  };
}
