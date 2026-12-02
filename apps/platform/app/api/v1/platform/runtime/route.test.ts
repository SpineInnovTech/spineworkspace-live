import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";

const { resolveActor, getGatewaySessionCredential, changeAuthorityRequired } = vi.hoisted(() => ({
  resolveActor: vi.fn(),
  getGatewaySessionCredential: vi.fn(),
  changeAuthorityRequired: vi.fn(),
}));

vi.mock("@/lib/server/session", () => ({
  resolveActor,
  getGatewaySessionCredential,
  changeAuthorityRequired,
  CHANGE_AUTHORITY_MESSAGE: "Requires an organization owner or admin",
}));
vi.mock("server-only", () => ({}));

import { GET } from "./route";
import { PLATFORM_RUNTIME_CONTRACT_VERSION } from "@spineworkspace/contracts/platform-runtime";

const actor = {
  userId: "user-a",
  tenantId: "tenant-a",
  workspaceId: "workspace-a",
  profile: "admin",
  via: "session",
};

const req = (scope = boardScopeKey(actor)) =>
  new Request("https://platform.fixture/api/v1/platform/runtime", {
    headers: { [BOARD_SCOPE_HEADER]: scope },
  });

beforeEach(() => {
  resolveActor.mockResolvedValue(actor);
  getGatewaySessionCredential.mockResolvedValue("fixture-session");
  changeAuthorityRequired.mockResolvedValue(false);
  vi.stubEnv("IW_GATEWAY_URL", "https://gateway.fixture");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

it("aggregates Gateway health and runtime services under verified workspace scope", async () => {
  const fetchMock = vi.fn(async (url: string) => {
    if (url.endsWith("/health")) {
      return Response.json({ status: "ok", commit: "41ce4cf808dd56bc15cbe8033772c62ab2eb478d" });
    }
    if (url.endsWith("/health/ready")) {
      return Response.json({
        status: "ready",
        services: {
          "schema-ai": { status: "healthy", latencyMs: 11 },
          connectors: { status: "healthy", latencyMs: 19 },
        },
      });
    }
    if (url.includes("/api/v1/connectors/catalog")) {
      return Response.json({
        connectors: [{ id: "hubspot" }],
        marketplace: {
          version: "spine-marketplace.v1",
          curatedAt: "2026-11-25",
          counts: { apps: 191, available: 128, aiHosts: 9, mcpServers: 15 },
        },
      });
    }
    if (url.includes("spine-marketplace/main/marketplace/catalog.json")) {
      return Response.json({
        version: "spine-marketplace-export.v1",
        publishedAt: "2026-11-25",
        counts: {
          external: 224,
          internal: 157,
          distribution: 10,
          domainPacks: 13,
          domainSkills: 42,
          domainWorkflows: 28,
        },
      });
    }
    if (url.includes("/api/v1/mcp-inventory")) return Response.json({ servers: [{ id: "mcp-1" }] });
    if (url.includes("/api/v1/govern/approvals")) return Response.json({ proposals: [{ id: "prop-1" }] });
    if (url.includes("/api/v1/pipeline-console")) return Response.json({ runs: [{ id: "run-1" }] });
    if (url.includes("/api/v1/context-graph")) return Response.json({ nodes: [{ id: "n1" }], edges: [{ id: "e1" }] });
    return Response.json({ checkpoints: 2 });
  });
  vi.stubGlobal("fetch", fetchMock);

  const response = await GET(req());
  expect(response.status).toBe(200);
  const body = (await response.json()) as Record<string, any>;
  expect(body.contractVersion).toBe(PLATFORM_RUNTIME_CONTRACT_VERSION);
  expect(body.status).toBe("connected");
  expect(body.gateway.commit).toBe("41ce4cf808dd56bc15cbe8033772c62ab2eb478d");
  expect(body.gateway.readyServices).toBe(2);
  expect(body.overview).toMatchObject({
    activeRuns: 1,
    pendingApprovals: 1,
    connectedBindings: 1,
    totalListings: 1,
  });
  expect(body.fabric).toMatchObject({ canonicalEntities: 1, relationships: 1 });
  expect(body.marketplace).toMatchObject({
    sourceRepo: "https://github.com/NirmalPrinceJ/spine-marketplace",
    catalogVersion: "spine-marketplace.v1",
    syncStatus: "synchronized",
    counts: {
      external: 224,
      internal: 157,
      apps: 191,
      available: 128,
      aiHosts: 9,
      mcpServers: 15,
      distribution: 10,
      domainPacks: 13,
      domainSkills: 42,
      domainWorkflows: 28,
    },
    npmPublication: {
      internalConnectorsPublished: false,
      externalConnectorsPublished: false,
    },
  });
  expect(body.sync).toMatchObject({
    backendCommit: "41ce4cf808dd56bc15cbe8033772c62ab2eb478d",
    contractVersion: PLATFORM_RUNTIME_CONTRACT_VERSION,
    sources: {
      gateway: "live",
      marketplace: "synchronized",
      workspace: "live",
    },
  });
  expect(body.sync.revision).toMatch(/^sync:v1:[0-9a-f]{8}$/);
  expect(response.headers.get("cache-control")).toBe("no-store");
});

it("refuses unauthenticated callers with 401", async () => {
  resolveActor.mockResolvedValue(null);
  const response = await GET(req());
  expect(response.status).toBe(401);
});
