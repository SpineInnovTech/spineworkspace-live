// ═══════════════════════════════════════════════════════════════════════════════
// SharedWorkbench Contract v1.0.0 — FROZEN
//
// This is the canonical, versioned contract for the SharedWorkbench.
// Every consumer imports this contract. No consumer may define its own shape.
//
// Owner: packages/projection-engine
// Status: FROZEN (2026-07-21)
// Change process: Bump version, update CHANGELOG.md, update projection-engine types
// ═══════════════════════════════════════════════════════════════════════════════

export const SHARED_WORKBENCH_VERSION = "1.0.0" as const;

// ─── Identity ────────────────────────────────────────────────────────────────

export interface WorkbenchIdentity {
  workspace_id: string;
  tenant_id: string;
  department: string;
  domain: string;
}

// ─── User ────────────────────────────────────────────────────────────────────

export interface WorkbenchUser {
  user_id: string;
  name: string;
  email: string;
  role: string;
  avatar_url?: string;
}

// ─── Entity ──────────────────────────────────────────────────────────────────

export interface WorkbenchEntity {
  id: string;
  entity_type: string;
  name: string;
  status?: string;
  metadata: Record<string, any>;
  source_tool?: string;
  source_id?: string;
  tenant_id: string;
  created_at: string;
  updated_at: string;
  provenance?: {
    source_tool_id: string;
    source_tool_name: string;
    raw_id: string;
    synced_at: string;
    confidence: number;
  };
}

// ─── Relationship ────────────────────────────────────────────────────────────

export interface WorkbenchRelationship {
  source_entity_id: string;
  target_entity_id: string;
  relationship_type: string;
  strength: number;
  source: "spine" | "knowledge" | "signal" | "manual";
  metadata?: Record<string, any>;
}

// ─── Timeline ────────────────────────────────────────────────────────────────

export interface WorkbenchTimelineEvent {
  id: string;
  type: string;
  title: string;
  description?: string;
  entity_id?: string;
  entity_type?: string;
  actor?: string;
  timestamp: string;
  metadata?: Record<string, any>;
}

// ─── Memory ──────────────────────────────────────────────────────────────────

export interface WorkbenchMemory {
  id: string;
  type: "conversation" | "learning" | "pattern" | "insight" | "decision";
  topic: string;
  content: string;
  confidence: number;
  source_entities: string[];
  created_at: string;
  last_validated: string;
}

// ─── Knowledge ───────────────────────────────────────────────────────────────

export interface WorkbenchTopicSummary {
  id: string;
  topic: string;
  summary: string;
  confidence: number;
  source_entities: string[];
  related_topics: string[];
  last_updated: string;
  conversation_count: number;
}

export interface WorkbenchLearning {
  id: string;
  topic: string;
  pattern: string;
  confidence: number;
  evidence_count: number;
  source_entities: string[];
  last_validated: string;
}

export interface WorkbenchConversation {
  id: string;
  topic: string;
  participants: string[];
  summary: string;
  key_decisions: string[];
  action_items: string[];
  timestamp: string;
  source: string;
}

export interface WorkbenchKnowledge {
  topic_summaries: WorkbenchTopicSummary[];
  learnings: WorkbenchLearning[];
  recent_conversations: WorkbenchConversation[];
  embeddings_available: boolean;
}

// ─── Signal ──────────────────────────────────────────────────────────────────

export interface WorkbenchSignal {
  id: string;
  entity_id: string;
  entity_type: string;
  category: string;
  severity: "critical" | "high" | "medium" | "low";
  title: string;
  description: string;
  source: string;
  timestamp: string;
  metadata?: Record<string, any>;
  actions?: Array<{
    type: "acknowledge" | "dismiss" | "investigate" | "delegate" | "create_task";
    label: string;
    payload?: Record<string, any>;
  }>;
  read?: boolean;
}

// ─── Capability ──────────────────────────────────────────────────────────────

export interface WorkbenchCapability {
  id: string;
  name: string;
  description: string;
  category: string;
  status: "available" | "configured" | "active" | "degraded" | "unavailable";
  required_connectors: string[];
  connected_connectors: string[];
  metadata?: Record<string, any>;
}

// ─── Governance ──────────────────────────────────────────────────────────────

export interface WorkbenchGovernanceDecision {
  capability_id: string;
  decision: "allowed" | "approval_required" | "denied" | "escalated";
  reason: string;
  approver?: string;
  expires_at?: string;
  conditions?: string[];
}

// ─── Action ──────────────────────────────────────────────────────────────────

export interface WorkbenchAction {
  id: string;
  capability_id: string;
  label: string;
  description: string;
  type: "button" | "menu" | "inline" | "bulk";
  requires_approval: boolean;
  parameters?: Array<{
    name: string;
    type: "string" | "number" | "boolean" | "select";
    label: string;
    required: boolean;
    options?: string[];
    default?: any;
  }>;
  metadata?: Record<string, any>;
}

// ─── Twin Context ────────────────────────────────────────────────────────────

export interface WorkbenchTwinContext {
  department: string;
  domain: string;
  entities: WorkbenchEntity[];
  relationships: WorkbenchRelationship[];
  signals: WorkbenchSignal[];
  memory: WorkbenchMemory[];
  knowledge: WorkbenchKnowledge;
  recent_proposals: Array<{
    id: string;
    type: string;
    title: string;
    description: string;
    status: "pending" | "approved" | "rejected" | "expired";
    created_by: string;
    created_at: string;
    expires_at?: string;
    metadata?: Record<string, any>;
  }>;
  active_capabilities: WorkbenchCapability[];
  governance_summary: WorkbenchGovernanceDecision[];
}

// ─── Readiness ───────────────────────────────────────────────────────────────

export interface WorkbenchReadinessBucket {
  capability: string;
  state: "off" | "adding" | "seeded" | "live";
  score: number;
  coverage: number;
  completeness: number;
  freshness: number;
  confidence: number;
  blockers: string[];
}

export interface WorkbenchReadiness {
  department: string;
  overall_score: number;
  overall_state: "off" | "adding" | "seeded" | "live";
  buckets: WorkbenchReadinessBucket[];
  calculated_at: string;
}

// ─── Provenance ──────────────────────────────────────────────────────────────

export interface WorkbenchProvenance {
  spine_read_at: string;
  knowledge_read_at: string;
  signals_read_at: string;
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

// ═══════════════════════════════════════════════════════════════════════════════
// SHARED WORKBENCH — The Canonical Composition Output
//
// This is the SINGLE output type of the Projection Engine.
// No package except the Projection Engine may construct this shape.
// Every downstream consumer imports this contract.
// ═══════════════════════════════════════════════════════════════════════════════

export interface SharedWorkbench {
  // Identity
  workspace_id: string;
  tenant_id: string;
  department: string;
  domain: string;
  user?: WorkbenchUser;

  // Canonical Spine State
  entities: Map<string, WorkbenchEntity[]>;
  relationships: WorkbenchRelationship[];
  timeline: WorkbenchTimelineEvent[];

  // Intelligence Layer
  memory: WorkbenchMemory[];
  knowledge: WorkbenchKnowledge;
  signals: WorkbenchSignal[];

  // Capability Layer
  capabilities: WorkbenchCapability[];
  governance: WorkbenchGovernanceDecision[];
  actions: WorkbenchAction[];

  // Twin Context
  twinContext: WorkbenchTwinContext;

  // Readiness
  readiness: WorkbenchReadiness;

  // Provenance
  provenance: WorkbenchProvenance;

  // Composition metadata
  composed_at: string;
  composed_by: string;
  projection_version: string;
}
