/**
 * Continuity Service — Types
 *
 * CouchDB conversational memory layer for IntegrateWise.
 * Stores ephemeral session events before governance promotion.
 */

// ─── Core Event Types ───────────────────────────────────────────────────────

export type EventType =
  | "cognition.event"      // AI reasoning / twin output
  | "entity.event"         // Entity mutation observation
  | "governance.event"     // Approval / rejection / decision
  | "workflow.event"       // Automation execution trace
  | "communication.event"  // Messages / emails / chats
  | "continuity.event"     // Long-term memory reference
  | "system.event"         // Deployments / errors / runtime
  | "decision.event";      // Durable organizational decision

export type SessionStatus = "active" | "paused" | "closed" | "promoting";

export type TriageOutcome =
  | "retain_ephemeral"
  | "summarize"
  | "promote_to_knowledge"
  | "attach_artifact"
  | "update_doctrine"
  | "generate_projection"
  | "archive";

// ─── CouchDB Documents ──────────────────────────────────────────────────────

export interface CouchDocument {
  _id: string;
  _rev?: string;
  _deleted?: boolean;
  _exp?: number; // TTL timestamp (seconds since epoch)
  type: string;
  tenant_id: string;
  created_at: string;
}

/**
 * Individual event within a session.
 * Append-only. Never mutated.
 */
export interface SessionEvent extends CouchDocument {
  type: EventType;
  session_id: string;
  user_id: string;
  account_id?: string;
  timestamp: string;
  source: string; // e.g., "twin:claude", "user:web", "integration:hubspot"
  content: unknown; // Event-specific payload
  metadata?: Record<string, unknown>;
  lineage?: {
    parent_event_id?: string;
    root_session_id?: string;
    promoted_to?: string; // ID in Postgres if promoted
  };
}

/**
 * Session container — lightweight index of a conversation.
 * Updated on each new event (not append-only, but small).
 */
export interface SessionContainer extends CouchDocument {
  type: "session.container";
  user_id: string;
  account_id?: string;
  started_at: string;
  last_event_at: string;
  event_count: number;
  status: SessionStatus;
  tags: string[];
  summary?: string;
  triage_status?: "pending" | "in_review" | "approved" | "rejected";
  triage_outcome?: TriageOutcome;
}

/**
 * Continuity checkpoint — periodic snapshot of session state
 * for fast resumption without replaying all events.
 */
export interface ContinuityCheckpoint extends CouchDocument {
  type: "continuity.checkpoint";
  session_id: string;
  user_id: string;
  checkpoint_at: string;
  event_range: { from: string; to: string }; // event _id range
  compressed_state: string; // JSON-stringified state summary
  model_context_window?: string; // For AI session resumption
}

// ─── Service Types ──────────────────────────────────────────────────────────

export interface ContinuityConfig {
  couchDbUrl: string;
  couchDbUser: string;
  couchDbPassword: string;
  defaultTtlDays: number;
  maxEventsPerSession: number;
  checkpointInterval: number; // events between checkpoints
}

export interface WriteEventRequest {
  session_id?: string; // Omit to auto-create
  type: EventType;
  user_id: string;
  account_id?: string;
  content: unknown;
  source: string;
  metadata?: Record<string, unknown>;
  parent_event_id?: string;
}

export interface WriteEventResponse {
  event_id: string;
  session_id: string;
  rev: string;
  checkpoint_created?: string;
}

export interface SessionQuery {
  user_id?: string;
  account_id?: string;
  status?: SessionStatus;
  tags?: string[];
  since?: string; // ISO timestamp
  until?: string;
  limit?: number;
  offset?: number;
}

export interface SessionListResult {
  sessions: SessionContainer[];
  total: number;
  limit: number;
  offset: number;
}

export interface SessionEventsResult {
  session: SessionContainer;
  events: SessionEvent[];
  checkpoints: ContinuityCheckpoint[];
  event_count: number;
}

export interface TriageDecision {
  session_id: string;
  outcome: TriageOutcome;
  reason?: string;
  approved_by?: string;
  promoted_entities?: Array<{ type: string; id: string }>;
}
