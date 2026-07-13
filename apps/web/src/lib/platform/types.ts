/**
 * Platform Facade — Typed Contract
 *
 * The UI consumes capability states only. Never exposes infrastructure
 * details (service names, worker names, env vars, binding failures).
 *
 * Product states only:
 *   context-assembling | awaiting-data | unavailable | ready |
 *   missing-evidence | high-confidence | risk-detected |
 *   proposed | approval-required | executing | complete
 */

// ─── Capability state ───────────────────────────────────────────────────────

export type CapabilityState =
  | "context-assembling"   // Spine is hydrating the entity
  | "awaiting-data"        // Waiting for connected system data
  | "unavailable"          // Intelligence not available for this entity
  | "ready"                // Fully hydrated, all context present
  | "missing-evidence"     // Intelligence present but gaps in evidence
  | "high-confidence"      // Strong signal, clear recommendation
  | "risk-detected"        // Anomaly or risk pattern identified
  | "proposed"             // Twin has generated a proposal
  | "approval-required"    // Governance gate active — human must act
  | "executing"            // Action in flight
  | "complete";            // Action executed and confirmed

// ─── Entity types ───────────────────────────────────────────────────────────

export type EntityType =
  | "lead"
  | "account"
  | "contact"
  | "opportunity"
  | "customer"
  | "work-item"
  | "deal"
  | "campaign"
  | "ticket";

export type LifecycleStage = string; // domain-specific (new/qualified/won/at-risk/etc.)

export interface EntityRef {
  id: string;
  type: EntityType;
  name: string;
  subtext?: string;        // company, org, project, etc.
}

// ─── Activity ───────────────────────────────────────────────────────────────

export type ActivityType =
  | "note"
  | "email"
  | "call"
  | "meeting"
  | "task"
  | "system"
  | "ai-observation"
  | "stage-change"
  | "connector-event";

export interface Activity {
  id: string;
  entityId: string;
  type: ActivityType;
  summary: string;
  detail?: string;
  user: string;
  timestamp: string;
  source?: string;         // "salesforce" | "hubspot" | "you" | "twin"
}

// ─── Intelligence ────────────────────────────────────────────────────────────

export interface EvidenceItem {
  id: string;
  label: string;
  value: string;
  source: string;
  confidence: number;      // 0–1
  gap?: boolean;           // true = evidence is missing
}

export interface Intelligence {
  state: CapabilityState;
  qualification?: string;  // e.g. "Qualified — strong ICP match"
  fit?: string;            // e.g. "First-fit: revenue ops, 50-500 seat"
  problem?: string;        // e.g. "Manual revenue reconciliation across 4 tools"
  currentSolution?: string;
  nextBestAction?: string;
  confidence: number;      // 0–1
  evidence: EvidenceItem[];
  gaps: string[];
  generatedAt?: string;
}

// ─── Proposal / Governance ──────────────────────────────────────────────────

export type ProposalStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "executing"
  | "complete"
  | "expired";

export interface Proposal {
  id: string;
  entityId: string;
  title: string;
  description: string;
  action: string;          // e.g. "send-email" | "update-stage" | "enrich"
  confidence: number;
  requiresApproval: boolean;
  policyLabel?: string;    // e.g. "Deal > $50k requires manager approval"
  status: ProposalStatus;
  evidence: EvidenceItem[];
  createdAt: string;
  expiresAt?: string;
}

// ─── Entity 360 ─────────────────────────────────────────────────────────────

export interface Score {
  value: number;           // 0–100
  label?: string;          // e.g. "Lead score" | "Health score" | "Risk score"
  trend?: "up" | "down" | "flat";
}

export interface Entity {
  id: string;
  type: EntityType;
  name: string;
  subtext?: string;
  email?: string;
  phone?: string;
  avatarInitials?: string;
  stage: LifecycleStage;
  stageLabel: string;
  score?: Score;
  tags?: string[];
  source?: string;
  connectedSystems?: string[];
  createdAt: string;
  updatedAt: string;
  // Domain-specific extended fields (typed per entity type on use)
  fields?: Record<string, unknown>;
}

// ─── Context lens ────────────────────────────────────────────────────────────

export interface ContextLens {
  id: string;
  label: string;           // "Revenue" | "Customer Success" | "Marketing"
  icon: string;            // lucide icon name
  entityTypes: EntityType[];
  stages?: string[];
  color?: string;          // CSS var or hex
}

// ─── Collection filter ───────────────────────────────────────────────────────

export interface CollectionFilter {
  id: string;
  label: string;
  stage?: LifecycleStage;
  count?: number;
}

// ─── Platform capability surface ────────────────────────────────────────────

export interface PlatformEntitiesQuery {
  type: EntityType;
  lens?: string;
  stage?: LifecycleStage;
  search?: string;
  limit?: number;
}

export interface PlatformEntitiesResult {
  entities: Entity[];
  total: number;
  state: CapabilityState;
}

export interface PlatformEntity360Result {
  entity: Entity;
  activities: Activity[];
  intelligence: Intelligence;
  proposals: Proposal[];
  state: CapabilityState;
}

export interface PlatformMutationResult {
  ok: boolean;
  entity?: Entity;
  queued?: boolean;        // true = written locally, pending sync
}

// ─── The platform facade interface ──────────────────────────────────────────

export interface Platform {
  // Entity collection
  getEntities(query: PlatformEntitiesQuery): Promise<PlatformEntitiesResult>;

  // Entity 360 (all panels for one entity)
  getEntity360(id: string, type: EntityType): Promise<PlatformEntity360Result>;

  // Mutations (local-first: instant UI, async sync)
  updateEntityStage(id: string, type: EntityType, stage: LifecycleStage): Promise<PlatformMutationResult>;
  logActivity(id: string, type: EntityType, summary: string): Promise<PlatformMutationResult>;

  // Governance
  approveProposal(proposalId: string): Promise<PlatformMutationResult>;
  rejectProposal(proposalId: string): Promise<PlatformMutationResult>;
}
