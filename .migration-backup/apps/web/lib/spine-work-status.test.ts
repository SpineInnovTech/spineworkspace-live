import { describe, expect, it } from "vitest";

import { mapTaskStatusToSpineStatus } from "./spine-work-status";

describe("mapTaskStatusToSpineStatus", () => {
  it("maps UI statuses to canonical work record statuses", () => {
    expect(mapTaskStatusToSpineStatus("todo")).toBe("ready");
    expect(mapTaskStatusToSpineStatus("in_progress")).toBe("in_progress");
    expect(mapTaskStatusToSpineStatus("review")).toBe("waiting_approval");
    expect(mapTaskStatusToSpineStatus("blocked")).toBe("blocked");
    expect(mapTaskStatusToSpineStatus("done")).toBe("done");
  });
});
