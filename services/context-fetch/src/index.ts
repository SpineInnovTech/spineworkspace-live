/**
 * IntegrateWise bounded Active Context Worker.
 *
 * This Worker is callable only through Gateway. Domain assembly runs through
 * typed ports; this file supplies the D1 adapter for the existing tenant-linked
 * view schema. The browser never receives a database, cache, vector, or
 * provider access surface.
 */

import { DurableObject } from "cloudflare:workers";

import type {
  ContextScope,
  EffectiveCapability,
  EvidenceBoundOutput,
  EvidenceItem,
  FreshnessSource,
  JsonValue,
  KnowledgeContext,
  MemoryItem,
  MemoryScopes,
  PolicySnapshot,
} from "@integratewise/context-contracts";
import type {
  Entity360FormationInput,
  Entity360Projection,
  EntityContextEvidence,
  EntityContextProvenance,
  EntityContextUncertainty,
  ExternalIdentity,
  KnownEntityRelationship,
  LiveEntity,
  ResolvedRelatedEntity,
  UnresolvedEntityLink,
} from "@integratewise/types";

import {
  ContextFetchError,
  createContextFetchService,
  type ContextFetchPorts,
  type ContextPlan,
  type ContextReadSnapshot,
} from "./context-plan.js";
import {
  parseAuthorizedContextFetchRequest,
  type AuthorizedContextFetchRequest,
  type TrustedContextIdentity,
} from "./request-validator.js";

export { ContextFetchError, createContextFetchService } from "./context-plan.js";
export type { ContextFetchPorts, ContextPlan, ContextReadSnapshot } from "./context-plan.js";
export type { AuthorizedContextFetchRequest, TrustedContextIdentity } from "./request-validator.js";

export interface Env {
  DB: D1Database;
  VIEW_CACHE?: KVNamespace;
  CONTEXT_CACHE?: KVNamespace;
  MEMORY?: DurableObjectNamespace<ContextMemoryDO>;
  VECTORIZE?: VectorizeIndex;
  /** Private assertion shared only with Gateway; requests fail closed without it. */
  GATEWAY_CONNECTOR_AUTH_SECRET?: string | { get(): Promise<string> };
}

interface EntityRow {
  entity_spine_id: string;
  tenant_id: string;
  canonical_type: string;
  canonical_key: string;
  display_label: string;
  lifecycle_state: string | null;
  attributes_json: string;
  source_summary_json: string;
  updated_at: string;
}

interface RelatedRow extends EntityRow {
  relationship_type: string;
  relationship_data_json: string;
  relationship_provenance_json: string;
  traversal_depth: number;
}

interface ViewRow {
  view_id: string;
  view_version: number;
  fetch_plan_json: string;
  field_projection_json: string;
  action_projection_json: string;
  freshness_policy_json: string;
}

interface ViewConfiguration {
  row: ViewRow;
  fetchPlan: Record<string, JsonValue>;
  fieldProjection: Record<string, JsonValue>;
  actionProjection: Record<string, JsonValue>;
  freshnessPolicy: Record<string, JsonValue>;
}

interface SourceLinkRow {
  source_link_id: string;
  entity_spine_id: string | null;
  source_ref: string;
  source_layer: string;
  preview_text: string | null;
  relevance_confidence: number | null;
  created_at: string;
}

interface ExternalIdentityRow {
  entity_spine_id: string;
  provider: string;
  external_id: string;
  observed_at: string;
}

interface RelationshipDisclosure {
  targetEntityId: string;
  relationshipType: string;
  relationshipGroup?: string;
  relationshipClass?: string;
}

const PERMISSION_BY_SCOPE: Partial<Record<ContextScope, string>> = {
  knowledge: "knowledge:read",
  memory: "memory:read",
  evidence: "evidence:read",
  ai_output: "evidence:read",
  capabilities: "capability:read",
};

function json(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", ...headers },
  });
}

function parseJson<T>(value: unknown, fallback: T): T {
  if (value === null || value === undefined) return fallback;
  if (typeof value === "object") return value as T;
  try {
    return JSON.parse(String(value)) as T;
  } catch {
    return fallback;
  }
}

function objectValue(value: unknown): Record<string, JsonValue> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, JsonValue>)
    : {};
}

function stringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.map(String) : [];
}

function numberValue(value: unknown, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function freshnessStatus(
  observedAt: string,
  now: Date,
  policy: Record<string, JsonValue>
): FreshnessSource["status"] {
  const ageMs = Math.max(0, now.getTime() - Date.parse(observedAt));
  const liveMs = numberValue(policy.liveWithinMinutes, 15) * 60_000;
  const recentMs = numberValue(policy.recentWithinHours, 24) * 3_600_000;
  const historicalMs = numberValue(policy.historicalAfterDays, 30) * 86_400_000;
  if (ageMs <= liveMs) return "live";
  if (ageMs <= recentMs) return "recent";
  if (ageMs >= historicalMs) return "historical";
  return "stale";
}

function freshnessScore(status: FreshnessSource["status"]): number {
  if (status === "live") return 1;
  if (status === "recent") return 0.75;
  if (status === "stale") return 0.25;
  return 0.1;
}

async function loadView(
  db: D1Database,
  tenantId: string,
  viewId: string
): Promise<ViewConfiguration> {
  const row = await db
    .prepare(
      `SELECT view_id, view_version, fetch_plan_json, field_projection_json,
              action_projection_json, freshness_policy_json
         FROM tenant_view_registry
        WHERE tenant_id = ?1 AND view_id = ?2 AND status = 'active'
        ORDER BY view_version DESC LIMIT 1`
    )
    .bind(tenantId, viewId)
    .first<ViewRow>();
  if (!row) throw new ContextFetchError("PROJECTION_NOT_FOUND", 404);
  return {
    row,
    fetchPlan: parseJson(row.fetch_plan_json, {}),
    fieldProjection: parseJson(row.field_projection_json, {}),
    actionProjection: parseJson(row.action_projection_json, {}),
    freshnessPolicy: parseJson(row.freshness_policy_json, {}),
  };
}

async function loadEntity(db: D1Database, plan: ContextPlan): Promise<EntityRow> {
  const row = await db
    .prepare(
      `SELECT entity_spine_id, tenant_id, canonical_type, canonical_key,
              display_label, lifecycle_state, attributes_json,
              source_summary_json, updated_at
         FROM entity_spine
        WHERE tenant_id = ?1 AND entity_spine_id = ?2 AND deleted_at IS NULL`
    )
    .bind(plan.tenantId, plan.selectedEntityId)
    .first<EntityRow>();
  if (!row) throw new ContextFetchError("ENTITY_NOT_FOUND", 404);
  if (plan.selectedEntityType && row.canonical_type !== plan.selectedEntityType) {
    throw new ContextFetchError("ENTITY_TYPE_MISMATCH", 409);
  }
  return row;
}

async function loadRelated(db: D1Database, plan: ContextPlan): Promise<RelatedRow[]> {
  if (!plan.scopes.includes("relationships") || plan.relationshipDepth === 0) return [];
  const result = await db
    .prepare(
      `WITH RECURSIVE reachable(entity_id, traversal_depth, path,
             relationship_type, relationship_data_json, relationship_provenance_json) AS (
         SELECT ?2, 0, ',' || ?2 || ',', '', '{}', '{}'
         UNION ALL
         SELECT CASE WHEN r.source_spine_id = reachable.entity_id
                     THEN r.target_spine_id ELSE r.source_spine_id END,
                reachable.traversal_depth + 1,
                reachable.path || CASE WHEN r.source_spine_id = reachable.entity_id
                                       THEN r.target_spine_id ELSE r.source_spine_id END || ',',
                r.relationship_type, r.relationship_data_json, r.provenance_json
           FROM reachable
           JOIN spine_relationships r
             ON r.tenant_id = ?1 AND r.valid_to IS NULL
            AND (r.source_spine_id = reachable.entity_id OR r.target_spine_id = reachable.entity_id)
          WHERE reachable.traversal_depth < ?3
            AND instr(reachable.path, ',' || CASE WHEN r.source_spine_id = reachable.entity_id
                                                 THEN r.target_spine_id ELSE r.source_spine_id END || ',') = 0
       )
       SELECT es.entity_spine_id, es.tenant_id, es.canonical_type, es.canonical_key,
              es.display_label, es.lifecycle_state, es.attributes_json,
              es.source_summary_json, es.updated_at,
              reachable.relationship_type, reachable.relationship_data_json,
              reachable.relationship_provenance_json, MIN(reachable.traversal_depth) AS traversal_depth
         FROM reachable
         JOIN entity_spine es ON es.entity_spine_id = reachable.entity_id AND es.tenant_id = ?1
        WHERE reachable.traversal_depth > 0 AND es.deleted_at IS NULL
        GROUP BY es.entity_spine_id
        ORDER BY traversal_depth, es.entity_spine_id
        LIMIT 100`
    )
    .bind(plan.tenantId, plan.selectedEntityId, plan.relationshipDepth)
    .all<RelatedRow>();
  return result.results;
}

async function loadExternalIdentities(
  db: D1Database,
  tenantId: string,
  entityIds: string[]
): Promise<Map<string, ExternalIdentityRow[]>> {
  const output = new Map<string, ExternalIdentityRow[]>();
  if (!entityIds.length) return output;
  const placeholders = entityIds.map(() => "?").join(",");
  const rows = await db
    .prepare(
      `SELECT entity_spine_id, provider, external_id, observed_at
         FROM external_identities
        WHERE tenant_id = ? AND active = 1 AND entity_spine_id IN (${placeholders})
        ORDER BY source_priority, observed_at DESC`
    )
    .bind(tenantId, ...entityIds)
    .all<ExternalIdentityRow>();
  for (const row of rows.results) {
    output.set(row.entity_spine_id, [...(output.get(row.entity_spine_id) ?? []), row]);
  }
  return output;
}

async function loadSourceLinks(
  db: D1Database,
  tenantId: string,
  entityIds: string[]
): Promise<Map<string, SourceLinkRow[]>> {
  const output = new Map<string, SourceLinkRow[]>();
  if (!entityIds.length) return output;
  const placeholders = entityIds.map(() => "?").join(",");
  const rows = await db
    .prepare(
      `SELECT source_link_id, entity_spine_id, source_ref, source_layer,
              preview_text, relevance_confidence, created_at
         FROM source_links
        WHERE tenant_id = ? AND entity_spine_id IN (${placeholders})
          AND (expires_at IS NULL OR expires_at > datetime('now'))
        ORDER BY is_primary DESC, relevance_confidence DESC, created_at DESC
        LIMIT 100`
    )
    .bind(tenantId, ...entityIds)
    .all<SourceLinkRow>();
  for (const row of rows.results) {
    if (!row.entity_spine_id) continue;
    output.set(row.entity_spine_id, [...(output.get(row.entity_spine_id) ?? []), row]);
  }
  return output;
}

async function loadUnresolved(
  db: D1Database,
  tenantId: string,
  entityId: string
): Promise<{ links: UnresolvedEntityLink[]; uncertainties: EntityContextUncertainty[] }> {
  const links = await db
    .prepare(
      `SELECT source_ref, reason FROM entity_context_unresolved_links
        WHERE tenant_id = ?1 AND anchor_spine_id = ?2 AND status = 'open'
        ORDER BY created_at LIMIT 100`
    )
    .bind(tenantId, entityId)
    .all<{ source_ref: string; reason: string }>();
  const uncertaintyRows = await db
    .prepare(
      `SELECT code, summary, source_refs_json FROM entity_context_uncertainties
        WHERE tenant_id = ?1 AND anchor_spine_id = ?2 AND status = 'open'
        ORDER BY created_at LIMIT 100`
    )
    .bind(tenantId, entityId)
    .all<{ code: string; summary: string; source_refs_json: string }>();
  return {
    links: links.results.map((row) => ({ sourceRef: row.source_ref, reason: row.reason })),
    uncertainties: uncertaintyRows.results.map((row) => ({
      code: row.code,
      summary: row.summary,
      sourceRefs: parseJson(row.source_refs_json, []),
    })),
  };
}

function relationshipDisclosure(row: RelatedRow): RelationshipDisclosure {
  const data = parseJson<Record<string, JsonValue>>(row.relationship_data_json, {});
  return {
    targetEntityId: row.entity_spine_id,
    relationshipType: row.relationship_type,
    ...(typeof data.relationshipGroup === "string"
      ? { relationshipGroup: data.relationshipGroup }
      : {}),
    ...(typeof data.relationshipClass === "string"
      ? { relationshipClass: data.relationshipClass }
      : {}),
  };
}

function buildLiveEntity(
  row: EntityRow,
  identities: ExternalIdentityRow[],
  sourceLinks: SourceLinkRow[],
  knownRelationships: KnownEntityRelationship[],
  unresolvedLinks: UnresolvedEntityLink[],
  uncertainties: EntityContextUncertainty[],
  now: Date,
  freshnessPolicy: Record<string, JsonValue>
): LiveEntity {
  const externalIdentities: ExternalIdentity[] = identities.map((identity) => ({
    source: identity.provider,
    externalId: identity.external_id,
  }));
  const provenance: EntityContextProvenance[] = identities.length
    ? identities.map((identity) => ({
        sourceRef: `${identity.provider}:${identity.external_id}`,
        observedAt: identity.observed_at,
      }))
    : [{ sourceRef: `spine:${row.entity_spine_id}`, observedAt: row.updated_at }];
  const evidence: EntityContextEvidence[] = sourceLinks.map((link) => ({
    sourceRef: link.source_link_id,
    observedAt: link.created_at,
    ...(link.preview_text ? { summary: link.preview_text } : {}),
  }));
  const status = freshnessStatus(row.updated_at, now, freshnessPolicy);
  return {
    canonicalId: row.entity_spine_id,
    canonicalType: row.canonical_type,
    lifecycleState: row.lifecycle_state ?? "unknown",
    externalIdentities,
    provenance,
    freshness: freshnessScore(status),
    evidence,
    knownRelationships,
    unresolvedLinks,
    uncertainties,
  };
}

async function loadMemory(db: D1Database, plan: ContextPlan): Promise<MemoryScopes> {
  const output: MemoryScopes = {
    session: [],
    user: [],
    work: [],
    entity: [],
    organization: [],
  };
  if (!plan.scopes.includes("memory")) return output;
  const rows = await db
    .prepare(
      `SELECT memory_id, memory_scope, summary, source_refs_json, updated_at, confidence
         FROM memory_entries
        WHERE tenant_id = ?1 AND status = 'active'
          AND (expires_at IS NULL OR expires_at > datetime('now'))
          AND (subject_spine_id = ?2 OR memory_scope IN ('user', 'work', 'org'))
        ORDER BY updated_at DESC LIMIT 100`
    )
    .bind(plan.tenantId, plan.selectedEntityId)
    .all<{
      memory_id: string;
      memory_scope: string;
      summary: string | null;
      source_refs_json: string;
      updated_at: string;
      confidence: number | null;
    }>();
  const keyByScope: Record<string, keyof MemoryScopes> = {
    session: "session",
    user: "user",
    work: "work",
    entity: "entity",
    org: "organization",
  };
  for (const row of rows.results) {
    const key = keyByScope[row.memory_scope];
    if (!key) continue;
    const item: MemoryItem = {
      memoryId: row.memory_id,
      summary: row.summary ?? "",
      sourceRefs: parseJson(row.source_refs_json, []),
      observedAt: row.updated_at,
      ...(row.confidence === null ? {} : { confidence: row.confidence }),
    };
    output[key].push(item);
  }
  return output;
}

async function loadAiOutputs(db: D1Database, plan: ContextPlan): Promise<EvidenceBoundOutput[]> {
  if (!plan.scopes.includes("ai_output")) return [];
  const rows = await db
    .prepare(
      `SELECT output_id, content, evidence_ids_json, uncertainty_json
         FROM evidence_bound_ai_outputs
        WHERE tenant_id = ?1 AND entity_spine_id = ?2 AND status = 'active'
          AND (expires_at IS NULL OR expires_at > datetime('now'))
        ORDER BY created_at DESC LIMIT 20`
    )
    .bind(plan.tenantId, plan.selectedEntityId)
    .all<{
      output_id: string;
      content: string;
      evidence_ids_json: string;
      uncertainty_json: string;
    }>();
  return rows.results.map((row) => ({
    outputId: row.output_id,
    content: row.content,
    evidenceIds: parseJson(row.evidence_ids_json, []),
    uncertainty: parseJson(row.uncertainty_json, []),
  }));
}

function resolveCapabilities(
  actions: Record<string, JsonValue>,
  include: boolean
): EffectiveCapability[] {
  if (!include) return [];
  return Object.entries(actions)
    .filter(([, value]) => value !== false && value !== null)
    .map(([action, value]) => ({
      capabilityId: typeof value === "string" ? value : action,
      allowed: true,
      reason: "authorized_projection",
      requiresApproval: action !== "read",
    }));
}

export function createD1ContextFetchPorts(env: Env): ContextFetchPorts {
  let view: ViewConfiguration | null = null;

  return {
    async authorize(identity, request): Promise<PolicySnapshot> {
      if (!identity.permissions.includes("context:read")) {
        throw new ContextFetchError("CONTEXT_FORBIDDEN", 403);
      }
      const tenant = await env.DB.prepare("SELECT status FROM tenants WHERE tenant_id = ?1")
        .bind(identity.tenantId)
        .first<{ status: string }>();
      if (!tenant) throw new ContextFetchError("TENANT_NOT_FOUND", 404);
      if (tenant.status !== "active") throw new ContextFetchError("TENANT_UNAVAILABLE", 403);

      view = await loadView(
        env.DB,
        identity.tenantId,
        request.projection.viewId ?? request.projection.projectionId
      );
      const relationPlan = objectValue(view.fetchPlan.relations);
      const configuredDepth = Math.max(0, Math.min(4, numberValue(relationPlan.depth, 1)));
      const allowedScopes = request.requestedScopes.filter((scope) => {
        const permission = PERMISSION_BY_SCOPE[scope];
        return permission
          ? identity.permissions.includes(permission)
          : identity.permissions.includes("context:read");
      });
      return {
        policyId: `view:${view.row.view_id}:${view.row.view_version}`,
        version: String(view.row.view_version),
        evaluatedAt: new Date().toISOString(),
        maximumRelationshipDepth: configuredDepth,
        redactedFields: stringArray(view.fieldProjection.sensitive),
        allowDegradedEntity360: identity.permissions.includes("entity360:degraded:read"),
        allowedScopes,
      };
    },

    async read(plan): Promise<ContextReadSnapshot> {
      view ??= await loadView(env.DB, plan.tenantId, plan.viewId ?? plan.projectionId);
      const now = new Date();
      const selected = await loadEntity(env.DB, plan);
      const relatedRows = await loadRelated(env.DB, plan);
      const entityIds = [
        selected.entity_spine_id,
        ...relatedRows.map((row) => row.entity_spine_id),
      ];
      const [externalByEntity, sourceLinksByEntity, unresolved, memory, aiOutputs] =
        await Promise.all([
          loadExternalIdentities(env.DB, plan.tenantId, entityIds),
          loadSourceLinks(env.DB, plan.tenantId, entityIds),
          loadUnresolved(env.DB, plan.tenantId, selected.entity_spine_id),
          loadMemory(env.DB, plan),
          loadAiOutputs(env.DB, plan),
        ]);

      const relationshipDisclosures = relatedRows.map(relationshipDisclosure);
      const anchorEntity = buildLiveEntity(
        selected,
        externalByEntity.get(selected.entity_spine_id) ?? [],
        sourceLinksByEntity.get(selected.entity_spine_id) ?? [],
        relationshipDisclosures,
        unresolved.links,
        unresolved.uncertainties,
        now,
        view.freshnessPolicy
      );
      const relatedEntities: ResolvedRelatedEntity[] = relatedRows.map((row) => {
        const disclosure = relationshipDisclosure(row);
        const relationshipData = parseJson<Record<string, JsonValue>>(
          row.relationship_data_json,
          {}
        );
        const missingClass = typeof relationshipData.relationshipClass !== "string";
        return {
          ...buildLiveEntity(
            row,
            externalByEntity.get(row.entity_spine_id) ?? [],
            sourceLinksByEntity.get(row.entity_spine_id) ?? [],
            [],
            [],
            missingClass
              ? [
                  {
                    code: "relationship_class_unresolved",
                    summary: `Relationship ${row.relationship_type} has no classified relationship class`,
                    sourceRefs: [row.entity_spine_id],
                  },
                ]
              : [],
            now,
            view!.freshnessPolicy
          ),
          relationship: {
            relationshipType: disclosure.relationshipType,
            ...(disclosure.relationshipGroup
              ? { relationshipGroup: disclosure.relationshipGroup }
              : {}),
            relationshipClass: disclosure.relationshipClass ?? "unclassified",
          },
        };
      });
      const allLinks = [...sourceLinksByEntity.values()].flat();
      const evidenceItems: EvidenceItem[] = plan.scopes.includes("evidence")
        ? allLinks.map((link) => ({
            evidenceId: link.source_link_id,
            sourceRef: link.source_ref,
            observedAt: link.created_at,
            freshness: freshnessStatus(link.created_at, now, view!.freshnessPolicy),
            authority: link.source_layer === "spine" ? "canonical" : "derived",
            ...(link.preview_text ? { summary: link.preview_text } : {}),
            redacted: false,
          }))
        : [];
      const knowledgeLinks = allLinks.filter((link) => link.source_layer === "knowledge");
      const knowledge: KnowledgeContext = plan.scopes.includes("knowledge")
        ? {
            items: knowledgeLinks.map((link) => ({
              knowledgeId: link.source_link_id,
              summary: link.preview_text ?? "",
              sourceRefs: [link.source_ref],
              ...(link.relevance_confidence === null
                ? {}
                : { confidence: link.relevance_confidence }),
            })),
            completeness: knowledgeLinks.length ? "partial" : "none",
            missingSources: knowledgeLinks.length ? [] : ["knowledge"],
          }
        : { items: [], completeness: "none", missingSources: [] };
      const resolvedCount = relatedEntities.length;
      const unresolvedCount = unresolved.links.length;
      const coverage =
        resolvedCount + unresolvedCount === 0
          ? 0
          : resolvedCount / (resolvedCount + unresolvedCount);
      const entityFreshness = [anchorEntity, ...relatedEntities].map((entity) => entity.freshness);
      const confidenceValues = allLinks
        .map((link) => link.relevance_confidence)
        .filter((value): value is number => value !== null && Number.isFinite(value));
      const entity360Policy = objectValue(view.fetchPlan.entity360);
      const prior = await env.DB.prepare(
        `SELECT formed_at FROM entity360_projection_snapshots
          WHERE tenant_id = ?1 AND anchor_spine_id = ?2
          ORDER BY formed_at DESC LIMIT 1`
      )
        .bind(plan.tenantId, plan.selectedEntityId)
        .first<{ formed_at: string }>();
      const entityInput: Entity360FormationInput = {
        anchor: anchorEntity,
        resolvedRelatedEntities: relatedEntities,
        unresolvedLinks: unresolved.links,
        uncertainties: unresolved.uncertainties,
        coverage,
        freshness: entityFreshness.length ? Math.min(...entityFreshness) : 0,
        confidence: confidenceValues.length
          ? confidenceValues.reduce((sum, value) => sum + value, 0) / confidenceValues.length
          : 0,
        previouslyFormed: Boolean(prior),
        evaluatedAt: now.toISOString(),
        policy: {
          version:
            typeof entity360Policy.version === "string"
              ? entity360Policy.version
              : `view-${view.row.view_version}`,
          minimumResolvedRelatedEntities: numberValue(
            entity360Policy.minimumResolvedRelatedEntities,
            2
          ),
          requiredRelationshipGroups: stringArray(entity360Policy.requiredRelationshipGroups),
          requiredRelationshipClasses: stringArray(entity360Policy.requiredRelationshipClasses),
          minimumEvidenceCount: numberValue(entity360Policy.minimumEvidenceCount, 1),
          minimumCoverage: numberValue(entity360Policy.minimumCoverage, 0),
          minimumFreshness: numberValue(entity360Policy.minimumFreshness, 0),
          minimumConfidence: numberValue(entity360Policy.minimumConfidence, 0),
        },
      };
      const freshnessSources: FreshnessSource[] = [selected, ...relatedRows].map((row) => ({
        sourceRef: `spine:${row.entity_spine_id}`,
        observedAt: row.updated_at,
        status: freshnessStatus(row.updated_at, now, view!.freshnessPolicy),
      }));

      return {
        selectionFields: {
          entityId: selected.entity_spine_id,
          canonicalType: selected.canonical_type,
          displayLabel: selected.display_label,
          lifecycleState: selected.lifecycle_state,
          attributes: parseJson(selected.attributes_json, {}),
          sourceSummary: parseJson(selected.source_summary_json, {}),
          updatedAt: selected.updated_at,
        },
        entityInput,
        knowledge,
        memory,
        evidence: { items: evidenceItems, aiOutputs },
        capabilities: resolveCapabilities(
          view.actionProjection,
          plan.scopes.includes("capabilities")
        ),
        freshnessSources,
        uncertainties: unresolved.uncertainties,
      };
    },

    async readLastFormedEntity360(plan): Promise<Entity360Projection | null> {
      const row = await env.DB.prepare(
        `SELECT projection_json FROM entity360_projection_snapshots
          WHERE tenant_id = ?1 AND anchor_spine_id = ?2
          ORDER BY formed_at DESC LIMIT 1`
      )
        .bind(plan.tenantId, plan.selectedEntityId)
        .first<{ projection_json: string }>();
      return row ? parseJson<Entity360Projection | null>(row.projection_json, null) : null;
    },

    async persist(bundle): Promise<void> {
      const createdAt = new Date().toISOString();
      await env.DB.prepare(
        `INSERT INTO view_context_snapshots (
           context_id, tenant_id, workspace_id, principal_id, source_view_id,
           target_view_id, selected_spine_id, context_bundle_json, policy_snapshot_json,
           freshness_summary_json, return_state_json, created_at, expires_at
         ) VALUES (?1, ?2, NULL, ?3, ?4, NULL, ?5, ?6, ?7, ?8, ?9, ?10, ?11)`
      )
        .bind(
          bundle.contextId,
          bundle.tenantId,
          bundle.principal.principalId,
          bundle.projection.viewId ?? bundle.projection.projectionId,
          bundle.selection.entityId,
          JSON.stringify(bundle),
          JSON.stringify(bundle.policy),
          JSON.stringify(bundle.freshness),
          JSON.stringify(bundle.returnState),
          createdAt,
          bundle.expiresAt
        )
        .run();
      if (bundle.entity360 && bundle.formation.state === "formed") {
        await env.DB.prepare(
          `INSERT INTO entity360_projection_snapshots (
             projection_snapshot_id, tenant_id, anchor_spine_id, projection_json,
             formation_json, freshness_json, formed_at, expires_at
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)`
        )
          .bind(
            crypto.randomUUID(),
            bundle.tenantId,
            bundle.selection.entityId,
            JSON.stringify(bundle.entity360),
            JSON.stringify(bundle.formation),
            JSON.stringify(bundle.freshness),
            bundle.formation.evaluatedAt,
            bundle.expiresAt
          )
          .run();
      }
      await env.CONTEXT_CACHE?.put(
        `active-context:${bundle.tenantId}:${bundle.principal.principalId}:${bundle.contextId}`,
        JSON.stringify(bundle),
        {
          expirationTtl: Math.max(
            60,
            Math.floor((Date.parse(bundle.expiresAt) - Date.now()) / 1000)
          ),
        }
      );
    },

    now: () => new Date(),
    newContextId: () => crypto.randomUUID(),
    expiresAt: (now) => new Date(now.getTime() + 15 * 60_000).toISOString(),
  };
}

function trustedIdentity(
  request: Request,
  tenantId: string,
  gatewayAssertion: string
): TrustedContextIdentity | null {
  if (request.headers.get("x-iw-gateway-auth") !== gatewayAssertion) return null;
  if (request.headers.get("x-iw-gateway-context") !== "active-context.v1") return null;
  if (request.headers.get("x-iw-tenant-id") !== tenantId) return null;
  const principalId = request.headers.get("x-iw-principal-id");
  const sessionId = request.headers.get("x-iw-session-id");
  if (!principalId || !sessionId) return null;
  const list = (name: string) =>
    (request.headers.get(name) ?? "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  return {
    tenantId,
    principalId,
    sessionId,
    roles: list("x-iw-role-ids"),
    permissions: list("x-iw-permissions"),
  };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const match = url.pathname.match(/^\/v1\/tenants\/([^/]+)\/context:fetch$/);
    if (!match || request.method !== "POST") return json({ error: "NOT_FOUND" }, 404);

    const tenantId = decodeURIComponent(match[1]);
    const gatewayAssertion =
      typeof env.GATEWAY_CONNECTOR_AUTH_SECRET === "object"
        ? await env.GATEWAY_CONNECTOR_AUTH_SECRET.get()
        : env.GATEWAY_CONNECTOR_AUTH_SECRET;
    if (!gatewayAssertion) return json({ error: "GATEWAY_AUTH_UNAVAILABLE" }, 503);
    const identity = trustedIdentity(request, tenantId, gatewayAssertion);
    if (!identity) return json({ error: "GATEWAY_AUTH_REQUIRED" }, 401);

    let body: AuthorizedContextFetchRequest;
    try {
      body = parseAuthorizedContextFetchRequest(await request.json(), {
        rejectIdentityFields: true,
      });
    } catch (error) {
      const contextError = error as { code?: string; message?: string; status?: number };
      return json(
        { error: contextError.code ?? "INVALID_REQUEST", message: contextError.message },
        contextError.status ?? 400
      );
    }

    try {
      const bundle = await createContextFetchService(createD1ContextFetchPorts(env)).fetch(
        identity,
        body
      );
      return json(bundle, 200, {
        "cache-control": "private, no-store",
        "x-iw-context-id": bundle.contextId,
      });
    } catch (error) {
      const contextError =
        error instanceof ContextFetchError
          ? error
          : new ContextFetchError(
              "CONTEXT_FETCH_FAILED",
              500,
              error instanceof Error ? error.message : String(error)
            );
      return json({ error: contextError.code, message: contextError.message }, contextError.status);
    }
  },
};

/** Retained Durable Object class for deployed binding compatibility. */
export class ContextMemoryDO extends DurableObject<Env> {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== "POST" || !new URL(request.url).pathname.endsWith("/context")) {
      return json({ error: "NOT_FOUND" }, 404);
    }
    let body: { scopes?: string[]; limit?: number };
    try {
      body = await request.json();
    } catch {
      return json({ error: "INVALID_REQUEST" }, 400);
    }
    const limit = Math.max(1, Math.min(50, body.limit ?? 12));
    const scopes = body.scopes ?? ["session", "user", "work"];
    const output: Record<string, Array<Record<string, JsonValue>>> = {
      session: [],
      user: [],
      work: [],
    };
    for (const scope of scopes) {
      if (!Object.hasOwn(output, scope)) continue;
      const entries =
        (await this.ctx.storage.get<Array<Record<string, JsonValue>>>(`${scope}:entries`)) ?? [];
      output[scope] = entries.slice(0, limit);
    }
    return json(output);
  }

  async contextPut(
    scope: "session" | "user" | "work",
    entry: Record<string, JsonValue>
  ): Promise<void> {
    const key = `${scope}:entries`;
    const entries = (await this.ctx.storage.get<Array<Record<string, JsonValue>>>(key)) ?? [];
    entries.unshift(entry);
    entries.splice(200);
    await this.ctx.storage.put(key, entries);
  }
}
