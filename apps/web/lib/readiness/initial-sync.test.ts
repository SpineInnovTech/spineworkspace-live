import { describe, expect, it } from "vitest";
import { deriveInitialSyncStage, type SyncStatusResponse } from "./initial-sync";

const status = (connectors: SyncStatusResponse["connectors"]) =>
  deriveInitialSyncStage({ tenantId: "tnt_1", connectors }, ["github"]);

describe("deriveInitialSyncStage", () => {
  it("reports pending when no provider is connected", () => {
    expect(deriveInitialSyncStage(null, [])).toMatchObject({ status: "pending" });
    expect(deriveInitialSyncStage({ connectors: {} }, [])).toMatchObject({ status: "pending" });
  });

  it("reports pending when a connected provider has no hydration record", () => {
    const stage = status({});
    expect(stage.status).toBe("pending");
    expect(stage.detail).toContain("not reported");
  });

  it.each([
    ["pending", "pending"],
    ["running", "in-progress"],
    ["extracted", "in-progress"],
    ["completed", "complete"],
    ["failed", "blocked"],
  ])("maps initial_load status %s to %s", (loadStatus, expected) => {
    expect(status({ github: { initial_load: { status: loadStatus } } }).status).toBe(expected);
  });

  it("treats a partial sync as in-progress even when the job completed", () => {
    const stage = status({
      github: { status: "partial", initial_load: { status: "completed" } },
    });
    expect(stage.status).toBe("in-progress");
  });

  it("treats a failed job as blocked even when the connector reports partial", () => {
    const stage = status({
      github: { status: "partial", initial_load: { status: "failed", error: "rate limited" } },
    });
    expect(stage.status).toBe("blocked");
    expect(stage.detail).toContain("github");
  });

  it("falls back to the connector status when no job record exists", () => {
    expect(status({ github: { status: "healthy" } }).status).toBe("in-progress");
    expect(status({ github: { status: "syncing" } }).status).toBe("in-progress");
    expect(status({ github: { status: "error" } }).status).toBe("blocked");
    expect(status({ github: { status: "not_configured" } }).status).toBe("pending");
  });

  it("completes only when every provider has completed hydration", () => {
    const stage = deriveInitialSyncStage(
      {
        connectors: {
          github: { initial_load: { status: "completed" } },
          hubspot: { initial_load: { status: "completed" } },
        },
      },
      ["github", "hubspot"]
    );
    expect(stage.status).toBe("complete");
    expect(stage.detail).toContain("2 provider(s)");
  });

  it("stays in-progress while any provider is still running", () => {
    const stage = deriveInitialSyncStage(
      {
        connectors: {
          github: { initial_load: { status: "completed" } },
          hubspot: { initial_load: { status: "running" } },
        },
      },
      ["github", "hubspot"]
    );
    expect(stage.status).toBe("in-progress");
    expect(stage.detail).toContain("1 of 2");
  });

  it("blocks the stage when any provider failed", () => {
    const stage = deriveInitialSyncStage(
      {
        connectors: {
          github: { initial_load: { status: "completed" } },
          hubspot: { initial_load: { status: "failed" } },
        },
      },
      ["github", "hubspot"]
    );
    expect(stage.status).toBe("blocked");
  });

  it("counts a provider that reported hydration but is not in the connected list", () => {
    const stage = deriveInitialSyncStage(
      { connectors: { github: { initial_load: { status: "completed" } } } },
      []
    );
    expect(stage.status).toBe("complete");
  });
});
