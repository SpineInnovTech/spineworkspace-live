import { createHash } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { filterMarketplace, loadPublicMarketplace, projectPublicMarketplace } from "./public-marketplace";

const publicEntry = { id: "crm", name: "Customer CRM", kind: "connector", category: "CRM", profiles: ["external"], published: true, domains: ["sales"], availability: "available", routes: ["managed"] };
const external = { shelves: [{ entries: [publicEntry, { ...publicEntry, id: "operator-only", profiles: ["development"] }] }] };
const internal = { packages: [{ ...publicEntry, id: "skill", name: "Pipeline review", kind: "skill", category: "Skills", domains: [], permissions: ["records.read"] }] };
const packs = { packs: [{ id: "sales", name: "Sales & Pipeline", skillIds: ["skill"] }] };
const profile = { profile: "external", published: true, packages: ["crm", "skill"] };
afterEach(() => vi.unstubAllGlobals());

describe("public Marketplace projection", () => {
  it("filters by category and domain without inferring installability", () => {
    const view = projectPublicMarketplace(external, internal, packs, profile);
    expect(view.sourceTotal).toBe(3);
    expect(view.listings.map(item => item.id)).toEqual(["crm", "skill"]);
    expect(view.listings[0].availability).toMatch(/not verified/);
    expect(filterMarketplace(view.listings, "pipeline review", "Skills", "Sales & Pipeline").map(item => item.id)).toEqual(["skill"]);
    expect(filterMarketplace(view.listings, "empty query", "", "")).toEqual([]);
    expect(view.listings[1].details).toContainEqual(["Permissions", "records.read"]);
  });

  it("fails closed when a profile includes a development-only listing", () => {
    expect(() => projectPublicMarketplace(external, internal, packs, { ...profile, packages: ["operator-only"] })).toThrow(/incomplete/);
    expect(() => projectPublicMarketplace(external, internal, packs, { ...profile, profile: "development" })).toThrow(/incomplete/);
  });

  it("validates pinned artifact digests before exposing listings", async () => {
    const documents = {
      external: ["external/marketplace.json", external],
      internal: ["internal/marketplace.json", internal],
      domainPacks: ["internal/domain-packs.json", packs],
      profilesExternal: ["profiles/external.json", profile],
    } as const;
    const files = new Map<string, string>();
    const digests = Object.fromEntries(Object.entries(documents).map(([key, [path, data]]) => {
      const bytes = JSON.stringify(data);
      files.set(path, bytes);
      return [key, `sha256:${createHash("sha256").update(bytes).digest("hex")}`];
    }));
    files.set("catalog.json", JSON.stringify({ provenance: { artifacts: digests } }));
    vi.stubGlobal("fetch", async (url: string) => {
      const body = files.get(url.split("/marketplace/")[1]);
      return new Response(body, { status: body ? 200 : 404 });
    });
    await expect(loadPublicMarketplace()).resolves.toMatchObject({ sourceTotal: 3 });
    files.set("profiles/external.json", "{}");
    await expect(loadPublicMarketplace()).rejects.toThrow(/checksum/);
  });
});
