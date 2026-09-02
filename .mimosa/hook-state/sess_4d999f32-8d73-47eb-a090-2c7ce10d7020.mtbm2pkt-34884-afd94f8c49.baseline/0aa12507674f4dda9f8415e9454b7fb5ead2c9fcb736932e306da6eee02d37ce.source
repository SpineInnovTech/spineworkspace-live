import { describe, expect, it } from "vitest";

import { spineEntitiesKey } from "./use-data";

/**
 * These assertions guard the SWR cache-isolation contract.
 *
 * Regression context: the Supabase → Gateway migration briefly shipped hooks
 * whose parameters never reached the request URL — `useCalendarEvents(date)`
 * computed a `dateKey` it never used, and `useDocuments(category)` built the
 * same URL on both branches of a ternary. Both silently collapsed distinct
 * queries onto one SWR cache entry, so callers got the wrong rows back.
 */
describe("spineEntitiesKey", () => {
  it("emits the entity type and limit", () => {
    expect(spineEntitiesKey({ type: "task", limit: 50 })).toBe(
      "/api/spine/entities?type=task&limit=50"
    );
  });

  it("omits filters that were not supplied", () => {
    const key = spineEntitiesKey({ type: "document", limit: 20 });
    expect(key).not.toContain("date=");
    expect(key).not.toContain("category=");
    expect(key).not.toContain("source=");
  });

  it("includes the date filter so distinct days do not share a cache entry", () => {
    const monday = spineEntitiesKey({ type: "event", limit: 50, date: "2026-08-10" });
    const tuesday = spineEntitiesKey({ type: "event", limit: 50, date: "2026-08-11" });

    expect(monday).toContain("date=2026-08-10");
    expect(tuesday).toContain("date=2026-08-11");
    expect(monday).not.toBe(tuesday);
  });

  it("distinguishes an undated event query from a dated one", () => {
    const undated = spineEntitiesKey({ type: "event", limit: 50 });
    const dated = spineEntitiesKey({ type: "event", limit: 50, date: "2026-08-11" });

    expect(undated).not.toBe(dated);
  });

  it("includes the category filter so distinct categories do not share a cache entry", () => {
    const contracts = spineEntitiesKey({ type: "document", limit: 50, category: "contracts" });
    const invoices = spineEntitiesKey({ type: "document", limit: 50, category: "invoices" });

    expect(contracts).toContain("category=contracts");
    expect(invoices).toContain("category=invoices");
    expect(contracts).not.toBe(invoices);
  });

  it("distinguishes an uncategorised document query from a categorised one", () => {
    const all = spineEntitiesKey({ type: "document", limit: 50 });
    const scoped = spineEntitiesKey({ type: "document", limit: 50, category: "contracts" });

    expect(all).not.toBe(scoped);
  });

  it("includes the source filter so distinct sources do not share a cache entry", () => {
    const slack = spineEntitiesKey({ type: "interaction", limit: 50, source: "slack" });
    const email = spineEntitiesKey({ type: "interaction", limit: 50, source: "email" });

    expect(slack).toContain("source=slack");
    expect(email).toContain("source=email");
    expect(slack).not.toBe(email);
  });

  it("keeps distinct limits on distinct cache entries", () => {
    expect(spineEntitiesKey({ type: "activity", limit: 10 })).not.toBe(
      spineEntitiesKey({ type: "activity", limit: 25 })
    );
  });

  it("url-encodes filter values", () => {
    expect(spineEntitiesKey({ type: "document", category: "legal & finance" })).toContain(
      "category=legal+%26+finance"
    );
  });

  it("is stable for identical inputs", () => {
    const args = { type: "event", limit: 50, date: "2026-08-11" } as const;
    expect(spineEntitiesKey(args)).toBe(spineEntitiesKey(args));
  });
});
