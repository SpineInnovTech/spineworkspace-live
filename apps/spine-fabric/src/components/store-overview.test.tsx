import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { StoreOverview } from "./store-overview";
import { STORAGE_MODULES } from "@/lib/store-catalogue";
import type { FabricOverviewResult, FabricStoreOverview } from "@/lib/fabric-overview";
import { FABRIC_MODULES, moduleHref } from "@/lib/modules";

const OBSERVED = "2026-12-02T10:15:00.000Z";

const overview: FabricStoreOverview = {
  observedAt: OBSERVED,
  scope: { tenantId: "tenant-a", workspaceId: "workspace-a" },
  stores: {
    "canonical-entities": { value: "42", caption: "31 entity types", observedAt: OBSERVED, partial: false },
    relationships: { value: "118", caption: "27 relation types", observedAt: OBSERVED, partial: false },
  },
  consumption: {},
  processing: {},
  quality: { metrics: {} },
};

const signedOut: FabricOverviewResult = { status: "signed_out" };
const ready: FabricOverviewResult = { status: "ready", overview };

const html = (result: FabricOverviewResult) => renderToStaticMarkup(<StoreOverview result={result} />);

/** The design's sample figures, none of which may reach a signed-out page. */
const SAMPLE_VALUES = ["42.1k", "186k", "2.1M", "1.2M", "1.84 TB", "312 GB", "41 GB", "88 GB", "27 GB", "48.2k", "9.4M", "94", "98.7", "93.1", "0.4%", "1.8 s", "97%", "91%", "62%", "68%", "37%", "34%"];

describe("Spine Fabric Store overview (PLT-SFS-001)", () => {
  it("ports the design's headings and panels", () => {
    const markup = html(signedOut);
    expect(markup).toContain("Spine Fabric Store / Store Overview");
    expect(markup).toContain("Spine Fabric Store Overview");
    expect(markup).toContain("Storage modules");
    expect(markup).toContain("Storage consumption");
    expect(markup).toContain("Data freshness");
    expect(markup).toContain("Processing health");
    expect(markup).toContain("Data quality");
    expect(markup).toContain("Tenant quota");
    expect(markup).toContain("Open Usage &amp; Health");
    expect(markup).not.toContain("CouchDB");
    expect(markup).not.toContain("Redis");
  });

  it("gives every storage module its card and its route", () => {
    const markup = html(signedOut);
    const escaped = (text: string) => text.replace(/&/g, "&amp;");
    expect(markup).toContain("12 modules · not connected");
    for (const store of STORAGE_MODULES) {
      expect(markup).toContain(store.name);
      expect(markup).toContain(escaped(store.backend));
      expect(markup).toContain(escaped(store.unit));
    }
    for (const slug of ["event-store", "jsonb-store", "book-of-records", "vector-store", "relationship-store"]) {
      const module = FABRIC_MODULES.find((entry) => entry.slug === slug)!;
      expect(markup).toContain(`href="${moduleHref(module)}"`);
    }
    expect(markup).toContain('href="/storage"');
  });

  it("shows no figure, share or health status without a verified session", () => {
    const markup = html(signedOut);
    for (const value of SAMPLE_VALUES) expect(markup).not.toContain(value);
    for (const status of ["Healthy", "Unauthorized", "Unsupported backend", "Stale"]) expect(markup).not.toContain(status);
    expect(markup).not.toContain("%");
    expect(markup.match(/Not connected/g)?.length ?? 0).toBeGreaterThanOrEqual(STORAGE_MODULES.length + 4);
    expect(markup).toContain("Quality score not connected");
    expect(markup).toContain("A live refresh arrives with the session wiring");
  });

  it("renders measured figures, and only those, when the loader returns an overview", () => {
    const markup = html(ready);
    expect(markup).toContain("Observed from the Gateway at");
    expect(markup).toContain("2026-12-02 10:15 UTC");
    expect(markup).toContain("12 modules · 2 measured");
    expect(markup).toContain(">42<");
    expect(markup).toContain("31 entity types");
    expect(markup).toContain(">118<");
    expect(markup).toContain("27 relation types");
    expect(markup.match(/Measured/g)?.length ?? 0).toBeGreaterThanOrEqual(4);

    // The ten stores the Gateway does not report stay unknown: no figure is borrowed from the design.
    expect(markup).toContain("Structured data total not connected");
    expect(markup.match(/Not connected/g)?.length ?? 0).toBeGreaterThanOrEqual(STORAGE_MODULES.length - 2);
  });

  it("states a refusal or a Gateway failure instead of showing nothing", () => {
    expect(html({ status: "denied" })).toContain("One Access does not grant this account the Fabric read");
    const failed = html({ status: "unavailable", endpoint: "/api/v1/context-graph", detail: "gateway_503" });
    expect(failed).toContain("/api/v1/context-graph");
    expect(failed).toContain("gateway_503");
    expect(failed).toContain("Nothing is estimated in its place.");
  });

  it("states the storage architecture the ADR places, with quick links to the owning modules", () => {
    const markup = html(signedOut);
    expect(markup).toContain("Logical storage architecture");
    expect(markup).toContain("Neon PostgreSQL + JSONB");
    expect(markup).toContain("Cloudflare R2");
    expect(markup).toContain("D1 · KV · R2");
    expect(markup).toMatch(/Conv\. memory<\/dt>\s*<dd[^>]*>D1<\/dd>/);
    expect(markup).toMatch(/Runtime cache<\/dt>\s*<dd[^>]*>KV<\/dd>/);
    expect(markup).toContain("Living Knowledge Base");
    expect(markup).toContain("Continuity");
  });
});
