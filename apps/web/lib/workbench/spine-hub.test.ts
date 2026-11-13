import { describe, expect, it } from "vitest";
import {
  interactionMode,
  routeSpineHubEvent,
  SIGNUP_DEMO_RECORDS,
  SPINE_HUB_PHRASE,
  SPINE_HUB_TOOLTIP,
  WORKBENCH_READ_PATH,
} from "./spine-hub";

describe("workbench spine hub", () => {
  it("refreshes only the projections the engine named", () => {
    expect(
      routeSpineHubEvent({
        type: "projection.updated",
        source: "spine_outbox",
        projections: ["account-success", "finance"],
      }),
    ).toEqual({
      projections: ["account-success", "finance"],
      refreshProjection: true,
      executable: false,
      reason: "Re-read the named projection. The client does not choose the view.",
    });
  });

  it("does not invent spokes for lifecycle, transport, provider, or demo events", () => {
    expect(routeSpineHubEvent({ type: "ping" }).refreshProjection).toBe(false);
    expect(routeSpineHubEvent({ type: "invalidation", source: "spine", spokes: ["work"] } as never)).toMatchObject({
      projections: [],
      refreshProjection: false,
    });
    expect(routeSpineHubEvent({ type: "action.approved", source: "spine" })).toMatchObject({
      refreshProjection: false,
      executable: false,
    });
    expect(routeSpineHubEvent({ type: "provider.acknowledged", source: "spine" }).reason).toMatch(/not completion/);
    expect(routeSpineHubEvent({ type: "projection.updated", source: "provider_api", projections: ["finance"] })).toMatchObject({
      refreshProjection: false,
      executable: false,
    });
    expect(routeSpineHubEvent({ type: "projection.updated", source: "spine_outbox", demo: true })).toMatchObject({
      projections: [],
    });
    expect(
      routeSpineHubEvent({ type: "projection.updated", source: "spine_outbox", projections: ["demo_account_primary"] }).refreshProjection,
    ).toBe(false);
  });

  it("keeps commands and events on separate paths", () => {
    expect(interactionMode("approval")).toBe("command");
    expect(interactionMode("live_ui_refresh")).toBe("event");
    expect(WORKBENCH_READ_PATH[0]).toBe("sources");
    expect(WORKBENCH_READ_PATH.at(-1)).toBe("workbench");
    expect(WORKBENCH_READ_PATH).toContain("canonical_outbox");
    expect(WORKBENCH_READ_PATH).toContain("projection_service");
    expect(SPINE_HUB_PHRASE).toBe(
      "Spine is the hub, projections are the spokes, events propagate verified change, and commands govern consequential work.",
    );
  });

  it("labels signup demo rows so they cannot be mistaken for Spine records", () => {
    expect(SIGNUP_DEMO_RECORDS.every((row) => row.id.startsWith("demo_"))).toBe(true);
    expect(SPINE_HUB_TOOLTIP).toContain("12 hours");
    expect(SPINE_HUB_TOOLTIP).toContain("Spine Fabric is the hub");
    expect(SPINE_HUB_TOOLTIP).toContain("Gateway only routes");
  });
});
