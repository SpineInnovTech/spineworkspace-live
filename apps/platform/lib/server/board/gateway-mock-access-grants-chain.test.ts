import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { resolveBoardActor } = vi.hoisted(() => ({ resolveBoardActor: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("./authority", async () => ({ ...(await import("./policy")), resolveBoardActor }));
vi.mock("../session", () => ({ getGatewaySessionCredential: async () => "customer-zero-local" }));

import { dispatchBoardRequest } from "./dispatch";
import type { BoardActor, BoardSurface } from "./types";

const actor: BoardActor = {
  userId: "principal-demo",
  tenantId: "tenant-demo",
  workspaceId: "workspace-tenant-demo",
  role: "admin",
  profile: "admin",
  via: "session",
  permissions: ["board.read", "board.admin.read"],
  policyVersion: "fixture",
  traceId: "trace-mock-hosts",
};

const MOCK_ACCESS_GRANTS = {
  version: "access-grants.v1",
  kind: "continuity_consent",
  appliesTo: "organization",
  scope: {
    tenantId: "tenant-demo",
    workspaceId: "workspace-tenant-demo",
    principalId: "principal-demo",
  },
  observedAt: "2026-11-25T12:00:00.000Z",
  records: [
    {
      id: "grant_mock_claude_desktop",
      clientId: "claude-desktop",
      host: "claude",
      scopes: ["spine:read"],
      decision: "granted",
      createdAt: "2026-11-01T00:00:00.000Z",
      expiresAt: null,
      revokedAt: null,
      effective: true,
      currentDecisionId: "grant_mock_claude_desktop",
      currentClientEffective: true,
    },
  ],
  truncated: false,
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

describe("Board hosts surface ↔ mock access grants chain (L)", () => {
  it("dispatchBoardRequest maps access-grants.v1 to host rows", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json(MOCK_ACCESS_GRANTS));
    vi.stubGlobal("fetch", fetcher);

    const response = await dispatchBoardRequest(
      new Request("https://console.fixture/api/v1/board/surfaces/hosts", {
        headers: { "x-board-scope": "tenant-demo:workspace-tenant-demo:principal-demo" },
      }),
      ["surfaces", "hosts"]
    );
    const { data } = response.body as { data: BoardSurface };
    expect(fetcher).toHaveBeenCalled();
    const [url] = fetcher.mock.calls[0] as [string, RequestInit];
    expect(url).toContain("/api/v1/access/grants");
    expect(data.state).toBe("ready");
    expect(data.rows?.[0]?.cells).toMatchObject({
      host: "claude",
      client: "claude-desktop",
      status: "active",
    });
  });
});