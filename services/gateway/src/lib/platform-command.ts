/**
 * Platform Command Envelope (Canonical Lifecycle Contract)
 *
 * Every meaningful operational action MUST carry this envelope.
 * This enforces the invariant:
 *
 * Intent → Context → Capability → Governance → Execution → Verification → Reconciliation → Spine
 *
 * The Spine is not necessarily the executor, but every action must pass through
 * the Spine lifecycle. For external system mutations, the canonical path is:
 *
 * Intent
 *   ↓
 * Spine context
 *   ↓
 * PlatformCommand (this envelope)
 *   ↓
 * Capability Resolution
 *   ↓
 * Governance
 *   ↓
 * Approval / Policy
 *   ↓
 * Execution (Hermes orchestration)
 *   ↓
 * Connector / MCP / Provider
 *   ↓
 * Provider result
 *   ↓
 * Reconciler
 *   ↓
 * Spine (trusted state update)
 *   ↓
 * Knowledge + Memory + Events
 *   ↓
 * Projection Refresh
 *
 * For Spine-native objects (decisions, signals, proposals, memory candidates,
 * internal tasks, continuity state), actions can terminate directly in
 * Spine-owned persistence.
 *
 * CRITICAL: Nothing operational should become true in SpineWorkspace merely
 * because a frontend, agent, workflow, or provider says it happened. It becomes
 * trusted state ONLY after the governed action and reconciliation loop closes.
 */

/**
 * Entity reference - identifies an entity involved in the command
 */
export interface EntityRef {
  /** Entity type (e.g., "account", "opportunity", "task", "signal", "memory") */
  entityType: string;
  /** Entity ID in the Spine */
  entityId: string;
  /** Optional external system ID (e.g., Salesforce ID, GitHub issue number) */
  externalId?: string;
  /** Optional external system name */
  externalSystem?: string;
}

/**
 * Context reference - identifies the context bundle for this command
 */
export interface ContextRef {
  /** Context bundle ID from Active Context Bundle service */
  contextId: string;
  /** Context version/snapshot timestamp */
  version?: string;
  /** Optional workspace ID for scoping */
  workspaceId?: string;
}

/**
 * Risk assessment for the command
 */
export interface RiskAssessment {
  /** Risk level: low, medium, high, critical */
  level: "low" | "medium" | "high" | "critical";
  /** Risk factors contributing to this assessment */
  factors?: string[];
  /** Mitigation controls applied */
  mitigations?: string[];
}

/**
 * Policy reference for the command
 */
export interface PolicyRef {
  /** Policy ID */
  policyId: string;
  /** Policy version */
  version?: string;
  /** Policy rule that matched */
  ruleId?: string;
}

/**
 * Approval reference
 */
export interface ApprovalRef {
  /** Approval ID */
  approvalId: string;
  /** Approval type: auto, manual, hitl */
  type: "auto" | "manual" | "hitl";
  /** Approver user ID (if manual/HITL) */
  approverId?: string;
  /** Approval timestamp */
  approvedAt?: string;
}

/**
 * Actor identity
 */
export interface CommandActor {
  /** Actor type: user, twin, agent, workflow, system */
  type: "user" | "twin" | "agent" | "workflow" | "system";
  /** Actor ID */
  id: string;
  /** Optional actor name */
  name?: string;
  /** Optional actor role */
  role?: string;
}

/**
 * Intent declaration
 */
export interface CommandIntent {
  /** Intent type: create, read, update, delete, sync, reconcile, approve, reject, execute */
  type: "create" | "read" | "update" | "delete" | "sync" | "reconcile" | "approve" | "reject" | "execute";
  /** Intent description */
  description?: string;
  /** Target entity type */
  targetType?: string;
}

/**
 * Capability reference
 */
export interface CapabilityRef {
  /** Capability ID */
  capabilityId: string;
  /** Capability version */
  version?: string;
  /** Capability scope */
  scope?: string;
}

/**
 * Platform Command - The canonical envelope for all operational actions
 */
export interface PlatformCommand {
  /** Unique command ID (UUID v4) */
  commandId: string;
  /** Correlation ID for tracing across services */
  correlationId: string;
  /** Tenant ID */
  tenantId: string;
  /** Workspace ID */
  workspaceId: string;
  /** Actor information */
  actor: CommandActor;
  /** Intent declaration */
  intent: CommandIntent;
  /** Capability reference */
  capability: CapabilityRef;
  /** Entity references involved in this command */
  entityRefs: EntityRef[];
  /** Context reference */
  contextRef: ContextRef;
  /** Risk assessment */
  risk: RiskAssessment;
  /** Policy reference */
  policy: PolicyRef;
  /** Approval reference (if required) */
  approvalRef?: ApprovalRef;
  /** Target provider for execution (e.g., "salesforce", "github", "slack") */
  targetProvider?: string;
  /** Idempotency key for deduplication */
  idempotencyKey: string;
  /** Command creation timestamp (ISO 8601) */
  createdAt: string;
  /** Optional TTL for command validity */
  expiresAt?: string;
  /** Optional metadata */
  metadata?: Record<string, unknown>;
}

/**
 * Lifecycle stage identifiers
 */
export type LifecycleStage =
  | "intent_received"
  | "context_assembled"
  | "capability_resolved"
  | "governance_checked"
  | "policy_evaluated"
  | "approval_granted"
  | "execution_started"
  | "provider_called"
  | "provider_responded"
  | "verification_started"
  | "verification_completed"
  | "reconciliation_started"
  | "reconciliation_completed"
  | "spine_updated"
  | "projection_refreshed"
  | "completed"
  | "failed"
  | "rolled_back";

/**
 * Lifecycle trace entry
 */
export interface LifecycleTraceEntry {
  /** Stage identifier */
  stage: LifecycleStage;
  /** Timestamp (ISO 8601) */
  timestamp: string;
  /** Service/component that processed this stage */
  service: string;
  /** Optional details */
  details?: Record<string, unknown>;
  /** Optional error information */
  error?: string;
}

/**
 * Command execution result
 */
export interface CommandResult {
  /** Result status */
  status: "success" | "failed" | "cancelled" | "pending";
  /** Result data */
  data?: Record<string, unknown>;
  /** Error information (if failed) */
  error?: string;
  /** Provider result (if external call was made) */
  providerResult?: Record<string, unknown>;
  /** Verification result */
  verification?: {
    verified: boolean;
    discrepancies?: string[];
    verifiedAt: string;
  };
  /** Reconciliation result */
  reconciliation?: {
    reconciled: boolean;
    changes?: Record<string, unknown>;
    reconciledAt: string;
  };
}

/**
 * Complete command envelope with lifecycle trace
 */
export interface TracedPlatformCommand extends PlatformCommand {
  /** Lifecycle trace */
  trace: LifecycleTraceEntry[];
  /** Execution result */
  result?: CommandResult;
  /** Completion timestamp */
  completedAt?: string;
}

/**
 * Validate that a request carries a valid PlatformCommand envelope
 */
export function validatePlatformCommand(
  request: Request,
  requireForMethods: ("GET" | "POST" | "PUT" | "PATCH" | "DELETE")[],
  requireForPaths: string[]
): PlatformCommand | null {
  // Skip validation for safe methods on safe paths
  if (!requireForMethods.includes(request.method as any)) {
    return null;
  }

  const url = new URL(request.url);
  const path = url.pathname;

  // Skip validation for paths that don't require it
  if (!requireForPaths.some((p) => path.startsWith(p))) {
    return null;
  }

  // Check for command in header (preferred for service-to-service)
  const commandHeader = request.headers.get("x-platform-command");
  if (commandHeader) {
    try {
      const command = JSON.parse(commandHeader) as PlatformCommand;
      if (isValidPlatformCommand(command)) {
        return command;
      }
    } catch {
      // Invalid JSON in header
    }
  }

  // Check for command in body (for client requests)
  if (request.method !== "GET" && request.method !== "HEAD") {
    // We can't read the body here without consuming it
    // This would need to be done by the caller
    return null;
  }

  return null;
}

/**
 * Validate PlatformCommand structure
 */
export function isValidPlatformCommand(obj: unknown): obj is PlatformCommand {
  if (!obj || typeof obj !== "object") {
    return false;
  }

  const cmd = obj as Record<string, unknown>;

  // Required fields
  const required = [
    "commandId",
    "correlationId",
    "tenantId",
    "workspaceId",
    "actor",
    "intent",
    "capability",
    "entityRefs",
    "contextRef",
    "risk",
    "policy",
    "idempotencyKey",
    "createdAt",
  ];

  for (const field of required) {
    if (!(field in cmd)) {
      return false;
    }
  }

  // Validate actor
  const actor = cmd.actor as CommandActor;
  if (!actor || !actor.type || !actor.id) {
    return false;
  }
  if (!["user", "twin", "agent", "workflow", "system"].includes(actor.type)) {
    return false;
  }

  // Validate intent
  const intent = cmd.intent as CommandIntent;
  if (!intent || !intent.type) {
    return false;
  }
  if (!["create", "read", "update", "delete", "sync", "reconcile", "approve", "reject", "execute"].includes(intent.type)) {
    return false;
  }

  // Validate capability
  const capability = cmd.capability as CapabilityRef;
  if (!capability || !capability.capabilityId) {
    return false;
  }

  // Validate entityRefs is an array
  if (!Array.isArray(cmd.entityRefs)) {
    return false;
  }

  // Validate contextRef
  const contextRef = cmd.contextRef as ContextRef;
  if (!contextRef || !contextRef.contextId) {
    return false;
  }

  // Validate risk
  const risk = cmd.risk as RiskAssessment;
  if (!risk || !risk.level) {
    return false;
  }
  if (!["low", "medium", "high", "critical"].includes(risk.level)) {
    return false;
  }

  // Validate policy
  const policy = cmd.policy as PolicyRef;
  if (!policy || !policy.policyId) {
    return false;
  }

  // Validate idempotencyKey
  if (typeof cmd.idempotencyKey !== "string") {
    return false;
  }

  // Validate createdAt
  if (typeof cmd.createdAt !== "string") {
    return false;
  }

  return true;
}

/**
 * Create a minimal PlatformCommand for Spine-native operations
 * (decisions, signals, proposals, memory candidates, internal tasks, continuity state)
 */
export function createSpineNativeCommand(
  overrides: Partial<PlatformCommand> & {
    tenantId: string;
    workspaceId: string;
    actor: CommandActor;
    intent: CommandIntent;
    capability: CapabilityRef;
  }
): PlatformCommand {
  return {
    commandId: crypto.randomUUID(),
    correlationId: crypto.randomUUID(),
    tenantId: overrides.tenantId,
    workspaceId: overrides.workspaceId,
    actor: overrides.actor,
    intent: overrides.intent,
    capability: overrides.capability,
    entityRefs: overrides.entityRefs || [],
    contextRef: overrides.contextRef || { contextId: crypto.randomUUID() },
    risk: overrides.risk || { level: "low" },
    policy: overrides.policy || { policyId: "spine-native-default" },
    idempotencyKey: overrides.idempotencyKey || crypto.randomUUID(),
    createdAt: overrides.createdAt || new Date().toISOString(),
    targetProvider: overrides.targetProvider,
    expiresAt: overrides.expiresAt,
    metadata: overrides.metadata,
  };
}

/**
 * Create lifecycle trace entry
 */
export function createLifecycleTraceEntry(
  stage: LifecycleStage,
  service: string,
  details?: Record<string, unknown>,
  error?: string
): LifecycleTraceEntry {
  return {
    stage,
    timestamp: new Date().toISOString(),
    service,
    details,
    error,
  };
}

/**
 * Command categories that must go through full lifecycle
 */
export const LIFECYCLE_REQUIRED_PATHS = [
  "/api/v1/connectors",
  "/api/v1/pipeline",
  "/api/v1/entity360",
  "/api/v1/identity",
  "/api/v1/cognitive/act",
  "/api/v1/cognitive/govern",
  "/api/v1/cognitive/think",
  "/api/v1/agents",
  "/api/v1/hermes",
];

/**
 * Methods that require lifecycle enforcement
 */
export const LIFECYCLE_REQUIRED_METHODS: ("GET" | "POST" | "PUT" | "PATCH" | "DELETE")[] = [
  "POST",
  "PUT",
  "PATCH",
  "DELETE",
];
