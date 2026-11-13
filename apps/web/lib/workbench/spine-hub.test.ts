import { describe, expect, it } from "vitest";
import { routeSpineHubEvent, SIGNUP_DEMO_RECORDS, SPINE_HUB_TOOLTIP } from "./spine-hub";

describe("workbench spine hub", () => {
  it("fans a Spine event out to spokes and never marks it executable", () => {
    expect(
      routeSpineHubEvent({ type: "invalidation", source: "spine", spokes: ["work", "kpi"] })
    ).toEqual({
      spokes: ["work", "kpi"],
      refreshProjection: true,
      executable: false,
      reason: "Re-read the Spine projection for the named spokes.",
    });
  });

  it("ignores transport, demo, and provider API events", () => {
    expect(routeSpineHubEvent({ type: "ping" }).refreshProjection).toBe(false);
    expect(routeSpineHubEvent({ type: "sync", source: "provider_api" })).toMatchObject({
      refreshProjection: false,
      executable: false,
    });
    expect(routeSpineHubEvent({ type: "signal", demo: true }).spokes).toEqual([]);
  });

  it("labels signup demo rows so they cannot be mistaken for Spine records", () => {
    expect(SIGNUP_DEMO_RECORDS.every((row) => row.id.startsWith("demo_"))).toBe(true);
    expect(SPINE_HUB_TOOLTIP).toContain("12 hours");
    expect(SPINE_HUB_TOOLTIP).toContain("Spine Fabric is the hub");
  });
});
