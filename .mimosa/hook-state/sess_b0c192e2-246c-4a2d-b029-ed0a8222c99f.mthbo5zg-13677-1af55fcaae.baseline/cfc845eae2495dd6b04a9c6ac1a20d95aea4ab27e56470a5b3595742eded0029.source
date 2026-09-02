import type { GovernanceDecisionOutcome } from "@integratewise/capability";

/**
 * Projection Engine — Canonical Types
 *
 * The Projection Engine composes the Shared Workbench from the Adaptive Spine.
 * It assembles, resolves, enriches, and evaluates the operational surface
 * that both the Human User and the Twin collaborate over.
 *
 * This is NOT a database query layer. It is the composition layer.
 */

// ─── Canonical Entities (from Spine) ──────────────────────────────────────────

export interface SpineEntity {
  id: string;
  entity_type: string;
  name: string;
  status: string;
  metadata: Record<string, unknown>;
  updated_at: string;
  provenance: EntityProvenance;
}

export interface EntityProvenance {
  source_tool_id: string;
  source_tool_name: string;
  raw_id: string;
  synced_at: string;
  confidence: number;
}

// ─── Relationships (from Spine) ───────────────────────────────────────────────

export interface EntityRelationship {
  source_entity_id: string;
  source_entity_type: string;
  target_entity_id: string;
  target_entity_type: string;
  relationship_type: string; // 'owns', 'references', 'derived_from', 'parent_of', etc.
  strength: number; // 0-1 confidence
  created_at: string;
}

// ─── Knowledge & Memory (from IQ Hub) ─────────────────────────────────────────

export interface TopicSummary {
  id: string;
  topic_slug: string;
  topic_name: string;
  summary: string;
  key_decisions: string[];
  edge_cases: string[];
  open_questions: string[];
  terminology: Record<string, string>;
  conversation_count: number;
  embedding: number[];
  created_at: string;
  updated_at: string;
}

export interface Learning {
  id: string;
  topic: string;
  pattern: string;
  confidence: number;
  success_count: number;
  failure_count: number;
  conversation_ids: string[];
  embedding: number[];
  created_at: string;
  updated_at: string;
}

export interface Conversation {
  id: string;
  session_id: string;
  user_message: string;
  ai_response: string;
  ai_provider: string;
  topics: string[];
  embedding: number[];
  created_at: string;
}

// ─── Signals & Intelligence ───────────────────────────────────────────────────

export interface Signal {
  id: string;
  type: string;
  severity: "critical" | "high" | "medium" | "low";
  entity_id: string;
  entity_type: string;
  title: string;
  description: string;
  data: Record<string, unknown>;
  created_at: string;
  acknowledged: boolean;
}

export interface Proposal {
  id: string;
  type: string;
  title: string;
  description: string;
  status: "pending" | "approved" | "rejected" | "executed";
  data: Record<string, unknown>;
  created_at: string;
  decided_at?: string;
  decided_by?: string;
}

// ─── Capabilities & Governance ────────────────────────────────────────────────

export interface Capability {
  id: string;
  label: string;
  description: string;
  category: string;
  requires_approval: boolean;
  approval_policy?: string;
  enabled: boolean;
}

/**
 * Projected governance state for one capability on the Workbench surface.
 *
 * `action` reuses the canonical Governance vocabulary. This is a projection for
 * display, never an authorization — execution still requires a Governance
 * decision issued against an immutable execution plan.
 */
export interface GovernanceStateProjection {
  action: GovernanceDecisionOutcome;
  reason: string;
  required_approvers?: string[];
  policy_reference: string;
}

// ─── Workbench Composition Types ──────────────────────────────────────────────

/**
 * The Shared Workbench — the primary product abstraction.
 * Composed by the Projection Engine from the Adaptive Spine.
 * Consumed by both Human User and Twin.
 */
export interface SharedWorkbench {
  // Core identity
  tenant_id: string;
  workspace_id: string;
  projection_id: string;
  department: string;
  domain: string;

  // Operational surface
  entities: Record<string, SpineEntity[]>; // entity_type -> entities, JSON-safe
  relationships: EntityRelationship[];

  // Operational context
  tasks: SpineEntity[];
  signals: Signal[];
  proposals: Proposal[];

  // Knowledge & memory (IQ Hub)
  topic_summaries: TopicSummary[];
  learnings: Learning[];
  recent_conversations: Conversation[];

  // Capabilities & governance
  capabilities: Capability[];
  governance: GovernanceStateProjection[];

  // Metadata
  composed_at: string;
  composed_by: "projection-engine";
  projection_version: string;
}

/**
 * Department-specific view of the Shared Workbench.
 * The Projection Engine produces one per department.
 */
export interface DepartmentWorkbench extends SharedWorkbench {
  department: string;
  domain: string;
  resource_types: string[]; // from DOMAIN_RESOURCE_TYPES
  priority_signals: Signal[];
  key_metrics: Record<string, number>;
  readiness: DepartmentReadiness;
}

export interface DepartmentReadiness {
  department: string;
  label: string;
  overall_state: "off" | "adding" | "seeded" | "live";
  overall_score: number;
  buckets: ReadinessBucket[];
}

export interface ReadinessBucket {
  capability: string;
  state: "off" | "adding" | "seeded" | "live";
  label: string;
  coverage: number;
  completeness: number;
  freshness: number;
  confidence: number;
  score: number;
}

// ─── Projection Engine Request/Response ───────────────────────────────────────

export interface ProjectionRequest {
  tenant_id: string;
  department: string;
  user_id?: string; // for permission filtering
  include?: ProjectionIncludes;
  options?: ProjectionOptions;
}

export interface ProjectionIncludes {
  entities?: boolean;
  relationships?: boolean;
  knowledge?: boolean;
  signals?: boolean;
  capabilities?: boolean;
  governance?: boolean;
}

export interface ProjectionOptions {
  entity_limit?: number;
  signal_severity?: SignalSeverity[];
  knowledge_topics?: string[];
  freshness_threshold_hours?: number;
}

export type SignalSeverity = "critical" | "high" | "medium" | "low";

export interface ProjectionResponse {
  workbench: DepartmentWorkbench;
  metadata: ProjectionMetadata;
}

export interface ProjectionMetadata {
  composed_at: string;
  projection_version: string;
  source_tenants: string[];
  entity_counts: Record<string, number>;
  signal_counts: Record<string, number>;
  knowledge_topics: number;
  compose_duration_ms: number;
  cache_hits: string[];
  cache_misses: string[];
}

// ─── Assembler/Resolver/Enricher Interfaces ──────────────────────────────────

export interface EntityAssembler {
  assemble(request: ProjectionRequest): Promise<SpineEntity[]>;
}

export interface RelationshipResolver {
  resolve(entities: SpineEntity[], request: ProjectionRequest): Promise<EntityRelationship[]>;
}

export interface KnowledgeEnricher {
  enrich(
    entities: SpineEntity[],
    request: ProjectionRequest
  ): Promise<{
    topic_summaries: TopicSummary[];
    learnings: Learning[];
    conversations: Conversation[];
  }>;
}

export interface SignalEnricher {
  enrich(entities: SpineEntity[], request: ProjectionRequest): Promise<Signal[]>;
}

export interface CapabilityResolver {
  resolve(request: ProjectionRequest): Promise<Capability[]>;
}

export interface GovernanceEvaluator {
  evaluate(
    capabilities: Capability[],
    request: ProjectionRequest
  ): Promise<GovernanceStateProjection[]>;
}

export interface ReadinessCalculator {
  calculate(
    entities: SpineEntity[],
    signals: Signal[],
    request: ProjectionRequest
  ): Promise<DepartmentReadiness>;
}
