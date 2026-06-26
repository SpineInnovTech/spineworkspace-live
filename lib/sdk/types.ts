/**
 * @integratewise/sdk — Type Definitions
 * 
 * These are the frozen contracts that every frontend must respect.
 * No UI invents payloads; all interactions flow through these envelopes.
 */

// ============================================================================
// CORE TYPES
// ============================================================================

export type EntityId = string & { readonly __brand: 'EntityId' }
export type EntityType = 'Account' | 'Contact' | 'Deal' | 'Invoice' | 'Task' | 'Meeting' | 'Note' | string
export type CapabilityId = string & { readonly __brand: 'CapabilityId' }
export type TenantId = string & { readonly __brand: 'TenantId' }
export type MemoryRef = string & { readonly __brand: 'MemoryRef' }
export type ProposalId = string & { readonly __brand: 'ProposalId' }
export type ApprovalId = string & { readonly __brand: 'ApprovalId' }
export type ToolRef = string & { readonly __brand: 'ToolRef' }
export type ProviderRef = string & { readonly __brand: 'ProviderRef' }
export type WorkflowRef = string & { readonly __brand: 'WorkflowRef' }

export type ActorType = 'human' | 'twin' | 'service'
export type ActorId = string

export interface ActorRef {
  type: ActorType
  id: ActorId
}

export type MemoryScope = 'human' | 'twin' | 'org' | 'audit'
export type WorkbenchLens = 'Sales' | 'CS' | 'Finance' | 'Marketing' | 'Operations' | 'HR' | 'Executive' | 'Personal'

// ============================================================================
// FROZEN CONTRACT 1: PlatformRequest
// ============================================================================

export type PlatformOp = 'read' | 'write' | 'execute' | 'search' | 'subscribe'

export interface TraceMeta {
  traceId: string
  spanId: string
  parentSpan?: string
  timestamp: number
  userAgent?: string
}

export interface ContextRef {
  projection?: WorkbenchLens
  capability?: CapabilityId
  entity?: EntityId
  session?: string
}

export interface PlatformRequest<TKind extends PlatformOp = PlatformOp, TPayload = unknown> {
  id: string                          // idempotency key
  op: TKind                          // discriminated union
  payload: TPayload                  // op-specific body
  actor: ActorRef                    // who: human | twin | service
  tenant: TenantId                   // tenant boundary
  context: ContextRef                // workbench + capability context
  trace: TraceMeta                   // for audit + replay
}

// ============================================================================
// FROZEN CONTRACT 2: PlatformResponse
// ============================================================================

export interface PlatformError {
  code: string                        // e.g. 'UNAUTHORIZED' | 'NOT_FOUND' | 'GOVERNANCE_DENIED'
  message: string
  details?: Record<string, unknown>
  retryable: boolean
}

export interface AuditRef {
  memoryId: MemoryRef
  timestamp: number
  actor: ActorRef
  action: string
}

export interface ReplayHandle {
  requestId: string
  replayUrl: string
}

export interface PlatformResponse<TResult = unknown, TError = PlatformError> {
  requestId: string
  status: 'ok' | 'partial' | 'denied' | 'error'
  result?: TResult
  error?: TError
  cursor?: string                     // pagination token
  audit?: AuditRef
  replay?: ReplayHandle
}

// ============================================================================
// FROZEN CONTRACT 3: Capability
// ============================================================================

export type SemVer = string  // e.g. "1.4.0"

export interface GovernancePolicy {
  approval?: {
    required: boolean
    roles?: string[]
    threshold?: number
  }
  audit: {
    log: boolean
    retention: number  // seconds
  }
  scope?: {
    entityTypes?: EntityType[]
    maxBatch?: number
  }
  rateLimit?: {
    requests: number
    window: number  // seconds
  }
}

export interface Capability {
  id: CapabilityId
  version: SemVer
  name: string
  description: string
  projection: Projection[]            // how it renders per lens
  inputs: SchemaRef                   // input contract
  outputs: SchemaRef                  // output contract
  actions: ActionRef[]                // side-effecting verbs
  providers: ProviderRef[]            // external systems touched
  governance: GovernancePolicy        // approval + audit + scope
  examples?: Example[]
}

export interface Projection {
  lens: WorkbenchLens
  view: ViewSpec
}

export interface ViewSpec {
  fields: string[]
  layout?: 'grid' | 'list' | 'detail' | 'timeline'
  actions?: string[]
}

export interface ActionRef {
  verb: 'create' | 'update' | 'delete' | 'execute' | 'approve' | 'deny'
  capability: CapabilityId
}

export interface SchemaRef {
  $schema: 'http://json-schema.org/draft-07/schema#'
  [key: string]: unknown
}

export interface Example {
  name: string
  input: unknown
  output: unknown
}

// ============================================================================
// FROZEN CONTRACT 4: Entity
// ============================================================================

export interface Entity {
  id: EntityId
  type: EntityType
  tenant: TenantId
  fields: Record<string, unknown>
  memory: MemoryRef                   // link to memory boundary
  capabilities: CapabilityRef[]       // what this entity can do
  createdAt: number
  updatedAt: number
}

export interface EntityRef {
  id: EntityId
  type: EntityType
}

export interface EntityBundle {
  entity: Entity
  memory: Memory[]                    // linked memories
  signals: Signal[]                   // recent signals
  proposals: Proposal[]               // pending proposals
}

export interface CapabilityRef {
  id: CapabilityId
  version: SemVer
}

// ============================================================================
// FROZEN CONTRACT 5: Memory
// ============================================================================

export interface Memory {
  id: MemoryRef
  scope: MemoryScope                  // CRITICAL: human | twin | org | audit
  entity: EntityRef
  content: unknown                    // arbitrary JSON
  citations: EntityRef[]              // what this memory references
  ttl: number                         // seconds to live
  redaction: RedactionRule[]
  createdAt: number
  updatedAt: number
}

export interface RedactionRule {
  field: string
  roles?: string[]                    // who can see
  redactedValue?: string
}

export interface MemorySearchResult {
  hits: Array<{
    memory: Memory
    score: number
    highlight?: string
  }>
  total: number
  cursor?: string
}

// ============================================================================
// FROZEN CONTRACT 6: Proposal
// ============================================================================

export interface Proposal {
  id: ProposalId
  capability: CapabilityRef
  entity: EntityRef
  rationale: string
  proposedBy: ActorRef                // human OR twin
  approvals: ApprovalRef[]            // governance gates
  status: 'draft' | 'pending' | 'approved' | 'denied' | 'executed'
  args: unknown
  result?: unknown
  createdAt: number
  executedAt?: number
}

export interface ApprovalRef {
  id: ApprovalId
  actor: ActorRef
  status: 'pending' | 'approved' | 'denied' | 'request-info'
}

// ============================================================================
// FROZEN CONTRACT 7: Approval
// ============================================================================

export interface Approval {
  id: ApprovalId
  proposal: ProposalId
  actor: ActorRef
  decision: 'approve' | 'deny' | 'request-info'
  reason?: string
  at: number  // ISO timestamp
}

// ============================================================================
// FROZEN CONTRACT 8: Actions & Queries
// ============================================================================

export interface ToolAction {
  tool: ToolRef
  args: unknown
}

export interface ProviderAction {
  provider: ProviderRef
  args: unknown
  idempotencyKey?: string  // MANDATORY for replay
}

export interface SearchQuery {
  query: unknown
  scope: MemoryScope[]
  cursor?: string
  topK?: number
}

// ============================================================================
// SIGNALS (REACTIVE)
// ============================================================================

export interface Signal {
  type: string
  entity?: EntityRef
  capability?: CapabilityId
  payload: unknown
  timestamp: number
}

export interface WorkflowHandle {
  id: string
  state: 'pending' | 'running' | 'completed' | 'failed'
  result?: unknown
}

// ============================================================================
// ANALYTICS
// ============================================================================

export interface AnalyticsQuery {
  metric: string
  filters?: Record<string, unknown>
  period?: { start: number; end: number }
  groupBy?: string[]
}

export interface AnalyticsResult {
  data: Array<Record<string, unknown>>
  summary: {
    total: number
    average?: number
    trend?: 'up' | 'down' | 'flat'
  }
}

// ============================================================================
// STRATEGY / EXECUTIVE
// ============================================================================

export interface ExecSummary {
  period: string
  kpis: Record<string, unknown>
  risks: Array<{ id: string; severity: 'high' | 'medium' | 'low'; description: string }>
  opportunities: Array<{ id: string; value: number; description: string }>
  forecast: unknown
}

// ============================================================================
// SDK CLIENT OPTIONS
// ============================================================================

export type Runtime = 'browser' | 'electron' | 'server' | 'mobile'

export interface IntegrateWiseClientOptions {
  tenant: TenantId
  identity: string                    // OAuth token or service token
  runtime: Runtime
  baseUrl?: string
  timeout?: number
}

export interface CreateEntityRequest {
  type: EntityType
  fields: Record<string, unknown>
}

export interface UpdateEntityRequest {
  fields: Partial<Record<string, unknown>>
}

export interface ListOptions {
  limit?: number
  cursor?: string
  filter?: Record<string, unknown>
  sort?: Array<{ field: string; direction: 'asc' | 'desc' }>
}
