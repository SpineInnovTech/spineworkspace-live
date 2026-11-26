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
  success: true,
  data: {
    query: "renewal",
    totalResults: 1,
    results: [
      {
        chunkId: "chunk_mock_renewal_1",
        content: "Fixture evidence: renewal timeline and owner assignment for Customer Zero demo.",
        sourceType: "document",
        sourceName: "Northwind renewal brief (mock)",
        entityType: "account",
        entityId: "acct_mock_northwind",
        governanceState: "approved",
      },
    ],
  },
};

const scope = boardScopeKey(actor);
const route = { params: Promise.resolve({ resource: "knowledge-search" }) };

beforeEach(() => {
  vi.stubEnv("IW_GATEWAY_URL", "http://127.0.0.1:8786");
  resolveActor.mockResolvedValue(actor);
  getGatewaySessionCredential.mockResolvedValue("customer-zero-local");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("Context knowledge ↔ mock knowledge/search chain", () => {
  it("adapts mock gateway search into KnowledgeSearchEvidence", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json(GATEWAY_ENVELOPE));
    vi.stubGlobal("fetch", fetcher);

    const response = await GET(
      new Request("https://platform.fixture/api/v1/console/knowledge-search?q=renewal", {
        headers: { [BOARD_SCOPE_HEADER]: scope },
      }),
      route
    );
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body).toMatchObject({
      scope,
      data: {
        query: "renewal",
        total: 1,
        results: [{ id: "chunk_mock_renewal_1", sourceName: "Northwind renewal brief (mock)" }],
      },
    });
    expect(fetcher.mock.calls[0]?.[0]).toBe(
      "http://127.0.0.1:8786/api/v1/knowledge/search?q=renewal&limit=20"
    );
  });
});