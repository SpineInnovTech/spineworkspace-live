import { afterEach, describe, expect, it, vi } from "vitest";
import {
  continuityFromBusinessContextPayload,
  fetchAgentContinuitySnapshot,
} from "./agent-continuity-snapshot";

afterEach(() => vi.unstubAllGlobals());

describe("agent continuity evidence", () => {
  it.each([
    null,
    undefined,
    {},
    [],
    "connected",
    { goals: { length: 100 } },
    { goals: [], signals: "ready" },
    { goals: [], degraded: "false" },
  ])("fails closed for malformed context %j", (payload) => {
    const snapshot = continuityFromBusinessContextPayload(payload);
    expect(snapshot.source).toBe("unavailable");
    expect(snapshot.degraded).toBe(true);
    expect(snapshot.totalMemories).toBe(0);
    expect(snapshot.creamyComplete).toBe(false);
  });

  it("counts actual context collections without treating KPIs as memories", () => {
    const snapshot = continuityFromBusinessContextPayload({
      goals: [{ id: "goal-1" }],
      evidence: [{ id: "evidence-1" }],
      work: [{ id: "work-1" }],
      kpis: [{ id: "kpi-1" }],
      signals: [{ id: "signal-1" }],
      degraded: false,
    });
    expect(snapshot).toMatchObject({
      totalMemories: 3,
      signalsAvailable: 1,
      creamyComplete: true,
      degraded: false,
      source: "persisted",
    });
  });

  it("distinguishes an authorized empty response from unavailable context", () => {
    expect(
      continuityFromBusinessContextPayload({ goals: [], signals: [], degraded: false })
    ).toMatchObject({
      source: "persisted",
      degraded: false,
      totalMemories: 0,
      creamyComplete: false,
    });
  });

  it("preserves degraded context without claiming initial assembly completed", () => {
    expect(continuityFromBusinessContextPayload({ goals: [{}], degraded: true })).toMatchObject({
      source: "persisted",
      degraded: true,
      creamyComplete: false,
    });
  });

  it("does not retain readiness after the context endpoint denies access", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 403 })));
    expect(await fetchAgentContinuitySnapshot("sales")).toMatchObject({
      source: "unavailable",
      degraded: true,
    });
  });
});
