export type ProjectionOperation =
  | "snapshot"
  | "insert"
  | "update"
  | "remove"
  | "invalidate"
  | "rehydrate";

export type ProjectionChannel =
  | "projection.snapshot"
  | "projection.update"
  | "projection.invalidation"
  | "execution.outcome"
  | "notification.event"
  | "twin.stream"
  | "command"
  | "query"
  | "approval"
  | "presence";

export interface ProjectionEvent<T = unknown> {
  eventId: string;
  eventType: string;
  projectionId: string;
  projectionVersion: string;
  tenantId: string;
  workspaceId: string;
  userId?: string;
  sequence: number;
  occurredAt: string;
  operation: ProjectionOperation;
  entityType?: string;
  entityId?: string;
  payload: T;
  traceId: string;
}

export interface WorkbenchCommandTarget {
  entityType: string;
  entityId: string;
}

export interface WorkbenchCommand<T = unknown> {
  commandId: string;
  commandType: string;
  tenantId: string;
  workspaceId: string;
  userId: string;
  projectionId: string;
  target?: WorkbenchCommandTarget;
  payload: T;
  idempotencyKey: string;
  expectedVersion?: string;
  traceId: string;
  issuedAt: string;
}

export type ProjectionDeliveryStatus =
  | "applied"
  | "duplicate"
  | "unauthorized"
  | "stale-gap"
  | "invalid-sequence";

export interface ProjectionDeliveryResult {
  status: ProjectionDeliveryStatus;
  projectionId: string;
  eventId: string;
  rehydrateRequired: boolean;
}

export interface ProjectionCursor {
  projectionId: string;
  projectionVersion: string;
  lastSequence: number;
  stale: boolean;
  updatedAt: number;
}

export type CommandStatus = "queued" | "sent" | "applied" | "rejected";

export interface CommandJournalEntry {
  commandId: string;
  commandType: string;
  projectionId: string;
  traceId: string;
  idempotencyKey: string;
  status: CommandStatus;
  issuedAt: number;
  error?: string;
}

function randomToken() {
  const safeCrypto = globalThis.crypto;
  if (safeCrypto?.randomUUID) {
    return safeCrypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function createRuntimeId(prefix: string) {
  return `${prefix}-${randomToken()}`;
}

export function createTraceId() {
  return createRuntimeId("trace");
}

export function createIdempotencyKey(commandType: string, projectionId: string, userId: string) {
  return `${commandType}:${projectionId}:${userId}:${randomToken()}`;
}
