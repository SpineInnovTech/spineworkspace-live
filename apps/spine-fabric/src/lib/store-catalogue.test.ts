import { describe, expect, it } from "vitest";

import { FABRIC_MODULES } from "./modules";
import {
  CONSUMPTION_ROWS,
  FRESHNESS_ROWS,
  QUICK_LINK_SLUGS,
  STORE_ARCHITECTURE,
  STORAGE_MODULES,
  moduleBySlug,
  storageModuleSummary,
} from "./store-catalogue";

describe("Spine Fabric Store catalogue", () => {
  it("keeps the design's twelve storage modules, each owned by a real Spine Fabric module", () => {
    expect(STORAGE_MODULES).toHaveLength(12);
    expect(new Set(STORAGE_MODULES.map((store) => store.name)).size).toBe(12);
    expect(new Set(STORAGE_MODULES.map((store) => store.id)).size).toBe(12);
    for (const store of STORAGE_MODULES) {
      expect(moduleBySlug(store.moduleSlug).slug).toBe(store.moduleSlug);
      expect(FABRIC_MODULES.map((module) => module.slug)).toContain(store.moduleSlug);
    }
    for (const row of FRESHNESS_ROWS) expect(moduleBySlug(row.moduleSlug).name).toBeTruthy();
    for (const slug of QUICK_LINK_SLUGS) expect(moduleBySlug(slug).slug).toBe(slug);
  });

  it("names the substrates the physical storage authority places, not the design's retired CouchDB and Redis", () => {
    const backends = STORAGE_MODULES.map((store) => store.backend).join(" | ");
    expect(backends).not.toMatch(/couchdb|redis/i);
    expect(STORAGE_MODULES.find((store) => store.name === "Memory stores")?.backend).toBe("D1 · conversational");
    expect(STORAGE_MODULES.find((store) => store.name === "Event storage")?.backend).toBe("D1 · KV · R2");

    const architecture = Object.fromEntries(STORE_ARCHITECTURE.map((row) => [row.label, row.value]));
    expect(architecture["Conv. memory"]).toBe("D1");
    expect(architecture["Runtime cache"]).toBe("KV");
    expect(architecture["Canonical records"]).toBe("Neon PostgreSQL + JSONB");
    expect(JSON.stringify(STORE_ARCHITECTURE)).not.toMatch(/couchdb|redis/i);
  });

  it("reports the module count without inventing store state", () => {
    expect(storageModuleSummary(null)).toBe("12 modules · not connected");
    expect(storageModuleSummary(null)).not.toMatch(/healthy|unauthorized|unsupported|stale/i);
  });

  it("keeps the design's panel rows", () => {
    expect(CONSUMPTION_ROWS.map((row) => row.label)).toEqual([
      "Structured + JSONB (Neon)",
      "Object storage (R2)",
      "Vector indexes",
      "Event storage",
      "Memory stores",
    ]);
    expect(FRESHNESS_ROWS.map((row) => row.store)).toEqual(["Book of Records", "Files & media", "Vector indexes", "Memory stores"]);
  });
});
