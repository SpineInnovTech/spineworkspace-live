import { describe, expect, it } from "vitest";

import { mapWorkToTask } from "./tasks-workbench";

describe("mapWorkToTask", () => {
  it("maps a canonical work row and drops non-task work", () => {
    const task = mapWorkToTask({
      id: "work-1",
      name: "Confirm renewal owner",
      status: "in_progress",
      data: {
        work_type: "task",
        priority: "urgent",
        objective: "Owner must be named before the renewal moves.",
        due_at: "2026-10-03T00:00:00.000Z",
        owner_id: "user-1",
        next_action: "Ask the account owner.",
      },
    });
    expect(task?.title).toBe("Confirm renewal owner");
    expect(task?.priority).toBe("critical");
    expect(task?.status).toBe("in_progress");
    expect(task?.twinContext?.nextStep).toBe("Ask the account owner.");
    expect(
      mapWorkToTask({
        id: "work-2",
        name: "Approve discount",
        data: { work_type: "approval" },
      })
    ).toBeNull();
  });
});
