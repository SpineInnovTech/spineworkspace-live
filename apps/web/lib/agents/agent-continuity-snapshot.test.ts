import { afterEach, describe, expect, it, vi } from "vitest";
import {
  agentBusinessContextDomain,
  continuityFromBusinessContextPayload,
  fetchAgentContinuitySnapshot,
} from "./agent-continuity-snapshot";
import { fetchBusinessContext, type BusinessContextPayload } from "@/lib/spine/fetch-business-context";

function payload(records: Partial<BusinessContextPayload["businessContext"]> = {}, degraded = false): BusinessContextPayload {
  return {
    businessContext: { goals: [], evidence: [], work: [], kpis: [], signals: [], ...records },
    counts: { goals: 0, evidence: 0, work: 0, kpis: 0, signals: 0 },
    source: Object.values(records).some(rows => rows.length) ? "spine" : "empty",
    degraded, domain: "Sales", note: "Test context",
    read_planes: { goals: "edge", evidence: "edge", work: "canonical", kpis: "canonical", signals: "canonical" },
  };
}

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
    { goals: [{}], signals: [], degraded: false },
    { ...payload(), businessContext: { goals: [] } },
    { ...payload(), degraded: "false" },
    { ...payload(), source: "invented" },
  ])("fails closed for malformed context %j", (payload) => {
    const snapshot = continuityFromBusinessContextPayload(payload);
    expect(snapshot.source).toBe("unavailable");
    expect(snapshot.degraded).toBe(true);
    expect(snapshot.totalMemories).toBe(0);
    expect(snapshot.creamyComplete).toBe(false);
  });

  it("counts actual context collections without treating KPIs as memories", () => {
    const snapshot = continuityFromBusinessContextPayload(payload({
      goals: [{ id: "goal-1" }],
      evidence: [{ id: "evidence-1" }],
      work: [{ id: "work-1" }],
      kpis: [{ id: "kpi-1" }],
      signals: [{ id: "signal-1" }],
    }));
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
      continuityFromBusinessContextPayload(payload())
    ).toMatchObject({
      source: "persisted",
      degraded: false,
      totalMemories: 0,
      creamyComplete: false,
    });
  });

  it("preserves degraded context without claiming initial assembly completed", () => {
    expect(continuityFromBusinessContextPayload(payload({ goals: [{}] }, true))).toMatchObject({
      source: "persisted",
      degraded: true,
      creamyComplete: false,
    });
  });

  it("consumes the actual server helper response without flattening or trusting counts", async () => {
    const result = await fetchBusinessContext({
      authorization: "Bearer fixture",
      domain: agentBusinessContextDomain("account-success"),
      gatewayFetcher: async (input) => {
        const url = String(input);
        if (url.includes("/work?")) return Response.json({ data: [{ work_id: "work-1", department: "CustomerSuccess" }] });
        if (url.includes("/signals?")) return Response.json({ data: [{ signal_id: "signal-1", domain: "CustomerSuccess" }] });
        return Response.json({ data: [], content: [] });
      },
    });
    expect(result.status).toBe("ok");
    if (result.status !== "ok") throw new Error("Expected authorized context");
    expect(result.body.domain).toBe("CustomerSuccess");
    expect(continuityFromBusinessContextPayload(result.body)).toMatchObject({
      source: "persisted", degraded: false, totalMemories: 1, signalsAvailable: 1, creamyComplete: true,
    });
  });

  it.each([
    ["account-success", "CustomerSuccess"], ["bizops", "Operations"],
    ["salesops", "Sales"], ["product-engineering", "Engineering"],
    ["humanresources", "People"], ["founderops", "executive"],
    ["not-a-domain", "not-a-domain"],
  ])("requests explicit canonical context for %s", async (domain, expected) => {
    const fetcher = vi.fn().mockResolvedValue(Response.json(payload()));
    vi.stubGlobal("fetch", fetcher);
    await fetchAgentContinuitySnapshot(domain);
    expect(fetcher).toHaveBeenCalledWith(`/api/spine/business-context?domain=${expected}`, { cache: "no-store" });
  });

  it("does not retain readiness after the context endpoint denies access", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 403 })));
    expect(await fetchAgentContinuitySnapshot("sales")).toMatchObject({
      source: "unavailable",
      degraded: true,
    });
  });
});
