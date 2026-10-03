/**
 * Next.js BFF → real HTTP gateway listener (Govern → Hermes), no mocked global fetch.
 */

import { NextRequest } from "next/server";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const { proxy, createNangoClientMock } = vi.hoisted(() => ({
  proxy: vi.fn(),
  createNangoClientMock: vi.fn(),
}));

vi.mock("../../../../../../../services/gateway/src/lib/nango-client", () => ({
  createNangoClient: createNangoClientMock,
}));

vi.mock("../../../../../../../services/gateway/src/spine-postgres", () => ({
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

import gateway from "../../../../../../../services/gateway/src/index";
import {
  GOVERNED_TEST_RSA_JWK,
  buildGovernedChainServices,
  buildGovernedGatewayEnv,
  buildGovernedSalesforceProposal,
  createGovernedApproveDb,
  mintGovernedGatewayJwt,
  startGovernedGatewayHttpServer,
  type GovernedGatewayHttpServer,
} from "../../../../../../../services/gateway/src/test/governed-workbench-harness";

import { POST } from "./route";

const PROPOSAL_ID = "wcp-next-bff-hop";

let gatewayJwt = "";
let gatewayServer: GovernedGatewayHttpServer;
const prevGateway = process.env.IW_GATEWAY_URL;

beforeAll(async () => {
  process.env.OAUTH_PRIVATE_KEY = JSON.stringify(GOVERNED_TEST_RSA_JWK);
  gatewayJwt = await mintGovernedGatewayJwt();
});

describe("POST /api/v1/workbench/[...path] (governed gateway hop)", () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    proxy.mockResolvedValue({ id: "nango-should-not-run" });
    createNangoClientMock.mockReturnValue({ proxy });

    if (gatewayServer) {
      await gatewayServer.close();
    }

    const { ...proposal } = await buildGovernedSalesforceProposal(PROPOSAL_ID, {
      eventId: "evt-next-bff",
    });
    const { db } = createGovernedApproveDb(proposal);
    const { govern, hermes } = buildGovernedChainServices();
    const gatewayEnv = buildGovernedGatewayEnv(db, govern, hermes, {
      delete: vi.fn(async () => {}),
    });
    gatewayServer = await startGovernedGatewayHttpServer(gatewayEnv, gateway.fetch.bind(gateway));
    process.env.IW_GATEWAY_URL = gatewayServer.baseUrl;
  });

  afterEach(() => {
    process.env.IW_GATEWAY_URL = prevGateway;
  });

  it("forwards iw_session Bearer to gateway and returns reconciled approve", async () => {
    const req = new NextRequest(
      `http://localhost:3000/api/v1/workbench/capability-plans/${PROPOSAL_ID}/approve`,
      {
        method: "POST",
        headers: {
          cookie: `iw_session=${encodeURIComponent(gatewayJwt)}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({ confirmation: "approve" }),
      }
    );

    const res = await POST(req, {
      params: Promise.resolve({ path: ["capability-plans", PROPOSAL_ID, "approve"] }),
    });
    const body = (await res.json()) as {
      status?: string;
      reconciled?: boolean;
      verification?: { state?: string };
    };

    expect(res.status).toBe(200);
    expect(body.status).toBe("reconciled");
    expect(body.reconciled).toBe(true);
    expect(body.verification?.state).toBe("reconciled");
    expect(proxy).not.toHaveBeenCalled();
  });
});
