// Objective Chain Resolver (G-12 / FEAT-005)
//
// ADR-2026-09-01-01 makes business context the PRIMARY dimension of every
// context action: "Priority follows business context." The BusinessContextEnricher
// already produces the per-domain Mission -> Objectives -> Goals -> KPIs lattice
// for the workbench projection. This resolver answers the §13 lifecycle-chain
// question for a SINGLE selected entity: which objective/goal do the entity's
// KPIs roll up to, and where does that objective rank by business priority?
//
// FROZEN INVARIANT (degraded != empty): when no objective resolves for the
// selected entity, this returns null. Callers must keep chainComplete:false
// (honest partial) rather than fabricate an objective/goal/rank.

import type { BusinessContext } from "../enrichers/business-context-enricher";
import type { BusinessGoal, BusinessKPI, BusinessObjective } from "../types/index";

/**
 * A resolved lifecycle chain for one selected entity: the objective and goal
 * its KPIs roll up to, plus a deterministic 1-based business-priority rank.
 * All fields present means the full Mission -> Objectives -> Goals -> KPIs
 * chain is anchored for this entity (chainComplete can flip to true).
 */
export interface EntityObjectiveChain {
  objectiveId: string;
  objectiveLabel: string;
  goalId: string;
  goalLabel: string;
  /** 1 = highest business priority among the domain's objectives. */
  priorityRank: number;
  /** Canonical KPI identifiers under the resolved goal that anchored the chain. */
  matchedKpiIds: string[];
}

/** Input describing the selected entity for chain resolution. */
export interface SelectedEntityChainInput {
  /** Canonical entity type, e.g. "Account", "Deal", "Invoice", "Ticket". */
  entityType?: string;
  /** Optional explicit goal id the entity's KPI records already point at. */
  goalId?: string;
  /** Optional explicit KPI ids the entity carries (from first-class KPI records). */
  kpiIds?: string[];
}

const PRIORITY_ORDER: Record<BusinessObjective["priority"], number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

/**
 * Deterministic 1-based business-priority ranking of the domain's objectives.
 * Ordered by objective priority (critical first), tie-broken by objective id so
 * the rank is stable across identical priorities. Rank 1 = highest priority.
 */
function rankObjectivesByBusinessPriority(objectives: BusinessObjective[]): Map<string, number> {
  const sorted = [...objectives].sort((a, b) => {
    const byPriority = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
    if (byPriority !== 0) return byPriority;
    return a.id.localeCompare(b.id);
  });
  const ranks = new Map<string, number>();
  sorted.forEach((objective, index) => ranks.set(objective.id, index + 1));
  return ranks;
}

/**
 * Resolve the objective/goal chain a selected entity's KPIs roll up to.
 *
 * Resolution order (most specific first):
 *   1. explicit goalId on the entity -> the goal's objective;
 *   2. explicit kpiIds on the entity -> the KPI's goal -> objective;
 *   3. the entity's canonical type matched to KPIs tagged with that entity_type
 *      -> the highest-business-priority goal/objective among those matches.
 *
 * Returns null when nothing resolves (honest partial — never fabricated).
 */
export function resolveEntityObjectiveChain(
  entity: SelectedEntityChainInput,
  context: BusinessContext | null | undefined
): EntityObjectiveChain | null {
  if (!context) return null;
  const { objectives, goals, kpis } = context;
  if (!objectives.length || !goals.length) return null;

  const goalById = new Map<string, BusinessGoal>(goals.map((g) => [g.id, g]));
  const objectiveById = new Map<string, BusinessObjective>(objectives.map((o) => [o.id, o]));
  const ranks = rankObjectivesByBusinessPriority(objectives);

  const build = (
    goal: BusinessGoal,
    matchedKpiIds: string[]
  ): EntityObjectiveChain | null => {
    const objective = objectiveById.get(goal.objective_id);
    if (!objective) return null;
    const priorityRank = ranks.get(objective.id);
    if (priorityRank === undefined) return null;
    return {
      objectiveId: objective.id,
      objectiveLabel: objective.name,
      goalId: goal.id,
      goalLabel: goal.name,
      priorityRank,
      matchedKpiIds,
    };
  };

  // 1. explicit goal id on the entity.
  if (entity.goalId) {
    const goal = goalById.get(entity.goalId);
    if (goal) {
      const kpiIds = kpis.filter((k) => k.goal_id === goal.id).map((k) => k.id);
      const chain = build(goal, kpiIds);
      if (chain) return chain;
    }
  }

  // 2. explicit KPI ids on the entity.
  if (entity.kpiIds && entity.kpiIds.length) {
    const kpiIdSet = new Set(entity.kpiIds);
    const matched = kpis.filter((k) => kpiIdSet.has(k.id));
    const chain = bestChainForKpis(matched, goalById, build);
    if (chain) return chain;
  }

  // 3. entity type -> KPIs tagged with that canonical entity_type.
  if (entity.entityType) {
    const wanted = entity.entityType.toLowerCase();
    const matched = kpis.filter((k) => (k.entity_type || "").toLowerCase() === wanted);
    const chain = bestChainForKpis(matched, goalById, build);
    if (chain) return chain;
  }

  return null;
}

/**
 * Among the goals reachable from the matched KPIs, choose the one whose
 * objective has the highest business priority. Deterministic: ties broken by
 * goal id. Returns null when no matched KPI maps to a known goal.
 */
function bestChainForKpis(
  matched: BusinessKPI[],
  goalById: Map<string, BusinessGoal>,
  build: (goal: BusinessGoal, matchedKpiIds: string[]) => EntityObjectiveChain | null
): EntityObjectiveChain | null {
  const kpisByGoal = new Map<string, string[]>();
  for (const kpi of matched) {
    const goal = goalById.get(kpi.goal_id);
    if (!goal) continue;
    const bucket = kpisByGoal.get(goal.id);
    if (bucket) bucket.push(kpi.id);
    else kpisByGoal.set(goal.id, [kpi.id]);
  }
  if (!kpisByGoal.size) return null;

  let best: EntityObjectiveChain | null = null;
  for (const [goalId, kpiIds] of kpisByGoal) {
    const goal = goalById.get(goalId);
    if (!goal) continue;
    const chain = build(goal, kpiIds);
    if (!chain) continue;
    if (!best || chain.priorityRank < best.priorityRank) {
      best = chain;
    }
  }
  return best;
}
