import { afterEach, beforeEach, expect, it, vi } from "vitest";
const { resolveBoardActor } = vi.hoisted(() => ({ resolveBoardActor: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("./authority", async () => ({ ...(await import("./policy")), resolveBoardActor }));
vi.mock("../session", () => ({ getGatewaySessionCredential: async () => "fixture-session" }));
import { dispatchBoardRequest } from "./dispatch";
import type { BoardActor, BoardSurface } from "./types";

const actor: BoardActor = {
  userId: "user-1",
  tenantId: "tenant-1",
  workspaceId: "workspace-1",
  role: "member",
  profile: "member",
  via: "session",
  permissions: ["board.read"],
  policyVersion: "fixture",
  traceId: "trace-0002",
};
const step = (stepId: string, label: string, status: string, extra: Record<string, unknown> = {}) => ({
  stepId, ordinal: 1, label, description: "", input: null, status, attempt: 1, detail: null, failure: null,
  startedAt: null, finishedAt: null, evidence: [], ...extra,
});
const run = (status: string, steps: unknown[]) => ({
  run: { runId: "run_1", workspaceId: "workspace-1", status, currentStep: "hydration", updatedAt: "2026-11-12T00:00:00.000Z", steps },
});
const read = async () =>
  (await dispatchBoardRequest(new Request("https://console.fixture/api/v1/board/surfaces/activation"), ["surfaces", "activation"]))
    .body as { data: BoardSurface };

beforeEach(() => {
  resolveBoardActor.mockResolvedValue(actor);
  vi.stubEnv("IW_GATEWAY_URL", "https://gateway.fixture");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it("reads the latest activation run and shows each step as its owner reports it", async () => {
  const fetcher = vi.fn()
    .mockResolvedValueOnce(Response.json({ runs: [{ runId: "run_1" }] }))
    .mockResolvedValueOnce(Response.json(run("partial", [
      step("discovery", "Discovery", "succeeded"),
      step("hydration", "Hydration", "partial", { detail: "2 of 3 domains covered" }),
      step("verification", "Verification", "failed", { failure: { code: "readback_mismatch", message: "Readback did not match" } }),
    ])));
  vi.stubGlobal("fetch", fetcher);
  const { data } = await read();
  expect(fetcher.mock.calls.map((call) => call[0])).toEqual([
    "https://gateway.fixture/api/v1/activation/runs?limit=1",
    "https://gateway.fixture/api/v1/activation/runs/run_1",
  ]);
  expect(data.state).toBe("partial");
  expect(data.rows?.map((row) => [row.cells.stage, row.cells.detail, row.cells.status, row.tone])).toEqual([
    ["Discovery", "—", "succeeded", "success"],
    ["Hydration", "2 of 3 domains covered", "partial", "warning"],
    ["Verification", "Readback did not match", "failed", "danger"],
  ]);
});

it("is ready only when the run is ready and every step succeeded", async () => {
  vi.stubGlobal("fetch", vi.fn()
    .mockResolvedValueOnce(Response.json({ runs: [{ runId: "run_1" }] }))
    .mockResolvedValueOnce(Response.json(run("ready", [step("discovery", "Discovery", "succeeded")]))));
  expect((await read()).data.state).toBe("ready");
  vi.stubGlobal("fetch", vi.fn()
    .mockResolvedValueOnce(Response.json({ runs: [{ runId: "run_1" }] }))
    .mockResolvedValueOnce(Response.json(run("partial", [step("discovery", "Discovery", "succeeded")]))));
  expect((await read()).data.state).toBe("partial");
});

it("reports no run as empty, and a mismatched or malformed run as unavailable", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(Response.json({ runs: [] })));
  expect((await read()).data.state).toBe("empty");
  vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(Response.json({ runs: [{ runId: "../etc" }] })));
  expect((await read()).data.state).toBe("unavailable");
  vi.stubGlobal("fetch", vi.fn()
    .mockResolvedValueOnce(Response.json({ runs: [{ runId: "run_1" }] }))
    .mockResolvedValueOnce(Response.json({ run: { runId: "run_2", steps: [] } })));
  expect((await read()).data.state).toBe("unavailable");
});

it("reports a refused read as denied without a second call", async () => {
  const fetcher = vi.fn().mockResolvedValueOnce(Response.json({ error: "forbidden" }, { status: 403 }));
  vi.stubGlobal("fetch", fetcher);
  expect((await read()).data.state).toBe("denied");
  expect(fetcher).toHaveBeenCalledTimes(1);
});
