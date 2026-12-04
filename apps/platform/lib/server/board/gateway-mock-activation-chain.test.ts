import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { resolveBoardActor } = vi.hoisted(() => ({ resolveBoardActor: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("./authority", async () => ({ ...(await import("./policy")), resolveBoardActor }));
vi.mock("../session", () => ({ getGatewaySessionCredential: async () => "customer-zero-local" }));

import { dispatchBoardRequest } from "./dispatch";
import type { BoardActor, BoardSurface } from "./types";

const RUN_ID = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";

const actor: BoardActor = {
  userId: "principal-demo",
  tenantId: "tenant-demo",
  workspaceId: "workspace-tenant-demo",
  role: "admin",
  profile: "admin",
  via: "session",
  permissions: ["board.read", "board.admin.read"],
  policyVersion: "fixture",
  traceId: "trace-mock-activation",
};

const RUN_DETAIL = {
  run: {
    runId: RUN_ID,
    workspaceId: "workspace-tenant-demo",
    sourceKind: "connection",
    sourceRef: "cnn_mock_hubspot",
    status: "partial",
    currentStep: "hydration",
    updatedAt: "2026-11-25T12:00:00.000Z",
    steps: [
      {
        stepId: "discovery",
        ordinal: 1,
        label: "Discovery",
        description: "",
        input: null,
        status: "succeeded",
        attempt: 1,
        detail: null,
        failure: null,
        startedAt: "2026-11-10T10:00:00.000Z",
        finishedAt: "2026-11-10T10:05:00.000Z",
        evidence: [],
      },
      {
        stepId: "hydration",
        ordinal: 3,
        label: "Hydration",
        description: "",
        input: null,
        status: "partial",
        attempt: 1,
        detail: "2 of 3 domains covered",
        failure: null,
        startedAt: "2026-11-10T10:00:00.000Z",
        finishedAt: null,
        evidence: [],
      },
    ],
  },
  fixture: true,
};

beforeEach(() => {
  resolveBoardActor.mockResolvedValue(actor);
  vi.stubEnv("IW_GATEWAY_URL", "http://127.0.0.1:8786");
  vi.stubEnv("GATEWAY_URL", "");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("Board activation surface ↔ mock activation runs chain", () => {
  it("dispatchBoardRequest maps latest run steps from gateway list + detail", async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(Response.json({ runs: [{ runId: RUN_ID }] }))
      .mockResolvedValueOnce(Response.json(RUN_DETAIL));
    vi.stubGlobal("fetch", fetcher);

    const response = await dispatchBoardRequest(
      new Request("https://console.fixture/api/v1/board/surfaces/activation", {
        headers: { "x-board-scope": "tenant-demo:workspace-tenant-demo:principal-demo" },
      }),
      ["surfaces", "activation"]
    );
    const { data } = response.body as { data: BoardSurface };
    expect(fetcher).toHaveBeenCalledTimes(2);
    const urls = fetcher.mock.calls.map((call) => call[0] as string);
    expect(urls[0]).toContain("/api/v1/activation/runs");
    expect(urls[1]).toContain(`/api/v1/activation/runs/${RUN_ID}`);
    expect(data.state).toBe("partial");
    expect(data.rows?.map((row) => row.cells.stage)).toEqual(["Discovery", "Hydration"]);
  });
});