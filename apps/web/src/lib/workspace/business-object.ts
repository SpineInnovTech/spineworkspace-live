/**
 * Workspace Interaction Model
 *
 * The core primitive of the IntegrateWise workspace.
 * Users work with Business Objects, not database records.
 * Operations are first-class. CRUD is secondary.
 *
 * Architecture:
 *   Business Object
 *       ├── Information (canonical fields)
 *       ├── Workspace Operations (what users do)
 *       ├── Timeline (narrative history)
 *       ├── Relationships (entity graph)
 *       ├── Memory (AI observations)
 *       ├── Evidence (source provenance)
 *       ├── Twin (embedded context)
 *       └── Decisions (what needs judgment)
 *
 * The user never sees "HubSpot contact" or "Salesforce deal."
 * They see "Customer" or "Opportunity."
 * Providers are invisible infrastructure.
 */

// ─── Business Object Types ───────────────────────────────────────────────────

export type BusinessObjectType =
  | "customer"
  | "opportunity"
  | "ticket"
  | "task"
  | "project"
  | "contract"
  | "invoice"
  | "vendor"
  | "campaign"
  | "lead"
  | "document"
  | "event"
  | "risk"
  | "insight"
  | "person"
  | "account";

export type AttentionState = "observe" | "assist" | "execute";
export type OperationalClimate =
  | "calm"
  | "building_momentum"
  | "needs_decisions"
  | "executing"
  | "recovering"
  | "waiting";

// ─── Business Object Definition ──────────────────────────────────────────────

export interface BusinessObject {
  /** Unique identifier */
  id: string;
  /** Type of business object */
  type: BusinessObjectType;
  /** Display name */
  name: string;
  /** Current attention state */
  attentionState: AttentionState;
  /** Confidence score (0-100) for AI-populated fields */
  confidence: number;
  /** Canonical fields (Spine truth) */
  fields: BusinessObjectField[];
  /** Available workspace operations */
  operations: WorkspaceOperation[];
  /** Active decisions requiring judgment */
  decisions: Decision[];
  /** Timeline entries */
  timeline: TimelineEntry[];
  /** Related business objects */
  relationships: Relationship[];
  /** Twin context (embedded, not sidebar) */
  twin?: TwinContext;
  /** Evidence sources */
  evidence: EvidenceItem[];
  /** Provider mappings (invisible to user) */
  providerMapping: ProviderMapping[];
}

// ─── Fields ──────────────────────────────────────────────────────────────────

export type FieldOrigin = "spine" | "memory" | "hybrid";

export interface BusinessObjectField {
  id: string;
  label: string;
  value: unknown;
  origin: FieldOrigin;
  /** Confidence score for memory fields (null for spine truth) */
  confidence: number | null;
  /** Evidence backing this field */
  evidence?: EvidenceItem[];
  /** Whether this field is editable in the workspace */
  editable: boolean;
}

// ─── Workspace Operations ────────────────────────────────────────────────────

export type OperationFamily =
  | "communication"
  | "collaboration"
  | "productivity"
  | "documents"
  | "business"
  | "ai";

export interface WorkspaceOperation {
  id: string;
  label: string;
  icon: string;
  family: OperationFamily;
  /** Whether this operation is currently available */
  available: boolean;
  /** Resolved capability ID (runtime detail, not user-facing) */
  capabilityId?: string;
  /** Provider (invisible to user) */
  provider?: string;
  /** Whether this operation requires approval */
  requiresApproval: boolean;
}

// ─── Decisions ───────────────────────────────────────────────────────────────

export type DecisionStatus = "pending" | "approved" | "declined" | "expired";

export interface Decision {
  id: string;
  /** What the decision is about */
  title: string;
  /** Why this decision matters */
  reasoning: string;
  /** What the Twin recommends */
  recommendation: string;
  /** Evidence supporting the recommendation */
  evidence: EvidenceItem[];
  /** Current status */
  status: DecisionStatus;
  /** When this decision was created */
  createdAt: string;
  /** When this decision expires */
  expiresAt?: string;
  /** The operation that will execute if approved */
  proposedOperation?: WorkspaceOperation;
}

// ─── Timeline ────────────────────────────────────────────────────────────────

export interface TimelineEntry {
  id: string;
  timestamp: string;
  /** Intent thread grouping (not chronological flat log) */
  intent: string;
  /** What happened */
  action: string;
  /** Who/what caused it */
  actor: "user" | "twin" | "system" | "connector";
  /** Source provider (invisible to user) */
  source?: string;
  /** Supporting evidence */
  evidence?: EvidenceItem[];
}

// ─── Relationships ───────────────────────────────────────────────────────────

export interface Relationship {
  id: string;
  /** Related business object */
  targetId: string;
  targetType: BusinessObjectType;
  targetName: string;
  /** Relationship type */
  relation: string;
}

// ─── Twin Context ────────────────────────────────────────────────────────────

export interface TwinContext {
  /** What the Twin knows */
  observations: string[];
  /** What the Twin recommends */
  recommendations: string[];
  /** Active proposals */
  proposals: Decision[];
  /** Confidence in current context */
  confidence: number;
}

// ─── Evidence ────────────────────────────────────────────────────────────────

export interface EvidenceItem {
  id: string;
  /** Source URL or identifier */
  source: string;
  /** Provider that generated this evidence (invisible to user) */
  provider: string;
  /** Raw text excerpt */
  excerpt: string;
  /** When this evidence was captured */
  capturedAt: string;
  /** Confidence in this evidence */
  confidence: number;
}

// ─── Provider Mapping (Invisible Infrastructure) ─────────────────────────────

export interface ProviderMapping {
  /** Internal capability ID */
  capabilityId: string;
  /** Provider name (hidden from user) */
  provider: string;
  /** External ID in the provider's system */
  externalId: string;
  /** Current sync status */
  syncStatus: "synced" | "syncing" | "stale" | "error";
}

// ─── Attention State Transitions ─────────────────────────────────────────────

/**
 * Observe → Assist
 * Twin discovers something. Workspace evolves quietly.
 * No blink. No sound. The object changes state.
 *
 * Assist → Execute
 * Human approves. Brief acknowledgment. Proposal dissolves into truth.
 *
 * Execute → Observe
 * Object settles back to breathing state. Result is now timeline.
 */
export function getNextAttentionState(
  current: AttentionState,
  event: "twin_discovers" | "human_approves" | "execution_complete"
): AttentionState {
  switch (current) {
    case "observe":
      return event === "twin_discovers" ? "assist" : current;
    case "assist":
      return event === "human_approves" ? "execute" : current;
    case "execute":
      return event === "execution_complete" ? "observe" : current;
  }
}

/**
 * Get visual indicator for attention state.
 * ○ = Observe (quiet)
 * ◐ = Assist (highlighted)
 * ● = Execute (movement)
 */
export function attentionStateIndicator(state: AttentionState): string {
  switch (state) {
    case "observe":
      return "○";
    case "assist":
      return "◐";
    case "execute":
      return "●";
  }
}

/**
 * Get ambient label for attention state.
 * Used by Ambient Pulse to communicate workspace climate.
 */
export function attentionStateLabel(state: AttentionState): string {
  switch (state) {
    case "observe":
      return "Watching";
    case "assist":
      return "Needs Judgment";
    case "execute":
      return "Executing";
  }
}

export type ColumnDef<T = any> = {
  id: string;
  header: string;
  accessor: string;
  width?: string;
  align?: "left" | "center" | "right";
  sortable?: boolean;
  hidden?: boolean;
  render?: (value: any, row: T) => React.ReactNode;
  sort?: (a: any, b: any) => number;
};
