import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";

const { resolveActor, getGatewaySessionCredential } = vi.hoisted(() => ({
  resolveActor: vi.fn(),
  getGatewaySessionCredential: vi.fn(),
}));

vi.mock("@/lib/server/session", () => ({ resolveActor, getGatewaySessionCredential }));
vi.mock("server-only", () => ({}));

import { GET } from "@/app/api/v1/console/[resource]/route";

const actor = {
  userId: "principal-demo",
  tenantId: "tenant-demo",
  workspaceId: "workspace-tenant-demo",
  profile: "admin",
  via: "session",
} as const;

const GATEWAY_ENVELOPE = {
  record: {
    schemaId: "schema_mock_workspace_1",
    tenantId: actor.tenantId,
    workspaceId: actor.workspaceId,
    version: 1,
    contentHash: "cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc",
    status: "validated",
    schema: {
      entityTypes: ["account", "contact"],
      domains: ["customer"],
      capabilities: ["crm.account.update"],
    },
    validation: { valid: true, issues: [] },
    appliedBy: actor.userId,
    createdAt: "2026-11-25T12:00:00.000Z",
  },
  fixture: true,
  label: "mock-gateway — validated workspace schema sample",
};

const scope = boardScopeKey(actor);
const route = { params: Promise.resolve({ resource: "workspace-schema" }) };

beforeEach(() => {
  vi.stubEnv("IW_GATEWAY_URL", "http://127.0.0.1:8786");
  resolveActor.mockResolvedValue(actor);
  getGatewaySessionCredential.mockResolvedValue("customer-zero-local");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("Configure schemas ↔ mock onboarding schema chain", () => {
  it("adapts the mock validated record into workspace schema evidence", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json(GATEWAY_ENVELOPE));
    vi.stubGlobal("fetch", fetcher);

    const response = await GET(
      new Request("https://platform.fixture/api/v1/console/workspace-schema", {
        headers: { [BOARD_SCOPE_HEADER]: scope },
      }),
      route
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      scope,
      data: {
        state: "present",
        label: GATEWAY_ENVELOPE.label,
        record: GATEWAY_ENVELOPE.record,
      },
    });
    expect(fetcher.mock.calls[0]?.[0]).toBe("http://127.0.0.1:8786/api/v1/onboarding/schema");
  });
});
