/**
 * Schema AI Types
 *
 * Canonical types for the Schema AI service — the platform layer
 * between Discovery and Capability Registry.
 */

export interface Env {
  SCHEMA_CACHE: KVNamespace;
  SCHEMA_DB: D1Database;
  ENVIRONMENT: string;
}

export interface SchemaAIRequest {
  tenantId: string;
  connectorId: string;
  rawSchema: RawConnectorSchema;
  mode: "infer" | "register" | "drift-check";
}

export interface RawConnectorSchema {
  connectorId: string;
  schemaType: "openapi" | "graphql" | "json-schema" | "raw-objects" | "unknown";
  schema: unknown;
  sampleData?: unknown[];
}

export interface NormalizedSchemaResult {
  connectorId: string;
  tenantId: string;
  entityTypes: NormalizedEntityType[];
  capabilities: NormalizedCapability[];
  confidence: number;
}

export interface NormalizedEntityType {
  name: string;
  sourceName: string;
  category: "core" | "relationship" | "activity" | "metric" | "document";
  fields: NormalizedField[];
  primaryKey: string[];
  relationships: EntityRelationship[];
  confidence: number;
}

export interface NormalizedField {
  canonical: string;
  sources: string[];
  spineType: "text" | "integer" | "real" | "blob" | "timestamp" | "json";
  role: FieldRole;
  required: boolean;
  description?: string;
}

export type FieldRole =
  | "identity"
  | "score"
  | "status"
  | "category"
  | "monetary"
  | "temporal"
  | "recency"
  | "count"
  | "text"
  | "reference";

export interface NormalizedCapability {
  name: string;
  intent: "read" | "write" | "search" | "sync" | "analyze" | "compose";
  targetType: string;
  sourceOperations: string[];
  inputs: Record<string, string>;
  outputs: Record<string, string>;
  policy: CapabilityPolicy;
}

export interface CapabilityPolicy {
  requiresApproval: boolean;
  requiredRoles: string[];
  sensitivityLevel: "low" | "medium" | "high";
}

export interface EntityRelationship {
  targetEntity: string;
  type: "belongs_to" | "has_many" | "references" | "extends";
  foreignKey?: string;
}

export interface DriftReport {
  connectorId: string;
  detectedAt: string;
  addedFields: FieldDrift[];
  removedFields: FieldDrift[];
  modifiedFields: FieldDrift[];
  addedEntities: string[];
  removedEntities: string[];
}

export interface FieldDrift {
  entityType: string;
  fieldName: string;
  change: "added" | "removed" | "type-changed" | "role-changed";
  previous?: unknown;
  current?: unknown;
}

export interface SchemaSnapshot {
  connectorId: string;
  tenantId: string;
  entityTypes: NormalizedEntityType[];
  timestamp: string;
}
