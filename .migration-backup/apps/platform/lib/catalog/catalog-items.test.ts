import { describe, expect, it } from "vitest";
import { CURATED_CONNECTORS } from "@spineworkspace/connectors/curated-catalog";

import { appItems, type CanonicalConnector, type ComposioEntry } from "./catalog-items";

const connectors: CanonicalConnector[] = [
  { id: "hubspot", name: "HubSpot", category: "crm", plane: "managed", subjects: ["organization", "user"] },
  { id: "google-drive", name: "Google Drive", category: "productivity" },
  { id: "tally", name: "Tally", category: "accounting" },
];
const composio: ComposioEntry[] = [
  { slug: "hubspot", name: "HubSpot", tier: "managed", categories: ["crm"], tools: 200 } as ComposioEntry,
  { slug: "tally", name: "Tally", tier: "user-credential", categories: ["forms-&-surveys"], tools: 3 } as ComposioEntry,
  { slug: "zzz_unlisted", name: "Zzz Unlisted", tier: "user-credential", categories: ["other"], tools: 1 } as ComposioEntry,
  { slug: "zzz_basic", name: "Zzz Basic", tier: "user-credential", scheme: "BASIC", categories: ["other"], tools: 2 } as ComposioEntry,
];
const items = appItems(connectors, composio);
const byId = (id: string) => items.filter((item) => item.id === id);

describe("marketplace apps with the curated inventory (ADR-2026-11-25-02)", () => {
  it("lists every curated connector once, before anything outside the inventory", () => {
    for (const entry of CURATED_CONNECTORS) expect(byId(entry.id), entry.id).toHaveLength(1);
    const curatedIds = new Set(CURATED_CONNECTORS.map((entry) => entry.id));
    const firstOutside = items.findIndex((item) => !curatedIds.has(item.id));
    expect(firstOutside).toBe(CURATED_CONNECTORS.length);
    expect(items[0].facet).toBe("CRM");
  });

  it("does not list HubSpot twice when it is both a Spine connector and a Composio toolkit", () => {
    expect(byId("hubspot")).toHaveLength(1);
    expect(byId("hubspot")[0].facet).toBe("CRM");
  });

  it("keeps Tally accounting off Composio, and lists Composio's Tally Forms as a separate app", () => {
    const tally = items.filter((item) => item.title === "Tally");
    expect(tally.map((item) => item.id).sort()).toEqual(["composio-tally", "tally"]);
    const accounting = tally.find((item) => item.routes.some((route) => route.key === "spine"));
    expect(accounting?.routes.some((route) => route.key.startsWith("personal"))).toBe(false);
    expect(tally.some((item) => item.subtitle.startsWith("Forms"))).toBe(true);
  });

  it("gives a curated app its Composio route from the inventory, without waiting for the toolkit list", () => {
    const salesforce = byId("salesforce")[0];
    expect(salesforce.routes.some((route) => route.key === "personal-managed")).toBe(true);
    expect(salesforce.action).toEqual({ label: "Review personal setup", href: "/integrate?view=apps&app=salesforce" });
  });

  it("marks only Google Drive and Google Calendar as able to run a live read", () => {
    const live = items.filter((item) => item.badges.some((badge) => badge.label === "Live read available")).map((item) => item.id).sort();
    expect(live).toEqual(["google-calendar", "google-drive"]);
  });

  it("says an app with no connection route is not available yet, and offers no Connect button", () => {
    const leadsquared = byId("leadsquared")[0];
    expect(leadsquared.routes).toEqual([]);
    expect(leadsquared.badges.map((badge) => badge.label)).toContain("Not available yet");
    expect(leadsquared.action).toBeUndefined();
  });

  it("names the credential a toolkit actually asks for: BASIC is a login, not an API key", () => {
    const basic = byId("zzz_basic")[0];
    expect(basic.routes.find((route) => route.key === "personal-key")?.label).toBe("Personal · your login credentials");
    expect(basic.action?.label).toBe("Review username & password setup");
    const apiKey = byId("zzz_unlisted")[0];
    expect(apiKey.routes.find((route) => route.key === "personal-key")?.label).toBe("Personal · your API key");
    expect(apiKey.action?.label).toBe("Review API-key setup");
  });

  it("never presents a listing as a connection", () => {
    for (const item of items) {
      expect(item.badges.map((badge) => badge.label.toLowerCase())).not.toContain("connected");
    }
  });
});
