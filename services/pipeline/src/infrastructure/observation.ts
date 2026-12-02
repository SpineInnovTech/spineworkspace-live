/**
 * Infrastructure observations → Flow A (structured operational context).
 *
 * The deployed estate is ordinary business context: a Worker, an MCP server, an
 * integration and an agent are Assets; a dependency is an edge. This module is
 * the only place that translates a provider readback into normalized records,
 * so the translation is testable without a provider, a database or a deploy.
 *
 * Boundaries that matter:
 * - It maps metadata, never observations. A raw provider payload must not reach
 *   the canonical store through this path: attributes are an explicit allowlist
 *   of non-secret, scalar facts and a secret-shaped key fails closed.
 * - Identity is deterministic from (tenant, kind, external id), so the same
 *   Worker observed twice is the same Asset, and replay is a replay — not a
 *   second version.
 * - A deployment is a property of the Asset plus a timeline event, not a new
 *   entity type invented for one provider.
 */

import { getCanonicalType, generateCanonicalId } from "../canonical/entity-type-map";
import type { NormalizedRecord } from "../canonical/canonical-writer";

export type InfrastructureResourceKind =
  | "service"
  | "worker"
  | "mcp_server"
  | "integration"
  | "agent"
  | "dependency";

export interface InfrastructureResourceRef {
  kind: InfrastructureResourceKind;
  /** Stable provider identifier: a Worker name, a repository slug, a server id. */
  externalId: string;
  /** Human label shown in the graph. Defaults to the external id. */
  name?: string;
}

export interface InfrastructureDeployment {
  id: string;
  versionId?: string;
  deployedAt: string;
  /** Traffic share, 0–100. */
  percentage?: number;
}

export interface InfrastructureObservation {
  tenantId: string;
  provider: string;
  observedAt: string;
  /** Reference the readback can be re-fetched from, e.g. `cloudflare:deployment:<id>`. */
  evidenceRef: string;
  resource: InfrastructureResourceRef;
  deployment?: InfrastructureDeployment;
  dependencies?: InfrastructureResourceRef[];
  /** Non-secret, scalar facts. Nested objects are rejected on purpose. */
  attributes?: Record<string, string | number | boolean | null>;
}

export interface InfrastructureRelationship {
  fromCanonicalId: string;
  fromType: string;
  toCanonicalId: string;
  toType: string;
  relationType: "depends_on";
  metadata: Record<string, unknown>;
}

export interface InfrastructureObservationResult {
  records: NormalizedRecord[];
  relationships: InfrastructureRelationship[];
  /** Deterministic intake identity per record, so replay is idempotent. */
  events: Record<string, { id: string; hash: string; workspaceId: string }>;
}

/** The narrow write surface this module needs, so the translation stays
 * testable and the caller keeps the canonical writer's own guarantees. */
export interface InfrastructureWriter {
  write(
    record: NormalizedRecord,
    options: { inputEvent: { id: string; hash: string; workspaceId: string } }
  ): Promise<{ success: boolean; version: number; input_event_replayed?: boolean; error?: string }>;
  upsertRelationship(
    fromCanonicalId: string,
    fromType: string,
    toCanonicalId: string,
    toType: string,
    relationType: string,
    tenantId: string,
    metadata?: Record<string, unknown>
  ): Promise<boolean>;
}

export interface InfrastructureWriteResult {
  versions: Record<string, number>;
  replayed: string[];
  edgesInserted: number;
}

const SECRET_SHAPED =
  /(secret|token|password|passwd|credential|private[_-]?key|api[_-]?key|authorization|cookie|signature)/i;
const ATTRIBUTE_KEY = /^[a-z][a-zA-Z0-9_.-]{0,63}$/;
const MAX_VALUE_LENGTH = 512;
const MAX_DEPENDENCIES = 100;

export class InfrastructureObservationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InfrastructureObservationError";
  }
}

function assertReference(ref: InfrastructureResourceRef, field: string): void {
  if (!ref || typeof ref !== "object")
    throw new InfrastructureObservationError(`${field}_required`);
  if (!Object.hasOwn(KIND_TO_TYPE, ref.kind))
    throw new InfrastructureObservationError(`${field}_kind_invalid`);
  if (typeof ref.externalId !== "string" || !ref.externalId.trim() || ref.externalId.length > 240) {
    throw new InfrastructureObservationError(`${field}_external_id_invalid`);
  }
  if (ref.name !== undefined && (typeof ref.name !== "string" || ref.name.length > 240)) {
    throw new InfrastructureObservationError(`${field}_name_invalid`);
  }
}

const KIND_TO_TYPE: Record<InfrastructureResourceKind, string> = {
  service: "service",
  worker: "worker",
  mcp_server: "mcp_server",
  integration: "integration",
  agent: "agent",
  dependency: "service",
};

function canonicalType(kind: InfrastructureResourceKind): string {
  const type = getCanonicalType(KIND_TO_TYPE[kind]);
  if (!type) throw new InfrastructureObservationError(`infrastructure_kind_unmapped:${kind}`);
  return type;
}

/** Allowlisted metadata only. A secret-shaped or nested value is a defect in the
 * caller, not something to coerce or drop silently. */
export function assertNonSecretAttributes(
  attributes: Record<string, unknown> | undefined
): Record<string, string | number | boolean | null> {
  if (attributes === undefined) return {};
  const out: Record<string, string | number | boolean | null> = {};
  for (const [key, value] of Object.entries(attributes)) {
    if (!ATTRIBUTE_KEY.test(key))
      throw new InfrastructureObservationError(`attribute_key_invalid:${key}`);
    // A string is the only scalar that can carry a credential. A numeric
    // aggregate such as `secretBindingCount: 2` is a legitimate fact, so the
    // key alone is not enough to refuse it.
    if (SECRET_SHAPED.test(key) && typeof value === "string") {
      throw new InfrastructureObservationError(`attribute_secret_shaped:${key}`);
    }
    if (value === null || typeof value === "boolean") out[key] = value;
    else if (typeof value === "number") {
      if (!Number.isFinite(value))
        throw new InfrastructureObservationError(`attribute_value_invalid:${key}`);
      out[key] = value;
    } else if (typeof value === "string") {
      if (value.length > MAX_VALUE_LENGTH)
        throw new InfrastructureObservationError(`attribute_value_too_long:${key}`);
      if (SECRET_SHAPED.test(key))
        throw new InfrastructureObservationError(`attribute_secret_shaped:${key}`);
      out[key] = value;
    } else throw new InfrastructureObservationError(`attribute_value_not_scalar:${key}`);
  }
  return out;
}

function hex(bytes: ArrayBuffer): string {
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

async function digest(value: unknown): Promise<string> {
  const input = new TextEncoder().encode(JSON.stringify(value));
  return hex(await crypto.subtle.digest("SHA-256", input));
}

function recordFor(
  observation: InfrastructureObservation,
  ref: InfrastructureResourceRef,
  attributes: Record<string, string | number | boolean | null>,
  isSubject: boolean
): NormalizedRecord {
  const externalId = ref.externalId.trim();
  const data: Record<string, unknown> = {
    name: ref.name ?? externalId,
    status: "active",
    domain: "engineering",
    resource_kind: ref.kind,
    provider: observation.provider,
    external_id: externalId,
    observed_at: observation.observedAt,
    evidence_ref: observation.evidenceRef,
    ...(isSubject && observation.deployment ? { deployment: observation.deployment } : {}),
    ...attributes,
  };
  return {
    // Stable across replays; the writer treats it as the actor for the timeline.
    id: `infra:${observation.provider}:${ref.kind}:${externalId}`,
    tenant_id: observation.tenantId,
    type: KIND_TO_TYPE[ref.kind],
    source_tool: observation.provider,
    source_id: externalId,
    data,
    created_at: observation.observedAt,
    updated_at: observation.observedAt,
    version: 1,
  };
}

/**
 * Translate one observed readback into records, edges and deterministic intake
 * identities. The caller writes them through `CanonicalSpineWriter` with the
 * matching `events` entry; nothing here touches storage.
 */
export async function observationToCanonical(
  observation: InfrastructureObservation,
  workspaceId: string
): Promise<InfrastructureObservationResult> {
  if (!observation.tenantId?.trim()) throw new InfrastructureObservationError("tenant_id_required");
  if (!workspaceId?.trim()) throw new InfrastructureObservationError("workspace_id_required");
  if (!observation.provider?.trim()) throw new InfrastructureObservationError("provider_required");
  if (!observation.evidenceRef?.trim())
    throw new InfrastructureObservationError("evidence_ref_required");
  if (!Number.isFinite(Date.parse(observation.observedAt))) {
    throw new InfrastructureObservationError("observed_at_invalid");
  }
  assertReference(observation.resource, "resource");
  const dependencies = observation.dependencies ?? [];
  if (dependencies.length > MAX_DEPENDENCIES)
    throw new InfrastructureObservationError("dependencies_too_many");
  dependencies.forEach((dependency, index) => assertReference(dependency, `dependency_${index}`));

  const attributes = assertNonSecretAttributes(observation.attributes);
  const subject = recordFor(observation, observation.resource, attributes, true);
  const records = [
    subject,
    ...dependencies.map((dependency) => recordFor(observation, dependency, {}, false)),
  ];

  const subjectId = generateCanonicalId(subject.type, subject.source_id!, observation.tenantId);
  const subjectType = canonicalType(observation.resource.kind);
  const seen = new Set<string>();
  const relationships: InfrastructureRelationship[] = [];
  for (const dependency of records.slice(1)) {
    const toCanonicalId = generateCanonicalId(
      dependency.type,
      dependency.source_id!,
      observation.tenantId
    );
    // The same dependency listed twice is one edge, not two.
    if (toCanonicalId === subjectId || seen.has(toCanonicalId)) continue;
    seen.add(toCanonicalId);
    relationships.push({
      fromCanonicalId: subjectId,
      fromType: subjectType,
      toCanonicalId,
      toType: dependency.type,
      relationType: "depends_on",
      metadata: { provider: observation.provider, evidence_ref: observation.evidenceRef },
    });
  }

  const events: InfrastructureObservationResult["events"] = {};
  for (const record of records) {
    const hash = await digest([record.type, record.data]);
    events[record.id] = {
      // Observation + record identity: a replay keeps its id, a new observation
      // of the same resource gets a new one and therefore a new version.
      id: await digest([observation.evidenceRef, record.id]),
      hash,
      workspaceId,
    };
  }
  return { records, relationships, events };
}

/**
 * The single write path for an infrastructure readback: records are admitted
 * with their deterministic intake identity, then edges are upserted. A failure
 * is returned, never swallowed — an unconfirmed write is not an observation.
 */
export async function persistInfrastructureObservation(
  writer: InfrastructureWriter,
  observation: InfrastructureObservation,
  workspaceId: string
): Promise<InfrastructureWriteResult> {
  const { records, relationships, events } = await observationToCanonical(observation, workspaceId);
  const versions: Record<string, number> = {};
  const replayed: string[] = [];
  for (const record of records) {
    const result = await writer.write(record, { inputEvent: events[record.id] });
    if (!result.success) {
      throw new InfrastructureObservationError(
        `canonical_write_failed:${record.id}:${result.error ?? "unknown"}`
      );
    }
    versions[record.id] = result.version;
    if (result.input_event_replayed) replayed.push(record.id);
  }
  let edgesInserted = 0;
  for (const edge of relationships) {
    const inserted = await writer.upsertRelationship(
      edge.fromCanonicalId,
      edge.fromType,
      edge.toCanonicalId,
      edge.toType,
      edge.relationType,
      observation.tenantId,
      edge.metadata
    );
    if (inserted) edgesInserted++;
  }
  return { versions, replayed, edgesInserted };
}
