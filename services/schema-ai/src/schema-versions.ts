/**
 * Tenant/workspace schema application: validate, version, persist (ADR-2026-11-02-01).
 *
 * Only reachable through the Gateway. Tenant, workspace and actor come from
 * Gateway-verified identity, never from the request body.
 */

import {
  createInitialBaseTenantSchema,
  propagateDataAndAdaptTenantSchema,
  SchemaInvarianceViolationError,
  type DataPropagationInput,
  type TenantAdaptiveSchemaState,
} from "@spineworkspace/spine-schema";

export interface ProposedSchema {
  entityTypes: string[];
  domains: string[];
  capabilities: string[];
}

export interface SchemaValidation {
  valid: boolean;
  issues: string[];
}

export interface SchemaVersionRecord {
  schemaId: string;
  tenantId: string;
  workspaceId: string;
  version: number;
  contentHash: string;
  status: "validated";
  schema: ProposedSchema;
  validation: SchemaValidation;
  appliedBy: string;
  createdAt: string;
}

export type ApplySchemaResult =
  | { ok: true; idempotent: boolean; record: SchemaVersionRecord }
  | { ok: false; validation: SchemaValidation };

type AdaptiveMetadata = Pick<
  TenantAdaptiveSchemaState,
  "createdAt" | "extensions" | "industryVertical"
>;
type StoredSchema = ProposedSchema & { adaptive?: AdaptiveMetadata };
type SchemaScope = { tenantId: string; workspaceId: string; actorId: string };

interface SchemaVersionRow {
  id: string;
  tenant_id: string;
  workspace_id: string;
  version: number;
  content_hash: string;
  status: "validated";
  schema_json: string;
  validation_json: string;
  applied_by: string;
  created_at: string;
}

const ENTITY_TYPE_PATTERN = /^[a-z][a-z0-9_]{0,63}$/;
const KEY_PATTERN = /^[a-z][a-z0-9-]{0,63}$/;
const MAX_ITEMS = 200;
const MAX_WRITE_ATTEMPTS = 8;
const MAX_ADAPTIVE_METADATA_BYTES = 65_536;

function invalid(...issues: string[]): ApplySchemaResult {
  return { ok: false, validation: { valid: false, issues } };
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function checkList(
  label: string,
  value: unknown,
  pattern: RegExp,
  required: boolean,
  issues: string[]
): string[] {
  if (!isStringArray(value)) {
    issues.push(`${label} must be an array of strings`);
    return [];
  }
  if (required && value.length === 0) issues.push(`${label} must not be empty`);
  if (value.length > MAX_ITEMS) issues.push(`${label} exceeds ${MAX_ITEMS} items`);
  const seen = new Set<string>();
  for (const item of value) {
    if (!pattern.test(item)) issues.push(`${label} contains invalid key "${item}"`);
    if (seen.has(item)) issues.push(`${label} contains duplicate "${item}"`);
    seen.add(item);
  }
  return value;
}

export function validateProposedSchema(input: unknown): {
  validation: SchemaValidation;
  schema: ProposedSchema | null;
} {
  const issues: string[] = [];
  if (!input || typeof input !== "object") {
    return { validation: { valid: false, issues: ["schema must be an object"] }, schema: null };
  }
  const raw = input as Record<string, unknown>;
  const entityTypes = checkList("entityTypes", raw.entityTypes, ENTITY_TYPE_PATTERN, true, issues);
  const domains = checkList("domains", raw.domains, KEY_PATTERN, true, issues);
  const capabilities = checkList("capabilities", raw.capabilities ?? [], KEY_PATTERN, false, issues);
  if (issues.length > 0) return { validation: { valid: false, issues }, schema: null };
  return {
    validation: { valid: true, issues: [] },
    schema: {
      entityTypes: [...entityTypes].sort(),
      domains: [...domains].sort(),
      capabilities: [...capabilities].sort(),
    },
  };
}

async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Row id for one workspace's schema version. The id is a table-wide primary
 * key, so it is derived from the tenant and workspace as well as the content:
 * two workspaces adopting identical content each get their own version 1, and
 * neither learns that the other holds it.
 */
export async function schemaVersionId(
  tenantId: string,
  workspaceId: string,
  contentHash: string,
  version: number
): Promise<string> {
  const scoped = await sha256Hex(JSON.stringify([tenantId, workspaceId, contentHash]));
  return `sv_${scoped.slice(0, 24)}_${version}`;
}

export async function schemaContentHash(schema: ProposedSchema): Promise<string> {
  const canonical = JSON.stringify({
    capabilities: schema.capabilities,
    domains: schema.domains,
    entityTypes: schema.entityTypes,
  });
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(canonical));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function toRecord(row: SchemaVersionRow): SchemaVersionRecord {
  const { entityTypes, domains, capabilities } = JSON.parse(row.schema_json) as StoredSchema;
  return {
    schemaId: row.id,
    tenantId: row.tenant_id,
    workspaceId: row.workspace_id,
    version: row.version,
    contentHash: row.content_hash,
    status: row.status,
    schema: { entityTypes, domains, capabilities },
    validation: JSON.parse(row.validation_json) as SchemaValidation,
    appliedBy: row.applied_by,
    createdAt: row.created_at,
  };
}

async function findByHash(
  db: D1Database,
  tenantId: string,
  workspaceId: string,
  contentHash: string
): Promise<SchemaVersionRow | null> {
  return db
    .prepare(
      "SELECT * FROM schema_versions WHERE tenant_id = ? AND workspace_id = ? AND content_hash = ?"
    )
    .bind(tenantId, workspaceId, contentHash)
    .first<SchemaVersionRow>();
}

/** Version uniqueness plus a guarded SQLite statement prevents a stale writer
 * from overwriting a concurrent change. Callers must reread and recompute. */
async function insertNextVersion(
  db: D1Database,
  scope: SchemaScope,
  expectedVersion: number,
  schema: StoredSchema,
  contentHash: string,
  timestamp: string
): Promise<SchemaVersionRow | null> {
  const version = expectedVersion + 1;
  return db
    .prepare(`INSERT INTO schema_versions
      (id, tenant_id, workspace_id, version, content_hash, status,
       schema_json, validation_json, applied_by, created_at)
      SELECT ?, ?, ?, ?, ?, 'validated', ?, ?, ?, ?
      WHERE (SELECT COALESCE(MAX(version), 0) FROM schema_versions
        WHERE tenant_id = ? AND workspace_id = ?) = ?
      ON CONFLICT DO NOTHING RETURNING *`)
    .bind(
      await schemaVersionId(scope.tenantId, scope.workspaceId, contentHash, version),
      scope.tenantId, scope.workspaceId, version, contentHash, JSON.stringify(schema),
      JSON.stringify({ valid: true, issues: [] }), scope.actorId, timestamp,
      scope.tenantId, scope.workspaceId, expectedVersion
    )
    .first<SchemaVersionRow>();
}

function getCurrentRow(
  db: D1Database,
  tenantId: string,
  workspaceId: string
): Promise<SchemaVersionRow | null> {
  return db
    .prepare(`SELECT * FROM schema_versions WHERE tenant_id = ? AND workspace_id = ?
      AND status = 'validated' ORDER BY version DESC LIMIT 1`)
    .bind(tenantId, workspaceId)
    .first<SchemaVersionRow>();
}

export async function getCurrentSchemaVersion(
  db: D1Database,
  tenantId: string,
  workspaceId: string
): Promise<SchemaVersionRecord | null> {
  const row = await getCurrentRow(db, tenantId, workspaceId);
  return row ? toRecord(row) : null;
}

function adaptiveContentHash(parent: SchemaVersionRow, schema: StoredSchema) {
  // The parent makes A → B → A a new version rather than a replay of old A.
  return sha256Hex(JSON.stringify(["adaptive-schema.v1", parent.content_hash, schema]));
}

export async function applySchemaVersion(
  db: D1Database,
  input: SchemaScope & { schema: unknown },
  now: () => string = () => new Date().toISOString()
): Promise<ApplySchemaResult> {
  const { validation, schema } = validateProposedSchema(input.schema);
  if (!schema) return { ok: false, validation };
  const contentHash = await schemaContentHash(schema);
  for (let attempt = 0; attempt < MAX_WRITE_ATTEMPTS; attempt++) {
    const current = await getCurrentRow(db, input.tenantId, input.workspaceId);
    const stored = current ? JSON.parse(current.schema_json) as StoredSchema : null;
    if (current && stored?.adaptive) {
      if (contentHash === await schemaContentHash(stored)) {
        return { ok: true, idempotent: true, record: toRecord(current) };
      }
      // The legacy whole-schema apply path can add to, but not silently erase,
      // a governed adaptive schema or its source-owned namespaces.
      for (const key of ["entityTypes", "domains", "capabilities"] as const) {
        if (stored[key].some(value => !schema[key].includes(value))) {
          return invalid("Applying a schema cannot remove existing adaptive structure");
        }
      }
      const next = { ...schema, adaptive: stored.adaptive };
      const hash = await adaptiveContentHash(current, next);
      const row = await insertNextVersion(db, input, current.version, next, hash, now());
      if (row) return { ok: true, idempotent: false, record: toRecord(row) };
    } else {
      const existing = await findByHash(db, input.tenantId, input.workspaceId, contentHash);
      if (existing) return { ok: true, idempotent: true, record: toRecord(existing) };
      const row = await insertNextVersion(db, input, current?.version ?? 0, schema, contentHash, now());
      if (row) return { ok: true, idempotent: false, record: toRecord(row) };
    }
  }
  throw new Error("schema_version_concurrent_update");
}

/**
 * Canonical Phase 1 Base Spine Schema v1 proposal derived from @spineworkspace/spine-schema.
 * Identical for every newly created user or organization before data propagates.
 */
export function createBaseSpineProposal(tenantId = "base"): ProposedSchema {
  const base = createInitialBaseTenantSchema({ tenantId });
  return {
    entityTypes: [...base.entityTypes],
    domains: [...base.domains],
    capabilities: [...base.capabilities],
  };
}

/**
 * Phase 1: Ensures a tenant/workspace has the identical Base Spine Schema v1 provisioned.
 */
export async function ensureInitialBaseSchemaVersion(
  db: D1Database,
  input: SchemaScope,
  now: () => string = () => new Date().toISOString()
): Promise<ApplySchemaResult> {
  const current = await getCurrentRow(db, input.tenantId, input.workspaceId);
  if (current) return { ok: true, idempotent: true, record: toRecord(current) };
  const schema = createBaseSpineProposal(input.tenantId);
  const hash = await schemaContentHash(schema);
  const inserted = await insertNextVersion(db, input, 0, schema, hash, now());
  if (inserted) return { ok: true, idempotent: false, record: toRecord(inserted) };
  const raced = await getCurrentRow(db, input.tenantId, input.workspaceId);
  if (raced) return { ok: true, idempotent: true, record: toRecord(raced) };
  throw new Error("schema_bootstrap_unconfirmed");
}

function restoreAdaptiveState(
  row: SchemaVersionRow | null,
  scope: SchemaScope,
  timestamp: string
): TenantAdaptiveSchemaState {
  const stored = row ? JSON.parse(row.schema_json) as StoredSchema : null;
  const base = createInitialBaseTenantSchema({
    tenantId: scope.tenantId,
    workspaceId: scope.workspaceId,
    now: stored?.adaptive?.createdAt ?? row?.created_at ?? timestamp,
  });
  if (!row || !stored) return base;
  const count = row.version - 1;
  const extensions = stored.adaptive?.extensions ?? {};
  return {
    ...base,
    schemaVersion: `1.0.${count}`,
    adaptationStage: stored.adaptive || count > 0 ? "adapted" : "base_v1",
    adaptationCount: count,
    entityTypes: stored.entityTypes,
    domains: stored.domains,
    capabilities: stored.capabilities,
    activeNamespaces: Object.keys(extensions).sort(),
    propagatedConnectors: [...new Set(Object.values(extensions).map(ext => ext.connector_source))].sort(),
    industryVertical: stored.adaptive?.industryVertical,
    extensions,
    updatedAt: row.created_at,
  };
}

/** Phase 2: persist only approved mapping metadata. Provider observations and
 * their history go through Pipeline/Spine, outside the schema version journal. */
export async function propagateAndPersistSchemaVersion(
  db: D1Database,
  input: SchemaScope & { propagation: DataPropagationInput },
  now: () => string = () => new Date().toISOString()
): Promise<ApplySchemaResult & { adaptiveState?: TenantAdaptiveSchemaState }> {
  const base = createBaseSpineProposal(input.tenantId);
  const timestamp = now();
  for (let attempt = 0; attempt < MAX_WRITE_ATTEMPTS; attempt++) {
    const current = await getCurrentRow(db, input.tenantId, input.workspaceId);
    const prior = restoreAdaptiveState(current, input, timestamp);
    let next: TenantAdaptiveSchemaState;
    try {
      next = propagateDataAndAdaptTenantSchema(prior, {
        ...input.propagation,
        // Legacy manually applied schemas may omit some Base V1 types/domains.
        entityTypes: [...base.entityTypes, ...(input.propagation.entityTypes ?? [])],
        domains: [...base.domains, ...(input.propagation.domains ?? [])],
        propagatedAt: input.propagation.propagatedAt ?? timestamp,
      });
    } catch (error) {
      if (error instanceof SchemaInvarianceViolationError) return invalid(error.message);
      throw error;
    }
    if (current && next === prior) {
      return { ok: true, idempotent: true, record: toRecord(current), adaptiveState: prior };
    }
    const { schema, validation } = validateProposedSchema(next);
    if (!schema) return { ok: false, validation };
    const adaptive: AdaptiveMetadata = {
      createdAt: next.createdAt,
      extensions: next.extensions,
      industryVertical: next.industryVertical,
    };
    if (new TextEncoder().encode(JSON.stringify(adaptive)).byteLength > MAX_ADAPTIVE_METADATA_BYTES) {
      return invalid("Adaptive mapping metadata exceeds the workspace budget");
    }
    if (!current) {
      await ensureInitialBaseSchemaVersion(db, input, () => timestamp);
      continue;
    }
    const stored = { ...schema, adaptive };
    const contentHash = await adaptiveContentHash(current, stored);
    const row = await insertNextVersion(db, input, current.version, stored, contentHash, timestamp);
    if (row) {
      return { ok: true, idempotent: false, record: toRecord(row), adaptiveState: restoreAdaptiveState(row, input, timestamp) };
    }
  }
  throw new Error("schema_version_concurrent_update");
}

/** Constant-time comparison for the Gateway → schema-ai internal token. */
export function internalTokenMatches(expected: string | undefined, provided: string | null): boolean {
  if (!expected || !provided) return false;
  const a = new TextEncoder().encode(expected);
  const b = new TextEncoder().encode(provided);
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
  return diff === 0;
}
