/**
 * Workbench BFF → HTTP Gateway governed path (Next route, no mocked fetch).
 */

import { NextRequest } from "next/server";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const { proxy, createNangoClientMock } = vi.hoisted(() => ({
  proxy: vi.fn(),
  createNangoClientMock: vi.fn(),
}));

vi.mock("../../../../../../services/gateway/src/lib/nango-client", () => ({
  createNangoClient: createNangoClientMock,
}));

vi.mock("../../../../../../services/gateway/src/spine-postgres", () => ({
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
} from "../../../../../../services/gateway/src/test/governed-workbench-harness";
import {
  assertWorkbenchGovernedPathProof,
  setupGovernedPathProof,
  startProofGatewayHttpServer,
} from "../../../../../../services/gateway/src/test/workbench-governed-path-proof";

import { POST } from "./[...path]/route";

let gatewayJwt = "";
let httpServer: GovernedGatewayHttpServer | undefined;
const prevGateway = process.env.IW_GATEWAY_URL;

beforeAll(async () => {
  process.env.OAUTH_PRIVATE_KEY = JSON.stringify(GOVERNED_TEST_RSA_JWK);
  gatewayJwt = await mintGovernedGatewayJwt();
});

describe("Workbench governed path proof (Next BFF)", () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    proxy.mockResolvedValue({ id: "nango-should-not-run" });
    createNangoClientMock.mockReturnValue({ proxy });
    if (httpServer) await httpServer.close();
  });

  afterEach(() => {
    process.env.IW_GATEWAY_URL = prevGateway;
  });

  it("success: Browser cookie session → BFF → Gateway → Govern → Hermes → reconcile", async () => {
    const ctx = await setupGovernedPathProof("wcp-path-bff", { nangoProxy: proxy });
    httpServer = await startProofGatewayHttpServer(ctx);
    process.env.IW_GATEWAY_URL = httpServer.baseUrl;

    const req = new NextRequest(
      `http://localhost:3000/api/v1/workbench/capability-plans/${ctx.planId}/approve`,
      {
        method: "POST",
        headers: {
          cookie: `iw_session=${encodeURIComponent(gatewayJwt)}`,
          "content-type": "application/json",
          "x-correlation-id": ctx.planId,
        },
        body: JSON.stringify({ confirmation: "approve" }),
      }
    );

    const res = await POST(req, {
      params: Promise.resolve({ path: ["capability-plans", ctx.planId, "approve"] }),
    });
    const body = (await res.json()) as Parameters<typeof assertWorkbenchGovernedPathProof>[1]["body"];

    await assertWorkbenchGovernedPathProof(
      ctx,
      { response: res as unknown as Response, body },
      { success: true }
    );
  });

  it("degraded: BFF forwards denial when JWT tenant mismatches plan tenant", async () => {
    const ctx = await setupGovernedPathProof("wcp-path-bff-deny", { nangoProxy: proxy });
    httpServer = await startProofGatewayHttpServer(ctx);
    process.env.IW_GATEWAY_URL = httpServer.baseUrl;

    const wrongJwt = await mintGovernedGatewayJwt({ tenantId: "tenant-b" });
    const req = new NextRequest(
      `http://localhost:3000/api/v1/workbench/capability-plans/${ctx.planId}/approve`,
      {
        method: "POST",
        headers: {
          cookie: `iw_session=${encodeURIComponent(wrongJwt)}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({ confirmation: "approve" }),
      }
    );

    const res = await POST(req, {
      params: Promise.resolve({ path: ["capability-plans", ctx.planId, "approve"] }),
    });
    const body = (await res.json()) as { error?: string };

    expect(res.status).toBe(404);
    expect(body.error).toBe("plan_not_found");
    await assertWorkbenchGovernedPathProof(
      ctx,
      { response: res as unknown as Response, body },
      { success: false }
    );
  });
});
