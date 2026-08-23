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
} from "@integratewise/types";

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

export interface KnowledgeItem {
  knowledgeId: string;
  summary: string;
  sourceRefs: string[];
  confidence?: number;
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
  authority: "system_of_record" | "canonical" | "derived" | "user_supplied";
  summary?: string;
  redacted: boolean;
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
  expiresAt: string;
}
