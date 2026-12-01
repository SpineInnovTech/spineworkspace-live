import { describe, expect, it } from "vitest";
import { Pool } from "./pool";
import { registerPreWired } from "./registrations";

function mockFetcher(): Fetcher {
  return {
    fetch: async () => Response.json({ ok: true }),
  } as unknown as Fetcher;
}

describe("MCP Pool startup registrations contract", () => {
  it("registers Provider Management with plural providers.list and providers.health", () => {
    const pool = new Pool();
    registerPreWired(pool, {
      PROVIDER_MANAGEMENT: mockFetcher(),
    });

    const entry = pool.registry.get("provider-management");
    expect(entry).toBeDefined();
    const names = entry?.manifest.capabilities.map((c) => c.name) ?? [];
    expect(names).toContain("providers.list");
    expect(names).toContain("providers.health");
    expect(names).not.toContain("provider.list");
    expect(names).not.toContain("provider.health");
    expect(names).toContain("connections.invoke");
    expect(names).toContain("connections.health");
  });

  it("maintains unique capability names within every pre-wired service manifest", () => {
    const pool = new Pool();
    registerPreWired(pool, {
      PROVIDER_MANAGEMENT: mockFetcher(),
      INTEGRATION_MANAGEMENT: mockFetcher(),
      TASK_MANAGEMENT: mockFetcher(),
      DEPLOYMENT: mockFetcher(),
      DEV_MCP: mockFetcher(),
    });

    for (const entry of pool.registry.list()) {
      const capNames = entry.manifest.capabilities.map((c) => c.name);
      expect(new Set(capNames).size).toBe(capNames.length);
    }
  });
});
