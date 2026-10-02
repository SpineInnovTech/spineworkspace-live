import { describe, expect, it } from "vitest";

import type { MemoryScopes } from "@spineworkspace/context-contracts";

import {
  alignmentToCurrentContext,
  parseGroundingFromContent,
  reassessMemoryGrounding,
  type MemoryGroundingSource,
} from "./memory-grounding.js";

const FORMED_REF = {
  objectiveId: "obj-a",
  goalId: "goal-a",
  kpiRefs: ["health_score"],
  contextSnapshotId: "snap-1",
  contextVersion: 1,
  formedAgainstAt: "2026-08-01T00:00:00.000Z",
};

function memoryScopes(items: Array<{ id: string; summary: string }>): MemoryScopes {
  return {
    session: [],
    user: items.map((item) => ({
      memoryId: item.id,
      summary: item.summary,
      sourceRefs: [],
      observedAt: "2026-08-09T00:00:00.000Z",
    })),
    work: [],
    entity: [],
    organization: [],
  };
}

describe("memory-grounding (G50)", () => {
  it("parseGroundingFromContent extracts businessContextRef from content_json", () => {
    const parsed = parseGroundingFromContent({
      businessContextRef: FORMED_REF,
      groundingState: { freshness: "live", chainComplete: true, stale: false },
    });
    expect(parsed.businessContextRef?.goalId).toBe("goal-a");
    expect(parsed.groundingState?.stale).toBe(false);
  });

  it("withholds stale memory and queues groundingState persistence", () => {
    const memory = memoryScopes([{ id: "mem-1", summary: "Prior goal assumption" }]);
    const sources = new Map<string, MemoryGroundingSource>([
      [
        "mem-1",
        {
          memoryId: "mem-1",
          businessContextRef: FORMED_REF,
          contentRecord: { businessContextRef: FORMED_REF },
        },
      ],
    ]);
    const current = alignmentToCurrentContext(
      {
        objectiveId: "obj-b",
        goalId: "goal-b",
        kpis: [{ dimension: "health_score", label: "Health", currentValue: 70 }],
        chainComplete: true,
        source: "projection_engine",
      },
      "snap-2"
    );

    const result = reassessMemoryGrounding(memory, sources, current, "2026-10-02T00:00:00.000Z");

    expect(result.memory.user).toHaveLength(0);
    expect(result.staleMemoryIds).toEqual(["mem-1"]);
    expect(result.persistUpdates).toHaveLength(1);
    expect(result.persistUpdates[0]?.memoryId).toBe("mem-1");
    const persisted = JSON.parse(result.persistUpdates[0]!.contentJson);
    expect(persisted.groundingState.stale).toBe(true);
    expect(result.uncertainties[0]?.code).toBe("memory_grounding_stale");
  });

  it("keeps memory when business context identity is unchanged", () => {
    const memory = memoryScopes([{ id: "mem-2", summary: "Still valid" }]);
    const sources = new Map<string, MemoryGroundingSource>([
      [
        "mem-2",
        {
          memoryId: "mem-2",
          businessContextRef: FORMED_REF,
          contentRecord: { businessContextRef: FORMED_REF },
        },
      ],
    ]);
    const current = alignmentToCurrentContext(
      {
        objectiveId: "obj-a",
        goalId: "goal-a",
        kpis: [{ dimension: "health_score", label: "Health", currentValue: 78 }],
        chainComplete: true,
        source: "projection_engine",
      },
      "snap-1"
    );

    const result = reassessMemoryGrounding(memory, sources, current, "2026-10-02T00:00:00.000Z");

    expect(result.memory.user).toHaveLength(1);
    expect(result.staleMemoryIds).toHaveLength(0);
    expect(result.persistUpdates).toHaveLength(0);
  });
});
