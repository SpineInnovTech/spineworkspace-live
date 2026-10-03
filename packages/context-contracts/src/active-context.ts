// Context Assembly: Workbench + Agents contribute to ActiveContextBundle, not just consume it.
// Workbench selection (entity_spine_id + view context) anchors fetchContext.
// Twin/Agent OODA traverses spine_relationships + source_links + memory to assemble context.
// MCP Pool + ADK orchestrator enable tool-to-tool + agent-to-agent continuity across connected sources.
// Human selects entity → Workbench resolves role-specific View → context:fetch assembles bundle →
// Twin reasons → governed capability acts → receipt returns → Spine updated → next user/tool continues.

import type {
  Entity360FormationAssessment,
  Entity360Projection,
  EntityContext,
  EntityContextUncertainty,
} from "@spineworkspace/types";

export const ACTIVE_CONTEXT_CONTRACT_VERSION = "active-context.v1" as const;

export type JsonPrimitive = null | boolean | number | string;
export type JsonValue = JsonPrimitive | JsonValue[] | { [key: string]: JsonValue };

export type ContextScope =
  | "entity"
  | "relationships"
  | "knowledge"
  | "memory"
  | "evidence"
  | "capabilities"
  | "entity360"
  | "ai_output";

/** Identity and authority derived by Gateway from the One Access session. */
export interface PrincipalContext {
  principalId: string;
  sessionId: string;
  roles: string[];
  permissions: string[];
  /** Present only when derived from the trusted One Access/Gateway identity. */
  workspaceId?: string;
}

export interface ProjectionContext {
  projectionId: string;
  viewId?: string;
  requestedScopes: ContextScope[];
  relationshipTraversal: {
    requested: number;
    applied: number;
    maximum: number;
  };
}

export interface SelectionContext {
  entityId: string;
  entityType?: string;
  fields: Record<string, JsonValue>;
}

/** Shared authority vocabulary: who vouches for this item. */
export type ContextAuthority =
  | "system_of_record"
  | "canonical"
  | "derived"
  | "user_supplied";

/**
 * Role of a bundle item: what it may be used for downstream.
 * Truth roles anchor reasoning; context roles enrich it. A retrieval result,
 * summary, or cache entry must never carry a truth role.
 */
export type ContextItemRole =
  | "canonical_fact"
  | "observed_provider_state"
  | "evidence_artifact"
  | "normalized_observation"
  | "derived_signal"
  | "memory_candidate"
  | "approved_memory"
  | "context_item"
  | "agent_proposal"
  | "execution_outcome"
  | "reconciliation_result";

/** Governance lifecycle for memory surfaced in context. */
export type MemoryGovernanceState = "staging" | "approved";

export interface KnowledgeItem {
  knowledgeId: string;
  summary: string;
  sourceRefs: string[];
  confidence?: number;
  /** Authority of the retrieved material; retrieval is derived by default. */
  authority?: ContextAuthority;
  /** Retrieval results are context, never canonical facts. */
  role?: ContextItemRole;
  /** Present when the item passed org-memory governance. */
  governanceState?: MemoryGovernanceState;
}

export interface KnowledgeContext {
  items: KnowledgeItem[];
  completeness: "none" | "partial" | "complete";
  missingSources: string[];
}

export interface MemoryItem {
  memoryId: string;
  summary: string;
  sourceRefs: string[];
  observedAt: string;
  confidence?: number;
  /** Request memory is derived context; only approved org memory is canonical-adjacent. */
  authority?: ContextAuthority;
  /** memory_candidate until it passes governed promotion to approved_memory. */
  role?: ContextItemRole;
  governanceState?: MemoryGovernanceState;
  /** Which plane wrote this entry (request context vs governed org memory). */
  writeAuthority?: string;
  /** Governance approval that promoted this entry, when present. */
  approvalId?: string;
}

export interface MemoryScopes {
  session: MemoryItem[];
  user: MemoryItem[];
  work: MemoryItem[];
  entity: MemoryItem[];
  organization: MemoryItem[];
}

export interface EvidenceItem {
  evidenceId: string;
  sourceRef: string;
  observedAt: string;
  freshness: "live" | "recent" | "stale" | "historical";
  authority: ContextAuthority;
  summary?: string;
  redacted: boolean;
  /** Evidence substantiates truth; it is not itself the canonical record. */
  role?: ContextItemRole;
}

/** AI output is usable only when every referenced evidence item is in this bundle. */
export interface EvidenceBoundOutput {
  outputId: string;
  content: string;
  evidenceIds: string[];
  uncertainty: EntityContextUncertainty[];
}

export interface EvidenceContext {
  items: EvidenceItem[];
  aiOutputs: EvidenceBoundOutput[];
}

export interface EffectiveCapability {
  capabilityId: string;
  allowed: boolean;
  reason: string;
  requiresApproval: boolean;
}

export interface PolicySnapshot {
  policyId: string;
  version: string;
  evaluatedAt: string;
  maximumRelationshipDepth: number;
  redactedFields: string[];
  allowDegradedEntity360: boolean;
  allowedScopes: ContextScope[];
}

export interface FreshnessSource {
  sourceRef: string;
  observedAt: string;
  status: "live" | "recent" | "stale" | "historical";
}

export interface FreshnessSummary {
  status: "live" | "recent" | "stale" | "historical" | "mixed" | "unknown";
  sources: FreshnessSource[];
  degradedEntity360?: {
    returned: boolean;
    lastFormedAt?: string;
    snapshotAgeSeconds?: number;
    expiresAt?: string;
    storedFreshness?: Omit<FreshnessSummary, "degradedEntity360">;
  };
}

export interface UncertaintySummary {
  items: EntityContextUncertainty[];
  unresolvedLinkCount: number;
}

export type ContextualReturnOwnerKind = "section" | "record" | "selection" | "signal" | "canvas";

/** Correlation only: this value never grants authority independently of the bundle. */
export type ContextualReturnOwner = {
  kind: ContextualReturnOwnerKind;
  id: string;
} & Record<string, JsonValue>;

/** Opaque browser navigation state is round-tripped, never inferred from business truth. */
export interface ReturnState {
  route: string;
  projectionId?: string;
  selectionId?: string;
  scrollOffset?: number;
  owner?: ContextualReturnOwner;
  [key: string]: JsonValue | undefined;
}

/**
 * One bounded, authorized context response. Entity Context remains available
 * regardless of Entity 360 maturity; Entity 360 is optional and policy-gated.
 */
/**
 * The selected entity's alignment to the business objective chain (canon §1A,
 * §13). G-12 first slice: KPI measures are projected from entity dimensions;
 * the objective/goal chain above them is populated once the lifecycle chain
 * lands. `chainComplete: false` says honestly that the chain is partial.
 */
export interface BusinessKpiAlignment {
  /** Canonical KPI dimension name, e.g. "target_value", "health_score". */
  dimension: string;
  label: string;
  targetValue?: number;
  currentValue?: number;
  unit?: string;
  healthScore?: number;
  targetDate?: string;
}

export interface BusinessContextAlignment {
  objectiveId?: string;
  objectiveLabel?: string;
  goalId?: string;
  goalLabel?: string;
  /** Rank among the objective's active work (1 = highest business priority). */
  priorityRank?: number;
  kpis: BusinessKpiAlignment[];
  /** False until the full Mission → Objectives → Goals → KPIs chain is populated. */
  chainComplete: boolean;
  source: "projection_engine" | "unavailable";
}

/**
 * Canonical Business Context read from Neon for this tenant and entity.
 * D1 remains the edge operational cache. KV is never this record.
 */
export interface CanonicalSpineContext {
  plane: "neon";
  role: "canonical_fact";
  tenantId: string;
  entityId: string;
  record: Record<string, JsonValue>;
  queriedAt: string;
}

export interface ActiveContextBundle {
  contextId: string;
  tenantId: string;
  principal: PrincipalContext;
  projection: ProjectionContext;
  selection: SelectionContext;
  entityContext: EntityContext;
  entity360: Entity360Projection | null;
  formation: Entity360FormationAssessment;
  knowledge: KnowledgeContext;
  memory: MemoryScopes;
  evidence: EvidenceContext;
  capabilities: EffectiveCapability[];
  policy: PolicySnapshot;
  freshness: FreshnessSummary;
  uncertainty: UncertaintySummary;
  returnState: ReturnState;
  /** Business-context alignment of the selected entity (Tier-0; optional for
   *  backward compatibility — assemblers populate it, consumers may rely on it). */
  businessContext?: BusinessContextAlignment | null;
  /** Present when the fabric query reached Neon for this tenant. */
  canonicalSpine?: CanonicalSpineContext | null;
  expiresAt: string;
}
