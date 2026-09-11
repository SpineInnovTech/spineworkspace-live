// Context Assembly Runtime — assembles ActiveContextBundle from Spine Fabric.
// This is where Workbench + Agents contribute to context:
//   1. Workbench selects entity → source_view_id + entity_spine_id → context:fetch
//   2. Gateway validates One Auth session → TrustedContextIdentity
//   3. This module resolves: entityContext + relationships + knowledge + memory (5 scopes)
//     + evidence + capabilities + freshness + policy + uncertainty
//   4. Twin/Agent OODA observes assembled bundle → reasons → proposes next action
//   5. Governed capability executes → receipt → re-ingestion → refreshed projection
//   6. MCP Pool + ADK orchestrator enable tool-to-tool + agent-to-agent continuity
// Spine = connecting layer between all tools; LLMs access operational DB via this bundle.

import {
  resolveObjectiveChain,
  computePriorityRank,
  type ChainRelatedEntity,
  type KpiHealthInput,
} from "@integratewise/projection-engine";
import {
  assembleEntity360,
  assessEntity360Formation,
  createEntityContext,
  type ActiveContextBundle,
  type BusinessContextAlignment,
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
  sessionId: string;
  workspaceId?: string;
  roles: string[];
  permissions: string[];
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

export interface LastFormedEntity360Snapshot {
  projection: Entity360Projection;
  formedAt: string;
  expiresAt: string;
  freshness: Omit<FreshnessSummary, "degradedEntity360">;
}

export interface ContextFetchPorts {
  authorize(
    identity: TrustedContextIdentity,
    request: AuthorizedContextFetchRequest
  ): Promise<PolicySnapshot>;
  read(plan: ContextPlan): Promise<ContextReadSnapshot>;
  readLastFormedEntity360(plan: ContextPlan): Promise<LastFormedEntity360Snapshot | null>;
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

function redactPath(value: unknown, path: string[], replacement: unknown = undefined): boolean {
  if (Array.isArray(value)) {
    return value.reduce((changed, item) => redactPath(item, path, replacement) || changed, false);
  }
  if (!value || typeof value !== "object" || !path.length) return false;
  const record = value as Record<string, unknown>;
  const [segment, ...remaining] = path;
  if (!(segment in record)) return false;
  if (!remaining.length) {
    if (replacement === undefined) delete record[segment];
    else record[segment] = replacement;
    return true;
  }
  return redactPath(record[segment], remaining, replacement);
}

function applyBundleRedaction(
  bundle: ActiveContextBundle,
  redactedFields: string[]
): ActiveContextBundle {
  const result = structuredClone(bundle);
  const typedSections = new Set(["entityContext", "entity360", "knowledge", "memory"]);

  for (const fieldPath of redactedFields) {
    const path = fieldPath.split(".").filter(Boolean);
    if (!path.length) continue;

    if (path[0] === "evidence" && path[1] === "items") {
      const itemPath = path.slice(2);
      for (const item of result.evidence.items) {
        if (redactPath(item, itemPath)) item.redacted = true;
      }
      continue;
    }
    if (path[0] === "evidence" && path[1] === "aiOutputs") {
      redactPath(result.evidence.aiOutputs, path.slice(2), "[REDACTED]");
      continue;
    }
    if (path[0] === "selection" && path[1] === "fields") {
      redactPath(result.selection.fields, path.slice(2));
      continue;
    }
    if (typedSections.has(path[0])) {
      redactPath(result as unknown as Record<string, unknown>, path, "[REDACTED]");
      continue;
    }

    // Existing view contracts express selection fields relative to `fields`.
    redactPath(result.selection.fields, path);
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

function withoutEntityEvidence<T extends { evidence: unknown[] }>(entity: T): T {
  return { ...entity, evidence: [] };
}

function stripEntityContextEvidence(
  context: ReturnType<typeof createEntityContext>
): ReturnType<typeof createEntityContext> {
  return {
    ...context,
    anchor: withoutEntityEvidence(context.anchor),
    resolvedRelatedEntities: context.resolvedRelatedEntities.map(withoutEntityEvidence),
    evidence: [],
  };
}

/**
 * Related canonical entities disclosed alongside the selected entity, in the
 * minimal shape the objective-chain resolver walks. Threaded from the read
 * snapshot's Entity360 formation input so the projection-engine resolver can
 * place the selected entity in the Mission → Objectives → Goals → KPIs chain.
 */
export type BusinessContextChainInput = ChainRelatedEntity[];

/**
 * Extract the objective-chain-shaped related entities from the read snapshot's
 * Entity360 formation input. Only canonical id, type and the typed relationship
 * are disclosed at this boundary — labels are best-effort (absent unless the
 * reader surfaced one), which the resolver handles as honest partial.
 */
export function chainRelatedEntitiesFromInput(
  entityInput: Entity360FormationInput
): BusinessContextChainInput {
  return entityInput.resolvedRelatedEntities.map((related) => ({
    canonicalId: related.canonicalId,
    canonicalType: related.canonicalType,
    relationshipType: related.relationship.relationshipType,
  }));
}

/**
 * G-12 — derive the selected entity's business-context alignment.
 *
 * KPI measures come from the canonical KPI dimensions projected at entity level
 * (projection-engine §11.1a: target_value, current_value, health_score, …). The
 * objective/goal chain ABOVE the KPIs is resolved by the projection-engine
 * objective resolver from Spine data (flattened canonical attributes and/or
 * related Objective/Goal entities reachable over the part_of/measured_by/informs
 * edges). `chainComplete` flips true ONLY when the full Mission → Objectives →
 * Goals → KPIs chain is present for the entity; otherwise it stays false — the
 * honest-partial discipline (never a fabricated objective/goal). `priorityRank`
 * is computed from business-priority inputs (objective priority, KPI breach
 * severity, Work due dates) and is set only when those inputs exist.
 */
export function deriveBusinessContext(
  selectionFields: Record<string, unknown>,
  relatedEntities: BusinessContextChainInput = [],
  now: Date = new Date()
): BusinessContextAlignment | null {
  const attributes =
    selectionFields.attributes && typeof selectionFields.attributes === "object"
      ? (selectionFields.attributes as Record<string, unknown>)
      : {};

  const KPI_DIMENSIONS: ReadonlyArray<{
    dimension: string;
    label: string;
    valueKey: string;
    targetKey?: string;
    unitKey?: string;
    dateKey?: string;
  }> = [
    { dimension: "health_score", label: "Health score", valueKey: "health_score" },
    { dimension: "probability", label: "Probability", valueKey: "probability" },
    {
      dimension: "target_value",
      label: "Target value",
      valueKey: "target_value",
      unitKey: "unit",
      dateKey: "target_date",
    },
    { dimension: "current_value", label: "Current value", valueKey: "current_value", unitKey: "unit" },
  ];

  const kpis = KPI_DIMENSIONS.map((d) => {
    const currentValue = attributes[d.valueKey];
    if (typeof currentValue !== "number") return null;
    return {
      dimension: d.dimension,
      label: d.label,
      currentValue,
      ...(d.targetKey !== undefined && typeof attributes[d.targetKey] === "number"
        ? { targetValue: attributes[d.targetKey] as number }
        : {}),
      ...(d.unitKey !== undefined && typeof attributes[d.unitKey] === "string"
        ? { unit: attributes[d.unitKey] as string }
        : {}),
      ...(d.dateKey !== undefined && typeof attributes[d.dateKey] === "string"
        ? { targetDate: attributes[d.dateKey] as string }
        : {}),
      ...(d.dimension === "health_score" ? { healthScore: currentValue } : {}),
    };
  }).filter((k): k is NonNullable<typeof k> => k !== null);

  if (kpis.length === 0) return null;

  // Projection-engine-side objective resolution: place the entity in the
  // Mission → Objectives → Goals → KPIs chain from Spine data. Never fabricated.
  const chain = resolveObjectiveChain(
    {
      ...(typeof selectionFields.canonicalType === "string"
        ? { anchorType: selectionFields.canonicalType }
        : {}),
      attributes,
      relatedEntities,
    },
    /* hasKpi */ kpis.length > 0
  );

  // Business-priority ranking (canon §1A). Only set when inputs exist.
  const kpiHealth: KpiHealthInput[] = kpis.map((k) => ({
    ...(typeof k.currentValue === "number" ? { currentValue: k.currentValue } : {}),
    ...(typeof k.targetValue === "number" ? { targetValue: k.targetValue } : {}),
    ...(typeof k.healthScore === "number" ? { healthScore: k.healthScore } : {}),
  }));
  const workDueDate =
    (typeof attributes.due_date === "string" && attributes.due_date) ||
    (typeof attributes.due_at === "string" && attributes.due_at) ||
    (typeof attributes.target_date === "string" && attributes.target_date) ||
    undefined;
  const priorityRank = computePriorityRank({
    ...(chain.objectivePriority ? { objectivePriority: chain.objectivePriority } : {}),
    kpis: kpiHealth,
    ...(workDueDate ? { workDueDate } : {}),
    now,
  });

  return {
    ...(chain.objectiveId ? { objectiveId: chain.objectiveId } : {}),
    ...(chain.objectiveLabel ? { objectiveLabel: chain.objectiveLabel } : {}),
    ...(chain.goalId ? { goalId: chain.goalId } : {}),
    ...(chain.goalLabel ? { goalLabel: chain.goalLabel } : {}),
    ...(priorityRank !== undefined ? { priorityRank } : {}),
    kpis,
    chainComplete: chain.chainComplete,
    source: "projection_engine",
  };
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
          sessionId: identity.sessionId,
          ...(identity.workspaceId ? { workspaceId: identity.workspaceId } : {}),
          roles: [...identity.roles],
          permissions: [...identity.permissions],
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
        const now = ports.now();
        const lastFormed =
          formation.state === "degraded" && policy.allowDegradedEntity360
            ? await ports.readLastFormedEntity360(plan)
            : null;
        const gated = gateEntity360(formation, formedProjection, lastFormed, policy, now);
        const includeEvidence = plan.scopes.includes("evidence");
        const includeEntity360 = plan.scopes.includes("entity360");
        const outboundEntityContext = includeEvidence
          ? entityContext
          : stripEntityContextEvidence(entityContext);
        const outboundEntity360 = includeEntity360
          ? gated.entity360 && !includeEvidence
            ? {
                ...gated.entity360,
                entityContext: stripEntityContextEvidence(gated.entity360.entityContext),
              }
            : gated.entity360
          : null;
        const boundedEvidence = evidenceBound(
          includeEvidence
            ? {
                items: snapshot.evidence.items,
                aiOutputs: plan.scopes.includes("ai_output") ? snapshot.evidence.aiOutputs : [],
              }
            : { items: [], aiOutputs: [] }
        );
        const freshness = summarizeFreshness(snapshot.freshnessSources);
        if (gated.degradedFreshness) {
          freshness.degradedEntity360 = gated.degradedFreshness;
        }
        const uncertainty = dedupeUncertainty([
          ...entityContext.uncertainties,
          ...snapshot.uncertainties,
          ...boundedEvidence.uncertainties,
        ]);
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
            fields: structuredClone(snapshot.selectionFields),
          },
          entityContext: outboundEntityContext,
          entity360: outboundEntity360,
          formation,
          knowledge: plan.scopes.includes("knowledge")
            ? snapshot.knowledge
            : { items: [], completeness: "none", missingSources: [] },
          memory: plan.scopes.includes("memory")
            ? snapshot.memory
            : { session: [], user: [], work: [], entity: [], organization: [] },
          evidence: boundedEvidence.evidence,
          capabilities: plan.scopes.includes("capabilities") ? snapshot.capabilities : [],
          policy,
          freshness,
          uncertainty: {
            items: uncertainty,
            unresolvedLinkCount: entityContext.unresolvedLinks.length,
          },
          returnState: { ...request.returnState },
          businessContext: deriveBusinessContext(
            snapshot.selectionFields,
            chainRelatedEntitiesFromInput(snapshot.entityInput),
            now
          ),
          expiresAt: ports.expiresAt(now),
        };

        const redactedBundle = applyBundleRedaction(bundle, policy.redactedFields);
        await ports.persist(redactedBundle);
        return redactedBundle;
      } catch (error) {
        throw asContextError(error);
      }
    },
  };
}
