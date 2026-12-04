/**
 * Spine Fabric Store — the catalogue behind Fabric Home (UX Pilot PLT-SFS-001, "Spine Fabric Store —
 * Store Overview").
 *
 * This file is the *definition* of the store estate: which stores exist, where they physically live
 * (ADR-2026-09-15-01 §2) and which Spine Fabric module owns each. It carries no measured value. Figures
 * come from `fabric-overview.ts`, which reads them from the Gateway for a verified session; the overview
 * component keys into these ids.
 *
 * The design's CouchDB and Redis labels are retired products: conversational memory is D1 and the runtime
 * cache is KV (ADR-2026-10-07-01, CacheStore).
 */

import type { FabricModule } from "./modules";
import { FABRIC_MODULES } from "./modules";
import type { FabricStoreOverview } from "./fabric-overview";

/** A store is unmeasured until a verified session reads it through the Gateway. */
export const STORE_STATUS_MEASURED = "Measured" as const;
export const STORE_STATUS_NOT_CONNECTED = "Not connected" as const;

export type StoreId =
  | "structured-data"
  | "jsonb-documents"
  | "canonical-entities"
  | "relationships"
  | "adaptive-schemas"
  | "published-projections"
  | "object-storage"
  | "logical-buckets"
  | "files-and-media"
  | "vector-indexes"
  | "memory-stores"
  | "event-storage";

export type ConsumptionId = "structured-jsonb" | "object-storage" | "vector-indexes" | "event-storage" | "memory-stores";

export type ProcessingId = "processing" | "queued" | "failed";

export type QualityId = "schema-valid" | "completeness" | "duplicates";

export interface StorageModuleEntry {
  id: StoreId;
  /** Card title as the design names it. */
  name: string;
  /** Where the store physically lives, per ADR-2026-09-15-01 §2. */
  backend: string;
  /** What the card counts, in the design's words but without its sample numbers. */
  unit: string;
  /** The Spine Fabric module that owns this store. */
  moduleSlug: FabricModule["slug"];
}

export const STORAGE_MODULES: StorageModuleEntry[] = [
  { id: "structured-data", name: "Structured data", backend: "Neon PostgreSQL · canonical", unit: "records · tables", moduleSlug: "entity-store" },
  { id: "jsonb-documents", name: "JSONB documents", backend: "Neon PostgreSQL · JSONB", unit: "docs · collections", moduleSlug: "jsonb-store" },
  { id: "canonical-entities", name: "Canonical entities", backend: "Book of Records", unit: "entity types", moduleSlug: "book-of-records" },
  { id: "relationships", name: "Relationships", backend: "Entity graph", unit: "relation types", moduleSlug: "relationship-store" },
  { id: "adaptive-schemas", name: "Adaptive schemas", backend: "Baseline → organization schema", unit: "proposals pending", moduleSlug: "adaptive-spine" },
  { id: "published-projections", name: "Published projections", backend: "Context Bundles", unit: "consumers", moduleSlug: "projection-store" },
  { id: "object-storage", name: "Object storage", backend: "Cloudflare R2 · via Gateway", unit: "of allocated quota", moduleSlug: "object-store" },
  { id: "logical-buckets", name: "Logical buckets", backend: "Org-scoped", unit: "classifications", moduleSlug: "object-store" },
  { id: "files-and-media", name: "Files and media", backend: "Files, Documents & Media", unit: "objects · processing", moduleSlug: "files" },
  { id: "vector-indexes", name: "Vector indexes", backend: "Authorized vector storage", unit: "vectors", moduleSlug: "vector-store" },
  { id: "memory-stores", name: "Memory stores", backend: "D1 · conversational", unit: "memory items", moduleSlug: "organization-memory" },
  { id: "event-storage", name: "Event storage", backend: "D1 · KV · R2", unit: "events · 90d retention", moduleSlug: "event-store" },
];

/** "12 modules · 3 measured" once the Gateway answers; "12 modules · not connected" before that. */
export function storageModuleSummary(overview: FabricStoreOverview | null): string {
  const measured = overview ? Object.values(overview.stores).filter(Boolean).length : 0;
  return measured ? `${STORAGE_MODULES.length} modules · ${measured} measured` : `${STORAGE_MODULES.length} modules · not connected`;
}

export interface ConsumptionRow {
  id: ConsumptionId;
  label: string;
}

export const CONSUMPTION_ROWS: ConsumptionRow[] = [
  { id: "structured-jsonb", label: "Structured + JSONB (Neon)" },
  { id: "object-storage", label: "Object storage (R2)" },
  { id: "vector-indexes", label: "Vector indexes" },
  { id: "event-storage", label: "Event storage" },
  { id: "memory-stores", label: "Memory stores" },
];

export interface FreshnessRow {
  id: StoreId;
  store: string;
  moduleSlug: FabricModule["slug"];
}

export const FRESHNESS_ROWS: FreshnessRow[] = [
  { id: "canonical-entities", store: "Book of Records", moduleSlug: "book-of-records" },
  { id: "files-and-media", store: "Files & media", moduleSlug: "files" },
  { id: "vector-indexes", store: "Vector indexes", moduleSlug: "vector-store" },
  { id: "memory-stores", store: "Memory stores", moduleSlug: "organization-memory" },
];

export interface ProcessingTile {
  id: ProcessingId;
  label: string;
}

export const PROCESSING_TILES: ProcessingTile[] = [
  { id: "processing", label: "Processing" },
  { id: "queued", label: "Queued" },
  { id: "failed", label: "Failed" },
];

export interface QualityMetric {
  id: QualityId;
  label: string;
}

export const QUALITY_METRICS: QualityMetric[] = [
  { id: "schema-valid", label: "Schema-valid" },
  { id: "completeness", label: "Completeness" },
  { id: "duplicates", label: "Duplicates" },
];

export interface ArchitectureRow {
  label: string;
  value: string;
}

/** The inspector's logical storage architecture, per the physical storage authority. */
export const STORE_ARCHITECTURE: ArchitectureRow[] = [
  { label: "Canonical records", value: "Neon PostgreSQL + JSONB" },
  { label: "Objects & media", value: "Cloudflare R2" },
  { label: "Continuity", value: "D1 · KV · R2" },
  { label: "Conv. memory", value: "D1" },
  { label: "Runtime cache", value: "KV" },
  { label: "Semantic", value: "Authorized vector storage" },
];

/** The design's inspector quick links, as module routes. */
export const QUICK_LINK_SLUGS: FabricModule["slug"][] = [
  "book-of-records",
  "knowledge",
  "continuity",
  "storage",
  "vector-store",
];

export function moduleBySlug(slug: FabricModule["slug"]): FabricModule {
  const found = FABRIC_MODULES.find((module) => module.slug === slug);
  if (!found) throw new Error(`Spine Fabric has no module "${slug}"`);
  return found;
}
