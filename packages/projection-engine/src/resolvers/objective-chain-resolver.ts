/**
 * Objective Chain Resolver (G-12)
 *
 * Projection-engine-side resolution of an entity's place in the canon §13
 * lifecycle chain: Mission → Objectives → Goals → KPIs → Work.
 *
 * The resolver is deliberately a pure function over Spine-shaped input so it is
 * unit-testable and reusable from any bundle assembler (context-fetch threads
 * the selected entity's canonical attributes and its resolved related entities
 * through it). It NEVER fabricates an objective or goal: every field it emits is
 * traced back to Spine data. When the chain above KPIs is not resolvable the
 * resolver returns `chainComplete: false` and leaves objective/goal undefined —
 * the honest-partial discipline the G-12 first slice established.
 *
 * Chain edges (canon §13 / `spine_relationships`):
 *   - a KPI is `measured_by` its owning entity (or an entity `informs` a KPI)
 *   - a KPI is `part_of` a Goal
 *   - a Goal is `part_of` an Objective
 *   - an Objective is `part_of` the Mission
 */

/** Canonical relationship edge types that carry the objective chain. */
export const OBJECTIVE_CHAIN_EDGES = ["measured_by", "part_of", "informs"] as const;
export type ObjectiveChainEdge = (typeof OBJECTIVE_CHAIN_EDGES)[number];

/** Minimal Spine-shaped view of a related canonical entity. */
export interface ChainRelatedEntity {
  /** Canonical id of the related entity. */
  canonicalId: string;
  /** Canonical type, e.g. "Objective", "Goal", "KPI", "Mission". */
  canonicalType: string;
  /** Display label when the reader disclosed one; may be absent. */
  label?: string;
  /** Typed relationship from the anchor to this entity. */
  relationshipType: string;
  /** Optional business-priority signals carried on the related entity. */
  priority?: ObjectivePriority;
}

export type ObjectivePriority = "critical" | "high" | "medium" | "low";

/** Input the resolver walks. All fields are optional (honest partial). */
export interface ObjectiveChainInput {
  /** Canonical type of the anchor/selected entity. */
  anchorType?: string;
  /** Related canonical entities disclosed alongside the anchor. */
  relatedEntities?: ChainRelatedEntity[];
  /**
   * Objective/goal chain the projection engine already assembled onto the
   * anchor's canonical attributes (e.g. `objective_id`, `objective_label`,
   * `goal_id`, `goal_label`, `objective_priority`). This is the primary source
   * when the projection engine has flattened the chain onto the entity.
   */
  attributes?: Record<string, unknown>;
}

export interface ResolvedObjectiveChain {
  objectiveId?: string;
  objectiveLabel?: string;
  goalId?: string;
  goalLabel?: string;
  objectivePriority?: ObjectivePriority;
  /**
   * True only when the full Mission → Objectives → Goals → KPIs chain is present
   * for the entity (a governing objective AND goal AND at least one KPI are all
   * resolvable). False otherwise — KPI-only partial.
   */
  chainComplete: boolean;
}

function str(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : undefined;
}

function priority(value: unknown): ObjectivePriority | undefined {
  const v = typeof value === "string" ? value.toLowerCase() : undefined;
  return v === "critical" || v === "high" || v === "medium" || v === "low" ? v : undefined;
}

/** Case-insensitive canonical-type match. */
function isType(entity: ChainRelatedEntity, type: string): boolean {
  return entity.canonicalType.toLowerCase() === type.toLowerCase();
}

/**
 * Resolve the objective/goal chain for one entity from Spine data.
 *
 * Resolution precedence:
 *   1. Flattened attributes the projection engine already assembled onto the
 *      entity (objective_id/objective_label/goal_id/goal_label). These win
 *      because the engine has already walked the graph.
 *   2. Related canonical entities (Objective/Goal) reachable over the objective
 *      chain edges (part_of/measured_by/informs).
 *
 * A field is emitted only when it is actually present. `chainComplete` is true
 * only when a governing objective AND goal are both resolved AND at least one
 * KPI dimension is present (`hasKpi`).
 */
export function resolveObjectiveChain(
  input: ObjectiveChainInput,
  hasKpi: boolean
): ResolvedObjectiveChain {
  const attributes = input.attributes ?? {};
  const related = input.relatedEntities ?? [];

  // 1. Flattened attributes (primary source).
  let objectiveId = str(attributes.objective_id);
  let objectiveLabel = str(attributes.objective_label) ?? str(attributes.objective_name);
  let goalId = str(attributes.goal_id);
  let goalLabel = str(attributes.goal_label) ?? str(attributes.goal_name);
  let objectivePriority = priority(attributes.objective_priority) ?? priority(attributes.priority);

  // 2. Related canonical entities over the chain edges.
  const chainEdges = new Set<string>(OBJECTIVE_CHAIN_EDGES);
  for (const entity of related) {
    if (!chainEdges.has(entity.relationshipType)) continue;
    if (isType(entity, "Objective")) {
      objectiveId ??= str(entity.canonicalId);
      objectiveLabel ??= str(entity.label);
      objectivePriority ??= entity.priority;
    } else if (isType(entity, "Goal")) {
      goalId ??= str(entity.canonicalId);
      goalLabel ??= str(entity.label);
    }
  }

  // chainComplete only when the full chain above KPIs is present.
  const chainComplete = Boolean(objectiveId && goalId && hasKpi);

  return {
    ...(objectiveId ? { objectiveId } : {}),
    ...(objectiveLabel ? { objectiveLabel } : {}),
    ...(goalId ? { goalId } : {}),
    ...(goalLabel ? { goalLabel } : {}),
    ...(objectivePriority ? { objectivePriority } : {}),
    chainComplete,
  };
}

/** Health of a KPI relative to its target, used for priority ranking. */
export interface KpiHealthInput {
  currentValue?: number;
  targetValue?: number;
  healthScore?: number;
  /** true if lower values are better (e.g. DSO, MTTR); default higher-is-better. */
  lowerIsBetter?: boolean;
}

/** Signals that feed the business-priority ranking of an entity's work. */
export interface PriorityRankingInput {
  objectivePriority?: ObjectivePriority;
  kpis?: KpiHealthInput[];
  /** Nearest due date on the entity's Work (ISO 8601), if any. */
  workDueDate?: string;
  /** Evaluation instant (defaults to now) for due-date proximity. */
  now?: Date;
}

const OBJECTIVE_PRIORITY_WEIGHT: Record<ObjectivePriority, number> = {
  critical: 40,
  high: 25,
  medium: 12,
  low: 4,
};

/**
 * Compute a business-priority rank (1 = highest) for an entity's work.
 *
 * Ranking rule (explicit, tested):
 *   score = objectivePriorityWeight
 *         + kpiBreachSeverity  (how far any governing KPI is from target)
 *         + dueDateUrgency     (nearer/overdue Work due dates score higher)
 *
 * The rank buckets the score:
 *   score ≥ 60 → 1, ≥ 40 → 2, ≥ 20 → 3, ≥ 5 → 4, else 5.
 *
 * Returns `undefined` when NO ranking input exists — never a guessed rank.
 */
export function computePriorityRank(input: PriorityRankingInput): number | undefined {
  const hasObjective = Boolean(input.objectivePriority);
  const kpis = input.kpis ?? [];
  // A KPI is a business-priority input only when its breach can be assessed:
  // a health_score, or both a current and target value. A lone current value
  // carries no priority signal, so it must not, by itself, produce a rank.
  const hasKpi = kpis.some(
    (k) =>
      typeof k.healthScore === "number" ||
      (typeof k.currentValue === "number" && typeof k.targetValue === "number")
  );
  const hasDue = Boolean(input.workDueDate && Number.isFinite(Date.parse(input.workDueDate)));

  if (!hasObjective && !hasKpi && !hasDue) return undefined;

  let score = 0;

  if (input.objectivePriority) {
    score += OBJECTIVE_PRIORITY_WEIGHT[input.objectivePriority];
  }

  // KPI breach severity: 0..30 based on the worst governing KPI.
  let worstBreach = 0;
  for (const kpi of kpis) {
    const breach = kpiBreachSeverity(kpi);
    if (breach > worstBreach) worstBreach = breach;
  }
  score += worstBreach;

  // Due-date urgency: overdue/imminent Work raises priority (0..25).
  if (hasDue) {
    const now = input.now ?? new Date();
    const dueMs = Date.parse(input.workDueDate as string);
    const days = (dueMs - now.getTime()) / 86_400_000;
    if (days <= 0) score += 25; // overdue
    else if (days <= 3) score += 18;
    else if (days <= 7) score += 12;
    else if (days <= 30) score += 6;
    else score += 2;
  }

  if (score >= 60) return 1;
  if (score >= 40) return 2;
  if (score >= 20) return 3;
  if (score >= 5) return 4;
  return 5;
}

/** 0..30 severity of a KPI missing its target (health-score aware). */
function kpiBreachSeverity(kpi: KpiHealthInput): number {
  if (typeof kpi.healthScore === "number") {
    // health_score is a 0..100 dimension; lower health = higher severity.
    const clamped = Math.max(0, Math.min(100, kpi.healthScore));
    return Math.round(((100 - clamped) / 100) * 30);
  }
  if (typeof kpi.currentValue === "number" && typeof kpi.targetValue === "number") {
    if (kpi.targetValue === 0) return 0;
    const ratio = kpi.currentValue / kpi.targetValue;
    // Distance from target in the "worse" direction.
    const shortfall = kpi.lowerIsBetter ? ratio - 1 : 1 - ratio;
    if (shortfall <= 0) return 0; // meeting or beating target
    return Math.round(Math.min(1, shortfall) * 30);
  }
  return 0;
}
