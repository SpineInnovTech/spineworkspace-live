/**
 * Workbench governed-path proof (gateway + in-process bindings).
 * Run: pnpm --filter @spineworkspace/gateway exec vitest run src/workbench-governed-path.proof.integration.test.ts
 */

import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import gateway from "./index";

const { proxy, createNangoClientMock } = vi.hoisted(() => ({
  proxy: vi.fn(),
  createNangoClientMock: vi.fn(),
}));

vi.mock("./lib/nango-client", () => ({
  createNangoClient: createNangoClientMock,
}));

vi.mock("./spine-postgres", () => ({
  createCanonicalSpineWriter: (hyperdrive: unknown) => {
    if (!hyperdrive) return null;
    return async () => ({
      id: "uuid-mock",
      canonicalId: "mock",
      version: 1,
      deduplicated: false,
    });
  },
}));

import {
  GOVERNED_TEST_RSA_JWK,
  mintGovernedGatewayJwt,
  type GovernedGatewayHttpServer,
} from "./test/governed-workbench-harness";
import {
  WORKBENCH_GOVERNED_PATH_LAYERS,
  approveViaGatewayHttp,
  approveViaGatewayRoute,
  assertWorkbenchGovernedPathProof,
  setupGovernedPathProof,
  startProofGatewayHttpServer,
} from "./test/workbench-governed-path-proof";

let gatewayJwt = "";
let httpServer: GovernedGatewayHttpServer | undefined;

beforeAll(async () => {
  process.env.OAUTH_PRIVATE_KEY = JSON.stringify(GOVERNED_TEST_RSA_JWK);
  gatewayJwt = await mintGovernedGatewayJwt();
});

describe("Workbench governed path proof (codebase)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    proxy.mockResolvedValue({ id: "nango-should-not-run" });
    createNangoClientMock.mockReturnValue({ proxy });
  });

  afterEach(async () => {
    if (httpServer) {
      await httpServer.close();
      httpServer = undefined;
    }
  });

  it("documents the layer stack under test", () => {
    expect(WORKBENCH_GOVERNED_PATH_LAYERS).toEqual([
      "browser",
      "workbench_bff",
      "gateway",
      "govern",
      "hermes",
      "connector_capability",
      "provider",
      "reconcile",
      "workbench_projection",
    ]);
  });

  it("success: Gateway JWT → Govern → Hermes → provider → reconcile → projection", async () => {
    const ctx = await setupGovernedPathProof("wcp-path-gateway", { nangoProxy: proxy });
    const result = await approveViaGatewayHttp(ctx, `Bearer ${gatewayJwt}`);
    await assertWorkbenchGovernedPathProof(ctx, result, { success: true });
  });

  it("success: in-process gateway route (service bindings, no browser)", async () => {
    const ctx = await setupGovernedPathProof("wcp-path-route", { nangoProxy: proxy });
    const result = await approveViaGatewayRoute(ctx);
    await assertWorkbenchGovernedPathProof(ctx, result, { success: true });
  });

  it("success: HTTP listener wraps gateway.fetch (BFF wire target)", async () => {
    const ctx = await setupGovernedPathProof("wcp-path-http-hop", { nangoProxy: proxy });
    httpServer = await startProofGatewayHttpServer(ctx);

    const response = await fetch(
      `${httpServer.baseUrl}/api/v1/workbench/capability-plans/${ctx.planId}/approve`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${gatewayJwt}`,
          "Content-Type": "application/json",
          "x-correlation-id": ctx.planId,
          Host: "app.spineworkspace.com",
        },
        body: JSON.stringify({ confirmation: "approve" }),
      }
    );
    const body = (await response.json()) as Parameters<typeof assertWorkbenchGovernedPathProof>[1]["body"];
    await assertWorkbenchGovernedPathProof(ctx, { response, body }, { success: true });
  });

  it("degraded: wrong-tenant JWT denies before Govern/Hermes (plan_not_found)", async () => {
    const ctx = await setupGovernedPathProof("wcp-path-tenant-deny", { nangoProxy: proxy });
    const wrongTenantJwt = await mintGovernedGatewayJwt({ tenantId: "tenant-b" });
    const result = await approveViaGatewayHttp(ctx, `Bearer ${wrongTenantJwt}`);
    expect(result.response.status).toBe(404);
    expect(result.body.error).toBe("plan_not_found");
    await assertWorkbenchGovernedPathProof(ctx, result, { success: false });
  });
});
