import {
  assembleEntity360,
  assessEntity360Formation,
  createEntityContext,
  type ActiveContextBundle,
  type ContextScope,
  type EffectiveCapability,
  type EvidenceContext,
  type FreshnessSource,
  type FreshnessSummary,
  type JsonValue,
  type KnowledgeContext,
  type MemoryScopes,
  type PolicySnapshot,
} from "@integratewise/context-contracts";
import type {
  Entity360FormationInput,
  Entity360Projection,
  EntityContextUncertainty,
} from "@integratewise/types";

import { gateEntity360 } from "./entity360-gate.js";
import {
  ContextRequestError,
  parseAuthorizedContextFetchRequest,
  validateTrustedContextIdentity,
  type AuthorizedContextFetchRequest,
  type TrustedContextIdentity,
} from "./request-validator.js";

export interface ContextPlan {
  tenantId: string;
  principalId: string;
  projectionId: string;
  viewId?: string;
  selectedEntityId: string;
  selectedEntityType?: string;
  scopes: ContextScope[];
  relationshipDepth: number;
}

export interface ContextReadSnapshot {
  selectionFields: Record<string, JsonValue>;
  entityInput: Entity360FormationInput;
  knowledge: KnowledgeContext;
  memory: MemoryScopes;
  evidence: EvidenceContext;
  capabilities: EffectiveCapability[];
  freshnessSources: FreshnessSource[];
  uncertainties: EntityContextUncertainty[];
}

export interface ContextFetchPorts {
  authorize(
    identity: TrustedContextIdentity,
    request: AuthorizedContextFetchRequest
  ): Promise<PolicySnapshot>;
  read(plan: ContextPlan): Promise<ContextReadSnapshot>;
  readLastFormedEntity360(plan: ContextPlan): Promise<Entity360Projection | null>;
  persist(bundle: ActiveContextBundle): Promise<void>;
  now(): Date;
  newContextId(): string;
  expiresAt(now: Date): string;
}

export class ContextFetchError extends ContextRequestError {}

function asContextError(error: unknown): ContextFetchError {
  if (error instanceof ContextFetchError) return error;
  if (error instanceof ContextRequestError) {
    return new ContextFetchError(error.code, error.status, error.message);
  }
  const message = error instanceof Error ? error.message : String(error);
  return new ContextFetchError("CONTEXT_FETCH_FAILED", 500, message);
}

function redact(
  fields: Record<string, JsonValue>,
  redactedFields: string[]
): Record<string, JsonValue> {
  const result = structuredClone(fields);
  for (const fieldPath of redactedFields) {
    const path = fieldPath.split(".").filter(Boolean);
    let cursor: Record<string, JsonValue> | undefined = result;
    for (const segment of path.slice(0, -1)) {
      const next: JsonValue | undefined = cursor[segment];
      cursor =
        next && typeof next === "object" && !Array.isArray(next)
          ? (next as Record<string, JsonValue>)
          : undefined;
      if (!cursor) break;
    }
    if (cursor && path.length) delete cursor[path[path.length - 1]];
  }
  return result;
}

function summarizeFreshness(sources: FreshnessSource[]): FreshnessSummary {
  if (!sources.length) return { status: "unknown", sources: [] };
  const statuses = [...new Set(sources.map((source) => source.status))];
  return {
    status: statuses.length === 1 ? statuses[0] : "mixed",
    sources,
  };
}

function evidenceBound(evidence: EvidenceContext): {
  evidence: EvidenceContext;
  uncertainties: EntityContextUncertainty[];
} {
  const available = new Set(evidence.items.map((item) => item.evidenceId));
  const accepted = evidence.aiOutputs.filter(
    (output) =>
      output.evidenceIds.length > 0 &&
      output.evidenceIds.every((evidenceId) => available.has(evidenceId))
  );
  const rejected = evidence.aiOutputs.filter((output) => !accepted.includes(output));

  return {
    evidence: { items: evidence.items, aiOutputs: accepted },
    uncertainties: rejected.map((output) => ({
      code: "ai_output_missing_evidence",
      summary: `AI output ${output.outputId} was omitted because its evidence is outside the bundle`,
      sourceRefs: output.evidenceIds.filter((evidenceId) => !available.has(evidenceId)),
    })),
  };
}

function dedupeUncertainty(values: EntityContextUncertainty[]): EntityContextUncertainty[] {
  const seen = new Set<string>();
  return values.filter((value) => {
    const key = JSON.stringify([value.code, value.summary, value.sourceRefs ?? []]);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function createContextFetchService(ports: ContextFetchPorts) {
  return {
    async fetch(
      identity: TrustedContextIdentity,
      rawRequest: AuthorizedContextFetchRequest
    ): Promise<ActiveContextBundle> {
      try {
        validateTrustedContextIdentity(identity);
        const request = parseAuthorizedContextFetchRequest(rawRequest);
        if (request.tenantId && request.tenantId !== identity.tenantId) {
          throw new ContextFetchError("TENANT_MISMATCH", 403);
        }

        const policy = await ports.authorize(identity, request);
        const deniedScopes = request.requestedScopes.filter(
          (scope) => !policy.allowedScopes.includes(scope)
        );
        if (deniedScopes.length) {
          throw new ContextFetchError(
            "CONTEXT_SCOPE_FORBIDDEN",
            403,
            `Forbidden scopes: ${deniedScopes.join(", ")}`
          );
        }

        const plan: ContextPlan = {
          tenantId: identity.tenantId,
          principalId: identity.principalId,
          projectionId: request.projection.projectionId,
          ...(request.projection.viewId ? { viewId: request.projection.viewId } : {}),
          selectedEntityId: request.selection.entityId,
          ...(request.selection.entityType
            ? { selectedEntityType: request.selection.entityType }
            : {}),
          scopes: request.requestedScopes,
          relationshipDepth: Math.min(request.relationshipDepth, policy.maximumRelationshipDepth),
        };
        const snapshot = await ports.read(plan);
        const entityContext = createEntityContext(snapshot.entityInput);
        const formation = assessEntity360Formation(snapshot.entityInput);
        const formedProjection = assembleEntity360(snapshot.entityInput);
        const lastFormed =
          formation.state === "degraded" && policy.allowDegradedEntity360
            ? await ports.readLastFormedEntity360(plan)
            : null;
        const gated = gateEntity360(formation, formedProjection, lastFormed, policy);
        const boundedEvidence = evidenceBound(snapshot.evidence);
        const freshness = summarizeFreshness(snapshot.freshnessSources);
        if (gated.degradedFreshness) {
          freshness.degradedEntity360 = gated.degradedFreshness;
        }
        const uncertainty = dedupeUncertainty([
          ...entityContext.uncertainties,
          ...snapshot.uncertainties,
          ...boundedEvidence.uncertainties,
        ]);
        const now = ports.now();

        const bundle: ActiveContextBundle = {
          contextId: ports.newContextId(),
          tenantId: identity.tenantId,
          principal: {
            principalId: identity.principalId,
            sessionId: identity.sessionId,
            roles: [...identity.roles],
            permissions: [...identity.permissions],
          },
          projection: {
            projectionId: request.projection.projectionId,
            ...(request.projection.viewId ? { viewId: request.projection.viewId } : {}),
            requestedScopes: [...request.requestedScopes],
            relationshipTraversal: {
              requested: request.relationshipDepth,
              applied: plan.relationshipDepth,
              maximum: policy.maximumRelationshipDepth,
            },
          },
          selection: {
            entityId: request.selection.entityId,
            ...(request.selection.entityType ? { entityType: request.selection.entityType } : {}),
            fields: redact(snapshot.selectionFields, policy.redactedFields),
          },
          entityContext,
          entity360: gated.entity360,
          formation,
          knowledge: snapshot.knowledge,
          memory: snapshot.memory,
          evidence: boundedEvidence.evidence,
          capabilities: snapshot.capabilities,
          policy,
          freshness,
          uncertainty: {
            items: uncertainty,
            unresolvedLinkCount: entityContext.unresolvedLinks.length,
          },
          returnState: { ...request.returnState },
          expiresAt: ports.expiresAt(now),
        };

        await ports.persist(bundle);
        return bundle;
      } catch (error) {
        throw asContextError(error);
      }
    },
  };
}
