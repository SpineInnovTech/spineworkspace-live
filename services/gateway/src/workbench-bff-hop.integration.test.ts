/**
 * Simulates the Next.js BFF hop: browser session token → HTTP fetch → gateway Worker.
 * Uses a real Node HTTP listener wrapping gateway.fetch (not in-process fetch only).
 */

import { createServer, type Server } from "node:http";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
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

import { projectionCacheKeysForWorkbenchClosure } from "./workbench-hermes-closure";
import {
  GOVERNED_TEST_RSA_JWK,
  buildGovernedChainServices,
  buildGovernedGatewayEnv,
  buildGovernedSalesforceProposal,
  createGatewayTestCtx,
  createGovernedApproveDb,
  governedActor,
  mintGovernedGatewayJwt,
} from "./test/governed-workbench-harness";

let gatewayJwt = "";
let gatewayEnv: ReturnType<typeof buildGovernedGatewayEnv>;
let httpServer: Server;
let gatewayBaseUrl = "";
let hopProvider: ReturnType<typeof buildGovernedChainServices>["provider"];
let hopExecution: Awaited<ReturnType<typeof buildGovernedSalesforceProposal>>["execution"];
let hopCacheDeletes: string[] = [];

const GATEWAY_CANONICAL_ORIGIN = "https://app.spineworkspace.com";

async function startGatewayHttpServer(env: ReturnType<typeof buildGovernedGatewayEnv>) {
  httpServer = createServer(async (req, res) => {
    const path = req.url ?? "/";
    const url = `${GATEWAY_CANONICAL_ORIGIN}${path}`;
    const chunks: Buffer[] = [];
    for await (const chunk of req) {
      chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
    }
    const body = Buffer.concat(chunks);
    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (value === undefined) continue;
      if (Array.isArray(value)) {
        for (const v of value) headers.append(key, v);
      } else {
        headers.set(key, value);
      }
    }
    const workerResponse = await gateway.fetch(
      new Request(url, { method: req.method, headers, body: body.length ? body : undefined }),
      env as never,
      createGatewayTestCtx()
    );
    res.statusCode = workerResponse.status;
    workerResponse.headers.forEach((value, key) => {
      res.setHeader(key, value);
    });
    const responseBody = Buffer.from(await workerResponse.arrayBuffer());
    res.end(responseBody);
  });

  await new Promise<void>((resolve) => {
    httpServer.listen(0, "127.0.0.1", () => resolve());
  });
  const addr = httpServer.address();
  if (!addr || typeof addr === "string") throw new Error("gateway test server failed to bind");
  gatewayBaseUrl = `http://127.0.0.1:${addr.port}`;
}

beforeAll(async () => {
  process.env.OAUTH_PRIVATE_KEY = JSON.stringify(GOVERNED_TEST_RSA_JWK);
  gatewayJwt = await mintGovernedGatewayJwt();
});

describe("Workbench BFF HTTP hop (session Bearer → gateway listener)", () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    proxy.mockResolvedValue({ id: "nango-should-not-run" });
    createNangoClientMock.mockReturnValue({ proxy });

    if (httpServer?.listening) {
      await new Promise<void>((resolve, reject) => {
        httpServer.close((err) => (err ? reject(err) : resolve()));
      });
    }

    const { execution, ...proposal } = await buildGovernedSalesforceProposal("wcp-bff-hop", {
      eventId: "evt-bff-hop",
    });
    hopExecution = execution;
    const { db } = createGovernedApproveDb(proposal);
    const { provider, govern, hermes } = buildGovernedChainServices();
    hopProvider = provider;
    hopCacheDeletes = [];
    const cache = {
      delete: vi.fn(async (key: string) => {
        hopCacheDeletes.push(key);
      }),
    };
    gatewayEnv = buildGovernedGatewayEnv(db, govern, hermes, cache);

    await startGatewayHttpServer(gatewayEnv);
  });

  it("HTTP client approve reaches Govern → Hermes through TCP hop with JWT (BFF parity)", async () => {
    const response = await fetch(
      `${gatewayBaseUrl}/api/v1/workbench/capability-plans/wcp-bff-hop/approve`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${gatewayJwt}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ confirmation: "approve" }),
      }
    );

    const raw = await response.text();
    const body = JSON.parse(raw) as {
      status?: string;
      reconciled?: boolean;
      verification?: { state?: string };
      error?: string;
    };

    expect(response.status).toBe(200);
    expect(body.status).toBe("reconciled");
    expect(body.reconciled).toBe(true);
    expect(body.verification?.state).toBe("reconciled");
    expect(proxy).not.toHaveBeenCalled();
    expect(hopProvider.dispatches).toHaveLength(1);

    const expectedKeys = projectionCacheKeysForWorkbenchClosure(
      governedActor,
      hopExecution.activeContext.route,
      hopExecution.capabilityId,
      hopExecution.activeContext.entityId
    );
    expect([...hopCacheDeletes].sort()).toEqual([...expectedKeys].sort());
  });
});
