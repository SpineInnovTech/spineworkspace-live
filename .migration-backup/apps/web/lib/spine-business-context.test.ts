import { describe, expect, it } from "vitest";

import { isQueueWork } from "./spine-business-context";

describe("isQueueWork", () => {
  it("keeps blocked and queue-typed work and drops ordinary tasks", () => {
    expect(isQueueWork({ data: { work_type: "queue", status: "ready" } })).toBe(true);
    expect(isQueueWork({ status: "blocked", data: { work_type: "task" } })).toBe(true);
    expect(isQueueWork({ data: { work_type: "task", status: "in_progress" } })).toBe(false);
  });
});
