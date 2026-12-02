import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { StoreOverview } from "./store-overview";
import { STORAGE_MODULES } from "@/lib/store-catalogue";
import { FABRIC_MODULES, moduleHref } from "@/lib/modules";

const html = () => renderToStaticMarkup(<StoreOverview />);

/** The design's sample figures, none of which may reach a signed-out page. */
const SAMPLE_VALUES = ["42.1k", "186k", "118k", "2.1M", "1.2M", "1.84 TB", "312 GB", "41 GB", "88 GB", "27 GB", "48.2k", "9.4M", "94", "98.7", "93.1", "0.4%", "1.8 s", "97%", "91%", "88%", "62%", "68%", "37%", "34%"];

describe("Spine Fabric Store overview (PLT-SFS-001)", () => {
  it("ports the design's headings and panels", () => {
    const markup = html();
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
    const markup = html();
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
    const markup = html();
    for (const value of SAMPLE_VALUES) expect(markup).not.toContain(value);
    for (const status of ["Healthy", "Unauthorized", "Unsupported backend", "Stale"]) expect(markup).not.toContain(status);
    expect(markup).not.toContain("%");
    expect(markup.match(/Not connected/g)?.length ?? 0).toBeGreaterThanOrEqual(STORAGE_MODULES.length + 4);
    expect(markup).toContain("Quality score not connected");
    expect(markup).toContain("Refresh needs a signed-in session");
  });

  it("states the storage architecture the ADR places, with quick links to the owning modules", () => {
    const markup = html();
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
