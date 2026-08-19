/**
 * Immutable execution plans.
 *
 * A plan is created before Governance evaluates it and must not mutate after.
 * Immutability is enforced two ways: the object graph is deep-frozen, and the
 * plan carries a content hash that Hermes re-derives before executing.
 */

import type {
  ActorContext,
  ExecutionContext,
  ResolvedCapability,
  Reversibility,
  RiskClass,
} from "./contracts";
import { contentHash } from "./canonical-json";

export type EffectOperation = "create" | "update" | "delete" | "send" | "transition" | "read";

/** What the plan claims will change in provider reality. Reconciliation checks these. */
export interface Effect {
  readonly kind: string;
  readonly operation: EffectOperation;
  readonly targetType: string;
  readonly targetId?: string;
  readonly description: string;
  readonly assertions?: Readonly<Record<string, unknown>>;
}

export interface EvidenceReference {
  readonly id: string;
  readonly kind:
    | "source_record"
    | "spine_entity"
    | "projection"
    | "twin_reasoning"
    | "document"
    | "signal"
    | "prior_execution";
  readonly uri?: string;
  readonly capturedAt: string;
  readonly summary?: string;
}

export interface ExecutionPlan {
  readonly id: string;

  readonly tenantId: string;
  readonly workspaceId: string;
  readonly actorId: string;

  readonly capabilityId: string;
  readonly toolCapabilityId: string;
  readonly connectionId: string;

  readonly normalizedInput: Readonly<Record<string, unknown>>;

  readonly expectedEffects: readonly Effect[];
  readonly evidenceContext: readonly EvidenceReference[];

  readonly riskClass: RiskClass;
  readonly reversibility: Reversibility;

  readonly idempotencyKey: string;

  readonly correlationId: string;
  readonly createdAt: string;

  /** SHA-256 over every field above. Recomputed downstream to detect tampering. */
  readonly planHash: string;
}

export interface CreateExecutionPlanInput {
  readonly resolved: ResolvedCapability;
  readonly actor: ActorContext;
  readonly context: ExecutionContext;
  readonly normalizedInput: Readonly<Record<string, unknown>>;
  readonly expectedEffects: readonly Effect[];
  readonly evidenceContext?: readonly EvidenceReference[];
  readonly idempotencyKey?: string;
  readonly planId?: string;
  readonly createdAt?: string;
}

export async function createExecutionPlan(input: CreateExecutionPlanInput): Promise<ExecutionPlan> {
  const { resolved, actor, context } = input;

  if (actor.tenantId !== resolved.tenantId) {
    throw new Error("Execution plan actor tenant does not match resolved capability tenant");
  }
  if (actor.workspaceId !== resolved.workspaceId) {
    throw new Error("Execution plan actor workspace does not match resolved capability workspace");
  }

  const body = {
    tenantId: resolved.tenantId,
    workspaceId: resolved.workspaceId,
    actorId: actor.actorId,
    capabilityId: resolved.semanticCapability.id,
    toolCapabilityId: resolved.toolCapability.id,
    connectionId: resolved.connectionId,
    normalizedInput: input.normalizedInput,
    expectedEffects: input.expectedEffects,
    evidenceContext: input.evidenceContext ?? [],
    riskClass: resolved.toolCapability.riskClass,
    reversibility: resolved.toolCapability.reversibility,
    idempotencyKey:
      input.idempotencyKey ??
      `${resolved.tenantId}:${resolved.toolCapability.id}:${context.correlationId}`,
    correlationId: context.correlationId,
    createdAt: input.createdAt ?? new Date().toISOString(),
  } as const;

  const plan: ExecutionPlan = {
    id: input.planId ?? `xpl_${crypto.randomUUID()}`,
    ...body,
    planHash: await contentHash(body),
  };

  return deepFreeze(plan);
}

/** Re-derives the hash from plan content; false means the plan mutated. */
export async function verifyPlanIntegrity(plan: ExecutionPlan): Promise<boolean> {
  const { id: _id, planHash, ...body } = plan;
  return (await contentHash(body)) === planHash;
}

export function deepFreeze<T>(value: T): T {
  if (value === null || typeof value !== "object") return value;
  for (const key of Object.getOwnPropertyNames(value)) {
    deepFreeze((value as Record<string, unknown>)[key]);
  }
  return Object.freeze(value);
}
