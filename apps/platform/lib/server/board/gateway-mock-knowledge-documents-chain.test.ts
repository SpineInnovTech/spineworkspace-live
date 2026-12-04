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

/** Same envelope as `.cursor/mock-platform-console.mjs` knowledge documents. */
const MOCK_DOCUMENTS_BODY = {
  success: true,
  fixture: true,
  correlation_id: "corr_mock_documents",
  data: [
    {
      id: "doc_mock_northwind",
      title: "Northwind renewal brief (mock)",
      entity_type: "account",
      entity_id: "acct_mock_northwind",
      status: "ready",
      chunk_count: 1,
      created_at: "2026-11-25T11:20:00.000Z",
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

describe("Board knowledge surface ↔ mock gateway fixture chain (L)", () => {
  it("renders the labeled document from the knowledge documents envelope", async () => {
    fetchMock.mockImplementation(async (input) => {
      expect(fetchRequestUrl(input)).toBe("http://127.0.0.1:8786/api/v1/knowledge/documents");
      return Response.json(MOCK_DOCUMENTS_BODY);
    });

    const surface = await loadSurface(
      { actor, request: new Request("https://platform.test/api/v1/board/knowledge") },
      "knowledge"
    );
    expect(surface?.state).toBe("ready");
    expect(surface?.rows).toHaveLength(1);
    expect(surface?.rows[0]?.cells).toMatchObject({
      record: "Northwind renewal brief (mock)",
      kind: "account",
      status: "ready",
    });
    expect(surface?.facts?.[0]?.value).toMatch(/Labeled fixture/);
  });
});
