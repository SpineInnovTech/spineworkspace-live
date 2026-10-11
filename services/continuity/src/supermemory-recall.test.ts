import { describe, expect, it, vi } from "vitest";

import {
  SUPERMEMORY_HISTORICAL_AUTHORITY,
  buildSupermemoryContainerTags,
  recallHistoricalContext,
  searchSupermemoryHistorical,
} from "./supermemory-recall";

describe("supermemory-recall", () => {
  it("buildSupermemoryContainerTags scopes tenant and user", () => {
    expect(buildSupermemoryContainerTags("iw_spine", "tenant-1", "user-42")).toEqual([
      "iw_spine",
      "tenant_tenant-1",
      "user_user-42",
    ]);
  });

  it("filters search results to historical_episodic authority", async () => {
    const fetchImpl = vi.fn(async () =>
      new Response(
        JSON.stringify({
          results: [
            {
              chunk: "Governed operational row",
              metadata: { authority: "governed_operational" },
            },
            {
              chunk: "Episodic handoff",
              similarity: 0.8,
              metadata: { authority: SUPERMEMORY_HISTORICAL_AUTHORITY },
            },
          ],
        }),
        { status: 200 }
      )
    );

    const result = await searchSupermemoryHistorical({
      resolveApiKey: () => "test-key",
      tenantId: "tenant-1",
      userId: "user-1",
      query: "renewal",
      fetchImpl,
    });

    expect(result.hits).toHaveLength(1);
    expect(result.hits[0]?.text).toBe("Episodic handoff");
  });

  it("recallHistoricalContext skips without API key", async () => {
    const result = await recallHistoricalContext({}, "tenant-1", "renewal");
    expect(result.skipped).toBe(true);
    expect(result.hits).toHaveLength(0);
  });
});
