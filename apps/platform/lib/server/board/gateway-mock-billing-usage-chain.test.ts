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

const MOCK_USAGE_BODY = {
  fixture: true,
  usage: [{ metric_key: "console.reads (mock)", total: 0, count: 0 }],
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

describe("Board usage surface ↔ mock gateway fixture chain (L)", () => {
  it("renders the labeled zero meter and does not treat it as a charge", async () => {
    fetchMock.mockImplementation(async (input) => {
      expect(fetchRequestUrl(input)).toBe("http://127.0.0.1:8786/api/v1/billing/usage/tenant-demo");
      return Response.json(MOCK_USAGE_BODY);
    });

    const surface = await loadSurface(
      { actor, request: new Request("https://platform.test/api/v1/board/usage") },
      "usage"
    );
    expect(surface?.state).toBe("ready");
    expect(surface?.rows[0]?.cells).toMatchObject({
      meter: "console.reads (mock)",
      used: "0",
      count: "0",
    });
    expect(surface?.facts?.[0]?.value).toMatch(/not a live charge/);
  });
});
