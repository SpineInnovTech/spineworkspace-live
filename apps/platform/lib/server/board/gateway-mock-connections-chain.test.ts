import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { BoardActor } from "./types";

function fetchRequestUrl(input: RequestInfo | URL): string {
  if (typeof input === "string") return input;
  if (input instanceof URL) return input.href;
  return input.url;
}

vi.mock("server-only", () => ({}));
vi.mock("../session", () => ({
  getGatewaySessionCredential: vi.fn(async () => "customer-zero-local"),
}));

import { loadSurface } from "./surfaces";

/** Same envelope as `.cursor/mock-platform-console.mjs` marketplace list. */
const MOCK_CONNECTIONS_BODY = {
  data: [
    {
      connectionId: "cnn_mock_hubspot",
      tenantId: "tenant-demo",
      workspaceId: "workspace-tenant-demo",
      displayName: "HubSpot (mock)",
      provider: "hubspot",
      authorizationStatus: "active",
      owner: { actorId: "principal-demo", kind: "host" },
      facts: {
        connected: { state: "yes" },
        executable: { state: "yes" },
        ingestible: { state: "yes" },
        persistent: { state: "yes" },
      },
    },
    {
      connectionId: "cnn_mock_slack",
      tenantId: "tenant-demo",
      workspaceId: "workspace-tenant-demo",
      displayName: "Slack (mock)",
      provider: "slack",
      authorizationStatus: "pending",
      owner: { actorId: "principal-demo", kind: "host" },
      facts: {
        connected: { state: "no" },
        executable: { state: "no" },
        ingestible: { state: "no" },
        persistent: { state: "no" },
      },
    },
  ],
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
  vi.stubEnv("IW_GATEWAY_URL", "http://127.0.0.1:8786");
  vi.stubEnv("GATEWAY_URL", "");
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("Board connections surface ↔ mock gateway fixture chain (L)", () => {
  it("renders mock marketplace connections for the verified workspace", async () => {
    fetchMock.mockImplementation(async (input) => {
      expect(fetchRequestUrl(input)).toBe("http://127.0.0.1:8786/api/v1/marketplace/connections");
      return Response.json(MOCK_CONNECTIONS_BODY);
    });

    const surface = await loadSurface(
      { actor, request: new Request("https://platform.test/api/v1/board/connections") },
      "connections"
    );
    expect(surface?.state).toBe("ready");
    expect(surface?.rows).toHaveLength(2);
    expect(surface?.rows[0]?.cells).toMatchObject({
      connection: "HubSpot (mock)",
      authorization: "active",
      connected: "yes",
    });
  });
});