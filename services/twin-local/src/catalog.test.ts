import { describe, expect, it, vi } from "vitest";

import { DynamicCatalog } from "./catalog.js";

describe("DynamicCatalog", () => {
  it("parses the models.dev response shape keyed by provider", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        openrouter: {
          models: [
            {
              id: "openrouter/openai/gpt-4o-mini",
              provider: "openrouter",
              capabilities: { tool_calling: true, structured_output: true, reasoning: true },
              limit: { context: 128000 },
              modalities: { input: ["text", "image"], output: ["text"] },
            },
          ],
        },
      }),
    });

    // @ts-expect-error inject fetch for the test runtime
    global.fetch = fetchMock;

    const catalog = new DynamicCatalog({ cacheTTL: 0, cachePath: "/tmp/integratewise-twin-catalog-test.json" });
    const snapshot = await catalog.getCatalog();

    expect(snapshot.modelCount).toBe(1);
    const model = snapshot.models.get("openrouter/openai/gpt-4o-mini");
    expect(model).toBeDefined();
    expect(model?.capabilities.has("tool_calling")).toBe(true);
    expect(model?.capabilities.has("structured_output")).toBe(true);
    expect(model?.capabilities.has("long_context")).toBe(true);
    expect(model?.provider).toBe("openrouter");
  });

  it("prefers declared capability metadata over name-based inference", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        openai: [{
          id: "gpt-4o-mini",
          provider: "openai",
          capabilities: { tool_calling: true, structured_output: true },
          limit: { context: 128000 },
          modalities: { input: ["text"], output: ["text"] },
        }],
      }),
    });

    // @ts-expect-error inject fetch for the test runtime
    global.fetch = fetchMock;

    const catalog = new DynamicCatalog({ cacheTTL: 0, cachePath: "/tmp/integratewise-twin-catalog-test-2.json" });
    const model = (await catalog.getCatalog()).models.get("gpt-4o-mini");

    expect(model?.capabilities.has("tool_calling")).toBe(true);
    expect(model?.capabilities.has("structured_output")).toBe(true);
    expect(model?.contextWindow).toBe(128000);
  });
});
