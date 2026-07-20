/**
 * Schema AI Normalizer
 *
 * Transforms raw connector schemas into canonical entity types.
 * Handles OpenAPI, JSON Schema, raw objects, and GraphQL SDL.
 */

import type {
  RawConnectorSchema,
  NormalizedEntityType,
  NormalizedField,
  NormalizedCapability,
  FieldRole,
  CapabilityPolicy,
  EntityRelationship,
} from "./types.js";

const CANONICAL_ENTITY_TYPES = new Set([
  "account",
  "contact",
  "lead",
  "opportunity",
  "task",
  "document",
  "invoice",
  "payment",
  "subscription",
  "case",
  "ticket",
  "event",
  "workflow",
  "approval",
  "memory_item",
  "entity_relationship",
  "generated_insight",
  "lineage",
]);

const FIELD_ROLE_PATTERNS: Array<[FieldRole, RegExp]> = [
  ["identity", /^(id|_id|uuid|key|email|name|title|url|slug|code)$/i],
  ["score", /(score|rating|rank|priority|confidence|health|risk)/i],
  ["status", /(status|state|phase|stage|lifecycle|active|enabled|archived)/i],
  ["category", /(type|category|kind|segment|tier|level|department|role)/i],
  ["monetary", /(amount|price|cost|revenue|mrr|arr|value|balance|fee)/i],
  ["temporal", /(date|time|timestamp|created|updated|modified|due|expires|renewal|close)/i],
  ["recency", /(last_|ago|duration|days|hours|minutes|since|elapsed)/i],
  ["count", /(count|total|sum|quantity|num_|number|size|length)/i],
];

function inferSpineType(rawType: unknown): NormalizedField["spineType"] {
  if (!rawType || typeof rawType !== "string") return "text";
  const lower = rawType.toLowerCase();
  if (lower === "integer" || lower === "number") return "integer";
  if (lower === "boolean") return "text";
  if (lower === "array" || lower === "object") return "json";
  if (lower.includes("date") || lower.includes("time") || lower.includes("timestamp"))
    return "timestamp";
  return "text";
}

function inferFieldRole(fieldName: string): FieldRole {
  for (const [role, pattern] of FIELD_ROLE_PATTERNS) {
    if (pattern.test(fieldName)) return role;
  }
  return "text";
}

function canonicalFieldName(rawName: string): string {
  return rawName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
}

function canonicalEntityName(rawName: string): string {
  return rawName
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join("");
}

function inferEntityCategory(
  name: string,
  fields: NormalizedField[]
): NormalizedEntityType["category"] {
  const lower = name.toLowerCase();
  if (CANONICAL_ENTITY_TYPES.has(lower)) return "core";
  if (
    fields.length <= 4 &&
    fields.every((f) => f.role === "identity" || f.canonical.includes("_id"))
  )
    return "relationship";
  if (fields.every((f) => f.role === "score" || f.role === "count" || f.role === "monetary"))
    return "metric";
  if (fields.some((f) => f.canonical.includes("content") || f.canonical.includes("body")))
    return "document";
  return "core";
}

function normalizeProperties(properties: Record<string, unknown>): NormalizedField[] {
  return Object.entries(properties).map(([name, prop]) => {
    const p = prop as Record<string, unknown>;
    return {
      canonical: canonicalFieldName(name),
      sources: [name],
      spineType: inferSpineType(p?.type || p?.spineType || "string"),
      role: inferFieldRole(name),
      required: Boolean(p?.required),
      description: typeof p?.description === "string" ? p.description : undefined,
    };
  });
}

function inferRelationships(_entityName: string, fields: NormalizedField[]): EntityRelationship[] {
  return fields
    .filter((f) => f.canonical.endsWith("_id") && f.canonical !== "id")
    .map((f) => ({
      targetEntity: canonicalEntityName(f.canonical.replace(/_id$/, "")),
      type: "references" as const,
      foreignKey: f.canonical,
    }));
}

function defaultPolicy(sensitivity: "low" | "medium" | "high"): CapabilityPolicy {
  return {
    requiresApproval: sensitivity === "high",
    requiredRoles: [],
    sensitivityLevel: sensitivity,
  };
}

function inferCapabilities(
  connectorId: string,
  entities: NormalizedEntityType[]
): NormalizedCapability[] {
  const caps: NormalizedCapability[] = [];
  for (const e of entities) {
    caps.push(
      {
        name: `get-${e.name}`,
        intent: "read",
        targetType: e.name,
        sourceOperations: [`get${e.sourceName}`],
        inputs: { id: "string" },
        outputs: { result: e.name },
        policy: defaultPolicy("low"),
      },
      {
        name: `list-${e.name}`,
        intent: "read",
        targetType: e.name,
        sourceOperations: [`list${e.sourceName}`],
        inputs: { filter: "object?", limit: "number?" },
        outputs: { results: `${e.name}[]` },
        policy: defaultPolicy("low"),
      },
      {
        name: `search-${e.name}`,
        intent: "search",
        targetType: e.name,
        sourceOperations: [`search${e.sourceName}`],
        inputs: { query: "string" },
        outputs: { results: `${e.name}[]` },
        policy: defaultPolicy("low"),
      }
    );
    if (e.category === "core" || e.category === "document") {
      caps.push(
        {
          name: `create-${e.name}`,
          intent: "write",
          targetType: e.name,
          sourceOperations: [`create${e.sourceName}`],
          inputs: { data: e.name },
          outputs: { result: e.name, id: "string" },
          policy: defaultPolicy("medium"),
        },
        {
          name: `update-${e.name}`,
          intent: "write",
          targetType: e.name,
          sourceOperations: [`update${e.sourceName}`],
          inputs: { id: "string", data: e.name },
          outputs: { result: e.name },
          policy: defaultPolicy("medium"),
        }
      );
    }
  }
  caps.push({
    name: `sync-${connectorId}`,
    intent: "sync",
    targetType: "account",
    sourceOperations: [`sync${connectorId}`],
    inputs: { lastSync: "timestamp?" },
    outputs: { synced: "number" },
    policy: defaultPolicy("high"),
  });
  return caps;
}

function normalizeOpenAPI(schema: any): NormalizedEntityType[] {
  const defs = schema.definitions || schema.components?.schemas || {};
  return Object.entries(defs)
    .filter(([, def]: [string, any]) => def?.type === "object" || def?.properties)
    .map(([name, def]: [string, any]) => {
      const fields = normalizeProperties(def.properties || {});
      return {
        name: canonicalEntityName(name),
        sourceName: name,
        category: inferEntityCategory(name, fields),
        fields,
        primaryKey: ["id"],
        relationships: inferRelationships(name, fields),
        confidence: 0.85,
      };
    });
}

function normalizeJSONSchema(schema: any): NormalizedEntityType[] {
  const entities: NormalizedEntityType[] = [];
  if (schema.type === "object" || schema.properties) {
    const name = schema.title || schema.$id || "Unknown";
    const fields = normalizeProperties(schema.properties || {});
    entities.push({
      name: canonicalEntityName(name),
      sourceName: name,
      category: inferEntityCategory(name, fields),
      fields,
      primaryKey: ["id"],
      relationships: inferRelationships(name, fields),
      confidence: 0.8,
    });
  }
  if (schema.definitions) {
    for (const [name, def] of Object.entries(schema.definitions) as [string, any][]) {
      if (def?.type === "object" || def?.properties) {
        const fields = normalizeProperties(def.properties || {});
        entities.push({
          name: canonicalEntityName(name),
          sourceName: name,
          category: inferEntityCategory(name, fields),
          fields,
          primaryKey: ["id"],
          relationships: inferRelationships(name, fields),
          confidence: 0.75,
        });
      }
    }
  }
  return entities;
}

function normalizeRawObjects(schema: any): NormalizedEntityType[] {
  const entities: NormalizedEntityType[] = [];
  if (Array.isArray(schema)) {
    for (const obj of schema) {
      if (obj && typeof obj === "object" && (obj.name || obj.entityType || obj.type)) {
        const name = obj.name || obj.entityType || obj.type;
        const props = obj.properties || obj.fields || obj.schema || obj;
        const fields = normalizeProperties(typeof props === "object" ? props : {});
        entities.push({
          name: canonicalEntityName(name),
          sourceName: name,
          category: inferEntityCategory(name, fields),
          fields,
          primaryKey: ["id"],
          relationships: inferRelationships(name, fields),
          confidence: 0.7,
        });
      }
    }
  } else if (schema && typeof schema === "object") {
    for (const [key, value] of Object.entries(schema)) {
      if (typeof value === "object" && value !== null) {
        const fields = normalizeProperties(value as Record<string, unknown>);
        if (fields.length > 0) {
          entities.push({
            name: canonicalEntityName(key),
            sourceName: key,
            category: inferEntityCategory(key, fields),
            fields,
            primaryKey: ["id"],
            relationships: inferRelationships(key, fields),
            confidence: 0.7,
          });
        }
      }
    }
  }
  return entities;
}

/**
 * Main normalization entry point.
 */
export function normalizeSchema(
  connectorId: string,
  rawSchema: RawConnectorSchema
): { entities: NormalizedEntityType[]; capabilities: NormalizedCapability[] } {
  let entities: NormalizedEntityType[] = [];
  switch (rawSchema.schemaType) {
    case "openapi":
      entities = normalizeOpenAPI(rawSchema.schema);
      break;
    case "json-schema":
      entities = normalizeJSONSchema(rawSchema.schema);
      break;
    default:
      entities = normalizeRawObjects(rawSchema.schema);
      break;
  }
  return { entities, capabilities: inferCapabilities(connectorId, entities) };
}
