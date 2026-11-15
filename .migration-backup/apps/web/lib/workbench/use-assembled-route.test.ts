import { describe, expect, it } from "vitest";

import { normalizeSpineWorkRow, readAssembledRows } from "./use-assembled-route";

describe("readAssembledRows", () => {
  it("reads a v1 work slice and normalizes AssembledOpenWork into a Spine row", () => {
    const read = readAssembledRows(
      {
        contractVersion: "workbench-route.v1",
        authorization: "ok",
        degraded: false,
        work: {
          status: "ready",
          data: [
            {
              workId: "work-1",
              workType: "task",
              title: "Confirm renewal owner",
              objective: "Name the owner",
              status: "in_progress",
              priority: "high",
              dueAt: "2026-10-04T00:00:00.000Z",
              relatedEntityIds: ["acct-1"],
            },
          ],
        },
        signals: { status: "skipped", data: [] },
      },
      "work"
    );
    expect(read.present).toBe(true);
    expect(read.rows[0]).toMatchObject({
      id: "work-1",
      name: "Confirm renewal owner",
      status: "in_progress",
      data: { work_type: "task", priority: "high", objective: "Name the owner" },
    });
    expect(readAssembledRows({ signals: { status: "skipped", data: [] } }, "signals").present).toBe(false);
  });

  it("keeps the legacy businessContext envelope the existing screens tested", () => {
    const read = readAssembledRows(
      {
        degraded: false,
        businessContext: {
          work: [{ id: "work-1", name: "Review contract", status: "in_progress", data: { work_type: "task" } }],
        },
      },
      "work"
    );
    expect(read.status).toBe("legacy");
    expect(read.rows[0]?.name).toBe("Review contract");
  });

  it("does not invent an id for a work row that has neither workId nor id", () => {
    expect(normalizeSpineWorkRow({ title: "untitled" })).toBeNull();
  });
});
