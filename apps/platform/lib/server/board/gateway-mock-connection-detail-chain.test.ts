import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { resolveBoardActor } = vi.hoisted(() => ({ resolveBoardActor: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("./authority", async () => ({ ...(await import("./policy")), resolveBoardActor }));
vi.mock("../session", () => ({
  getGatewaySessionCredential: vi.fn(async () => "customer-zero-local"),
}));

import { dispatchBoardRequest } from "./dispatch";
import type { BoardActor } from "./types";

function fetchRequestUrl(input: RequestInfo | URL): string {
  if (typeof input === "string") return input;
  if (input instanceof URL) return input.href;
  return input.url;
}

const MOCK_DETAIL_BODY = {
  data: {
    connectionId: "cnn_mock_hubspot",
    tenantId: "tenant-demo",
    workspaceId: "workspace-tenant-demo",
    displayName: "HubSpot (mock)",
    provider: "hubspot",
    authorizationStatus: "active",
    health: "healthy",
    kind: "oauth",
    transport: "nango",
    custody: "host",
    owner: { actorId: "principal-demo", kind: "host" },
    authority: { kind: "host", confirmedAt: "2026-11-20T12:00:00.000Z" },
    provenance: { source: "discovery", discoveredAt: "2026-11-19T12:00:00.000Z" },
    facts: {
      connected: { state: "yes", reason: "mock" },
      executable: { state: "yes", reason: "mock" },
      ingestible: { state: "yes", reason: "mock" },
      persistent: { state: "yes", reason: "mock" },
    },
    grants: [],
    consumers: [],
    capabilityRoutes: [],
    requestedScopes: [],
    grantedScopes: [],
  },
  fixture: true,
};

const actor: BoardActor = {
  tenantId: "tenant-demo",
  workspaceId: "workspace-tenant-demo",
  userId: "admin-demo",
  profile: "admin",
  role: "admin",
  via: "session",
  permissions: ["board.read"],
  policyVersion: "fixture",
  traceId: "trace-demo",
};

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  resolveBoardActor.mockResolvedValue(actor);
  vi.stubEnv("IW_GATEWAY_URL", "http://127.0.0.1:8786");
  vi.stubEnv("GATEWAY_URL", "");
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("Board connection detail ↔ mock gateway fixture chain (L)", () => {
  it("maps marketplace connection detail for integrate rail", async () => {
    fetchMock.mockImplementation(async (input) => {
      expect(fetchRequestUrl(input)).toBe(
        "http://127.0.0.1:8786/api/v1/marketplace/connections/cnn_mock_hubspot"
      );
      return Response.json(MOCK_DETAIL_BODY);
    });

    const result = await dispatchBoardRequest(
      new Request("https://platform.test/api/v1/board/connections/cnn_mock_hubspot"),
      ["connections", "cnn_mock_hubspot"]
    );
    expect(result.status).toBe(200);
    expect(result.body).toMatchObject({
      ok: true,
      data: {
        connection: {
          id: "cnn_mock_hubspot",
          displayName: "HubSpot (mock)",
          facts: { connected: { state: "yes" } },
        },
      },
    });
  });
});