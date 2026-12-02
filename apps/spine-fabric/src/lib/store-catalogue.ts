/**
 * Spine Fabric Store — the store catalogue behind Fabric Home (UX Pilot PLT-SFS-001, "Spine Fabric Store —
 * Store Overview").
 *
 * The design's cards, panels and table are ported here as structure and vocabulary. Its counts, percentages and
 * statuses are sample data (`docs/design/master-design-freeze/README.md`), and no session is wired yet
 * (ADR-2026-12-02-02), so nothing here carries a number: every figure renders as unknown until the Gateway
 * answers for a signed-in organization.
 *
 * Backend names follow the physical storage authority (ADR-2026-09-15-01, §2 record-to-store map), not the
 * design's older sample labels: conversational memory is D1 (`conversational_memory`, `agent_memory`) and the
 * runtime cache is KV (ADR-2026-10-07-01, CacheStore). The design's CouchDB and Redis are retired products.
 */

import type { FabricModule } from "./modules";
import { FABRIC_MODULES } from "./modules";

/** Every store is unconnected until a verified session reads through the Gateway. */
export const STORE_STATUS_NOT_CONNECTED = "Not connected" as const;

export interface StorageModuleEntry {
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
  { name: "Structured data", backend: "Neon PostgreSQL · canonical", unit: "records · tables", moduleSlug: "entity-store" },
  { name: "JSONB documents", backend: "Neon PostgreSQL · JSONB", unit: "docs · collections", moduleSlug: "jsonb-store" },
  { name: "Canonical entities", backend: "Book of Records", unit: "entity types", moduleSlug: "book-of-records" },
  { name: "Relationships", backend: "Entity graph", unit: "relation types", moduleSlug: "relationship-store" },
  { name: "Adaptive schemas", backend: "Baseline → organization schema", unit: "proposals pending", moduleSlug: "adaptive-spine" },
  { name: "Published projections", backend: "Context Bundles", unit: "consumers", moduleSlug: "projection-store" },
  { name: "Object storage", backend: "Cloudflare R2 · via Gateway", unit: "of allocated quota", moduleSlug: "object-store" },
  { name: "Logical buckets", backend: "Org-scoped", unit: "classifications", moduleSlug: "object-store" },
  { name: "Files and media", backend: "Files, Documents & Media", unit: "objects · processing", moduleSlug: "files" },
  { name: "Vector indexes", backend: "Authorized vector storage", unit: "vectors", moduleSlug: "vector-store" },
  { name: "Memory stores", backend: "D1 · conversational", unit: "memory items", moduleSlug: "organization-memory" },
  { name: "Event storage", backend: "D1 · KV · R2", unit: "events · 90d retention", moduleSlug: "event-store" },
];

/** "12 modules · not connected" — the design's "12 modules · 1 unauthorized · 1 unsupported" is sample state. */
export function storageModuleSummary(): string {
  return `${STORAGE_MODULES.length} modules · not connected`;
}

export interface ConsumptionRow {
  label: string;
}

export const CONSUMPTION_ROWS: ConsumptionRow[] = [
  { label: "Structured + JSONB (Neon)" },
  { label: "Object storage (R2)" },
  { label: "Vector indexes" },
  { label: "Event storage" },
  { label: "Memory stores" },
];

export interface FreshnessRow {
  store: string;
  moduleSlug: FabricModule["slug"];
}

export const FRESHNESS_ROWS: FreshnessRow[] = [
  { store: "Book of Records", moduleSlug: "book-of-records" },
  { store: "Files & media", moduleSlug: "files" },
  { store: "Vector indexes", moduleSlug: "vector-store" },
  { store: "Memory stores", moduleSlug: "organization-memory" },
];

export const PROCESSING_TILES = ["Processing", "Queued", "Failed"] as const;

export const QUALITY_METRICS = ["Schema-valid", "Completeness", "Duplicates"] as const;

export interface ArchitectureRow {
  label: string;
  value: string;
}

/** The inspector's logical storage architecture, corrected to the physical storage authority's substrates. */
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
