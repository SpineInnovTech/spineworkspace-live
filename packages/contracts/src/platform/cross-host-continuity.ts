/**
 * Cross-Host Continuity & Multi-Path Execution Contracts
 *
 * Defines the federated execution architecture for Spine Network:
 * - Path A: Live Host Capabilities (host-native tools, connectors, live fetch without DB ingestion)
 * - Path B: Spine Fabric Context (canonical entities, relationships, memory, projections)
 * - Path C: Intelligence & Retrieval (ACIE, hybrid RAG, context assembly)
 * - Path D: Governed Execution (Route A host-mediated vs Route B Spine-managed via Hermes)
 *
 * Enforces strict One Access boundaries: independent host identities,
 * zero credential leakage, versioned work continuity, and optimistic concurrency.
 */

// ─── 1. One Access & Host Binding Contracts ─────────────────────────────────

export type SupportedHostType =
  | "chatgpt"
  | "claude"
  | "cursor"
  | "devin"
  | "windsurf"
  | "generic_mcp";

export interface HostActivationIntent {
  activationIntentId: string;
  tenantId: string;
  workspaceId: string;
  subjectId: string;
  requestedHostType: SupportedHostType;
  requestedCapabilities: readonly string[];
  expiresAt: string;
  redirectUri?: string;
  state?: string;
  clientNonce: string;
}

export type HostBindingStatus = "connected" | "restricted" | "expired" | "revoked";

export interface HostBinding {
  hostBindingId: string;
  tenantId: string;
  workspaceId: string;
  subjectId: string;
  hostType: SupportedHostType;
  verifiedClientId: string;
  grantedScopes: readonly string[];
  status: HostBindingStatus;
  boundAt: string;
  lastVerifiedAt?: string;
  verificationEvidenceRef?: string;
  metadata?: Record<string, unknown>;
}

// ─── 2. Cross-Host Continuity Token & Evidence ──────────────────────────────

export interface SharedContextTriad {
  baseline: string;
  delta: string;
  salience: string;
}

export interface CrossHostContinuityEvidence {
  continuityTokenId: string;
  tenantId: string;
  workspaceId: string;
  workItemId: string;
  contextId: string;
  contextVersion: string;
  originHost: string;
  targetHost: string;
  resumeTraceId: string;
  reconciliationState: "reconciled" | "pending" | "failed";
  provenance: {
    originTimestamp: string;
    handoverReason: string;
    sharedContextTriad: SharedContextTriad;
  };
}

// ─── 3. Multi-Path Federated Projection Contracts ───────────────────────────

export type ProjectionSource =
  | "host_capability"
  | "managed_connection"
  | "spine_fabric"
  | "context_retrieval";

export type ExecutionStrategy =
  | "live"
  | "canonical"
  | "hybrid"
  | "adaptive";

export interface ProjectionRequestContext {
  tenantId: string;
  workspaceId: string;
  subjectId: string;
}

export interface ProjectionExecutionConfig {
  strategy: ExecutionStrategy;
  concurrency: "parallel" | "sequential";
  timeoutMs?: number;
  cacheTtlSeconds?: number;
}

export interface ProjectionRequest {
  viewId: string;
  resourceType: string;
  context: ProjectionRequestContext;
  execution: ProjectionExecutionConfig;
  parameters?: Record<string, unknown>;
}

export interface FederatedSliceEvidence {
  sliceId: string;
  componentKey: string;
  source: ProjectionSource;
  providerOrHost: string;
  freshness: "live" | "cached" | "canonical_reconciled";
  observedAt: string;
  verified: boolean;
  requiresFabricWrite: boolean;
  data: unknown;
  traceId?: string;
  error?: string;
}

export interface FederatedProjectionResponse {
  viewId: string;
  resourceType: string;
  composedAt: string;
  executionStrategy: ExecutionStrategy;
  slices: readonly FederatedSliceEvidence[];
  completeness: "complete" | "partial" | "fallback";
  continuityContext?: {
    workItemId?: string;
    contextId?: string;
    contextVersion?: string;
  };
}

// ─── 4. Parallel AI Execution & Work Coordination ───────────────────────────

export interface ParallelWorkParticipant {
  participantId: string;
  participantType: "human" | "ai_host" | "twin" | "dev_agent" | "workflow";
  name: string;
  hostType?: SupportedHostType;
  authorizedScope: readonly string[];
  status: "idle" | "running" | "contributed" | "blocked" | "error";
  activeTask?: string;
}

export interface WorkContribution {
  contributionId: string;
  participantId: string;
  participantName: string;
  timestamp: string;
  patch: Record<string, unknown>;
  summary: string;
  evidenceRefs: readonly string[];
  concurrencyVersion: number;
}

export type ConflictResolutionStrategy =
  | "last_write_governed"
  | "merge_compatible"
  | "human_review_required";

export interface ParallelWorkItemContext {
  workItemId: string;
  title: string;
  status: "active" | "blocked" | "reconciled" | "completed";
  baseVersion: number;
  currentVersion: number;
  participants: readonly ParallelWorkParticipant[];
  contributions: readonly WorkContribution[];
  conflictResolutionPolicy: ConflictResolutionStrategy;
  unresolvedConflicts?: ReadonlyArray<{
    conflictId: string;
    competingParticipantIds: readonly string[];
    fieldPaths: readonly string[];
    resolution: "pending_review" | "resolved";
  }>;
}

// ─── 5. Host-Mediated vs Spine-Managed Execution Plans ───────────────────────

export type ExecutionRouteType = "host_mediated" | "spine_managed";

export interface HostMediatedExecutionPlan {
  routeType: "host_mediated";
  capabilityId: string;
  targetHost: SupportedHostType;
  hostToolName: string;
  inputPayload: Record<string, unknown>;
  governanceApprovalId: string;
  observationRequired: true;
  reconciliationTarget: "spine_fabric";
}

export interface SpineManagedExecutionPlan {
  routeType: "spine_managed";
  capabilityId: string;
  hermesAdapterId: string;
  connectorBindingId: string;
  inputPayload: Record<string, unknown>;
  governanceApprovalId: string;
  sourceReadbackRequired: true;
  reconciliationTarget: "spine_fabric";
}

export type GovernedExecutionRoutePlan =
  | HostMediatedExecutionPlan
  | SpineManagedExecutionPlan;

export interface DualPathExecutionRoute {
  capabilityId: string;
  resourceType: string;
  preferredRoute: ExecutionRouteType;
  fallbackRoute?: ExecutionRouteType;
  traits: readonly (
    | "tenantScoped"
    | "readOnly"
    | "liveFetch"
    | "approvalRequired"
    | "sourceReadback"
    | "reconciliationRequired"
  )[];
  hostDelegationPermitted: boolean;
}
