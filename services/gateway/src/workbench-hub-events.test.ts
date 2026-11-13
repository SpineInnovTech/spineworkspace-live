import { describe, expect, it } from "vitest";
import { workbenchHubInitEvent, workbenchProjectionUpdatedEvent } from "./workbench-hub-events";

describe("workbench hub events", () => {
  it("names Spine as the hub and Gateway as transport only", () => {
    const now = new Date("2026-11-13T12:00:00.000Z");
    expect(workbenchHubInitEvent("tenant-a", now)).toMatchObject({
      hub: "spine_fabric",
      transport: "gateway",
      governance: "separate_authority",
      technique: "hybrid",
      projection_source: "projection_service",
      hydration: {
        immediate: "creamy",
        full_sync_due_at: "2026-11-14T00:00:00.000Z",
      },
    });
    expect(workbenchHubInitEvent("tenant-a", now).read_path).toContain("canonical_outbox");
    expect(workbenchHubInitEvent("tenant-a", now)).not.toHaveProperty("spokes");
  });

  it("forwards only engine-named projection updates", () => {
    const now = new Date("2026-11-13T12:00:00.000Z");
    expect(workbenchProjectionUpdatedEvent("tenant-a", ["account-success"], now)).toMatchObject({
      hub: "spine_fabric",
      event: "projection.updated",
      source: "spine_outbox",
      projections: ["account-success"],
      executable: false,
    });
    expect(() => workbenchProjectionUpdatedEvent("tenant-a", ["demo_account_primary"], now)).toThrow(
      /projection ids/,
    );
  });
});
