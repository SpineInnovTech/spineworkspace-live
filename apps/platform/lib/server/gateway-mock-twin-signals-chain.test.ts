import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";

const { resolveActor, getGatewaySessionCredential } = vi.hoisted(() => ({
  resolveActor: vi.fn(),
  getGatewaySessionCredential: vi.fn(),
}));

vi.mock("@/lib/server/session", () => ({ resolveActor, getGatewaySessionCredential }));
vi.mock("server-only", () => ({}));

import { GET } from "@/app/api/v1/workspace-twin/[[...segments]]/route";

const actor = {
  userId: "principal-demo",
  tenantId: "tenant-demo",
  workspaceId: "workspace-tenant-demo",
  profile: "admin",
  via: "session",
} as const;

const GATEWAY_SIGNALS = {
  version: "workspace-twin-signals.v1",
  scope: {
    tenantId: actor.tenantId,
    workspaceId: actor.workspaceId,
    principalId: actor.userId,
  },
  source: "canonical_admission",
  observedAt: "2026-11-25T12:00:00.000Z",
  inferencePerformed: false,
  truncated: false,
  signals: [
    {
      id: "sig_mock_northwind",
      entityId: "acct_mock_northwind",
      label: "Northwind renewal (mock)",
      entityType: "account",
      version: 1,
      admittedAt: "2026-11-25T11:00:00.000Z",
      evidenceRef: "intake:dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd",
    },
  ],
};

const scope = boardScopeKey(actor);
const route = { params: Promise.resolve({ segments: ["signals"] }) };

beforeEach(() => {
  vi.stubEnv("IW_GATEWAY_URL", "http://127.0.0.1:8786");
  resolveActor.mockResolvedValue(actor);
  getGatewaySessionCredential.mockResolvedValue("customer-zero-local");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("Twin signals ↔ mock gateway chain", () => {
  it("adapts admitted records and does not mark inference", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json(GATEWAY_SIGNALS));
    vi.stubGlobal("fetch", fetcher);
    const response = await GET(
      new Request("https://platform.fixture/api/v1/workspace-twin/signals", {
        headers: { [BOARD_SCOPE_HEADER]: scope },
      }),
      route
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      scope,
      data: {
        inferencePerformed: false,
        signals: [{ label: "Northwind renewal (mock)" }],
      },
    });
    expect(fetcher.mock.calls[0]?.[0]).toBe("http://127.0.0.1:8786/api/v1/cognitive/twin/signals");
    expect(fetcher.mock.calls[0]?.[1]).toMatchObject({ method: "POST" });
  });
});
