import { afterEach, beforeEach, expect, it, vi } from "vitest";
const { resolveBoardActor } = vi.hoisted(() => ({ resolveBoardActor: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("./authority", async () => ({ ...(await import("./policy")), resolveBoardActor }));
vi.mock("../session", () => ({ getGatewaySessionCredential: async () => "fixture-session" }));
import { dispatchBoardRequest } from "./dispatch";
import type { BoardActor, BoardSurface } from "./types";
import {
  catalogProviders,
  personalProviderRequest,
} from "@/components/integration-manager/provider-catalog";
const actor: BoardActor = {
  userId: "user-1",
  tenantId: "tenant-1",
  workspaceId: "workspace-1",
  role: "member",
  profile: "member",
  via: "session",
  permissions: ["board.read"],
  policyVersion: "fixture",
  traceId: "trace",
};
const read = () =>
  dispatchBoardRequest(new Request("https://console.fixture/api/v1/board/surfaces/marketplace"), [
    "surfaces",
    "marketplace",
  ]);
beforeEach(() => {
  resolveBoardActor.mockResolvedValue(actor);
  vi.stubEnv("IW_GATEWAY_URL", "https://gateway.fixture");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
it("requests the full marketplace and preserves explicit readiness and actual catalog metadata", async () => {
  const fetcher = vi.fn().mockResolvedValue(
    Response.json({
      connectors: [
        {
          id: "github",
          name: "GitHub",
          category: "Engineering",
          connectionMethod: "nango",
          status: "available",
          authorizationReady: true,
          connectionScope: "personal",
          authType: "oauth",
          supportedEntities: ["repositories", "issues"],
          departments: ["Engineering"],
          description: "Repository collaboration",
        },
      ],
    })
  );
  vi.stubGlobal("fetch", fetcher);
  const result = await read();
  expect(fetcher.mock.calls[0][0]).toBe(
    "https://gateway.fixture/api/v1/connectors/catalog?view=marketplace"
  );
  expect(result.body).toMatchObject({
    data: {
      rows: [
        {
          id: "github",
          tone: "neutral",
          cells: {
            authorizationReady: "true",
            connectionScope: "personal",
            entities: "repositories, issues",
            departments: "Engineering",
            description: "Repository collaboration",
          },
        },
      ],
    },
  });
  const surface = (result.body as { data: BoardSurface }).data;
  expect(personalProviderRequest(catalogProviders(surface.rows)[0], true)).toEqual({
    connectorId: "github",
  });
});
it("does not synthesize availability or personal scope from a catalog listing", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValue(
        Response.json({ connectors: [{ id: "slack", name: "Slack", connectionMethod: "nango" }] })
      )
  );
  expect((await read()).body).toMatchObject({
    data: {
      rows: [
        {
          cells: {
            status: "unverified",
            authorizationReady: "false",
            connectionScope: "unverified",
          },
        },
      ],
    },
  });
});
it("reports owner failures without returning a ready catalog", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({}, { status: 503 })));
  expect((await read()).body).toMatchObject({ data: { state: "unavailable", rows: [] } });
});
