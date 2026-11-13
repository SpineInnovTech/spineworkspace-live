import { describe, expect, it } from "vitest";
import { workbenchHubInitEvent, workbenchHubInvalidationEvent } from "./workbench-hub-events";

describe("workbench hub events", () => {
  it("names Spine as the hub and schedules the full sync 12 hours after connect", () => {
    const now = new Date("2026-11-13T12:00:00.000Z");
    expect(workbenchHubInitEvent("tenant-a", now)).toMatchObject({
      hub: "spine_fabric",
      technique: "event-driven",
      projection_source: "spine",
      spokes: ["projection", "work", "kpi", "signal", "capability"],
      hydration: {
        immediate: "creamy",
        full_sync_due_at: "2026-11-14T00:00:00.000Z",
      },
    });
    expect(workbenchHubInvalidationEvent("tenant-a", now)).toMatchObject({
      hub: "spine_fabric",
      source: "spine",
      event: "rehydrate",
      spokes: ["work", "kpi", "signal", "projection"],
    });
  });
});
