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

/** Same envelope as `.cursor/mock-platform-console.mjs` cognitive memories. */
const MOCK_MEMORIES_BODY = {
  success: true,
  fixture: true,
  correlation_id: "corr_mock_memories",
  data: [
    {
      id: "mem_mock_northwind",
      type: "insight",
      content: "Northwind renewal note (mock)",
      tags: ["renewal"],
      created_at: "2026-11-25T11:30:00.000Z",
      status: "active",
      confidence: 50,
    },
  ],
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

describe("Board memory surface ↔ mock gateway fixture chain (L)", () => {
  it("renders the labeled approved note from the knowledge memories envelope", async () => {
    fetchMock.mockImplementation(async (input) => {
      expect(fetchRequestUrl(input)).toBe("http://127.0.0.1:8786/api/v1/cognitive/memories");
      return Response.json(MOCK_MEMORIES_BODY);
    });

    const surface = await loadSurface(
      { actor, request: new Request("https://platform.test/api/v1/board/memory") },
      "memory"
    );
    expect(surface?.state).toBe("ready");
    expect(surface?.rows).toHaveLength(1);
    expect(surface?.rows[0]?.cells).toMatchObject({
      memory: "Northwind renewal note (mock)",
      status: "active",
    });
    expect(surface?.facts?.[0]?.value).toMatch(/Labeled fixture/);
  });
});
