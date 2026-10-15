/**
 * Gateway JWT ingress → PIPELINE binding → normalized /v1/spine/work and signal/canonical.
 * Closes the gap between mock :8786 and Pipeline-only handler tests.
 */

import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const { normalizerFetch, normalizerQueue, spineFetch, sqlCalls } = vi.hoisted(() => ({
  normalizerFetch: vi.fn(() => new Response("normalizer ok")),
  normalizerQueue: vi.fn(() => Promise.resolve()),
  spineFetch: vi.fn(() => new Response("spine ok")),
  sqlCalls: [] as string[],
}));

vi.mock("../../pipeline/src/normalizer/index", () => ({
  default: { fetch: normalizerFetch, queue: normalizerQueue },
}));

vi.mock("../../pipeline/src/spine/index", () => ({
  default: { fetch: spineFetch },
  getSpineTarget: vi.fn(() => null),
  resolveEntityType: vi.fn((value: string) => value),
  getMatchingTypesForQuery: vi.fn(() => []),
  getDomainForType: vi.fn(() => "general"),
  extractTypedFields: vi.fn(() => ({})),
}));

vi.mock("@neondatabase/serverless", () => ({
  neon: () => {
    const handler = (strings: TemplateStringsArray, ...values: unknown[]) => {
      const sql = strings.join("?").replace(/\s+/g, " ").trim();
      sqlCalls.push(sql);
      // Post-write readback verification (durable Work recovery): confirm the row.
      if (/SELECT \w+_id FROM spine\.\w+_records/i.test(sql)) {
        return Promise.resolve([{ work_id: String(values[0] ?? "row") }] as unknown[]);
      }
      return Promise.resolve([] as unknown[]);
    };
    return handler as (...args: unknown[]) => Promise<unknown[]>;
  },
}));

import gateway from "./index";
import pipelineWorker from "../../pipeline/src/index";
import { executionContext } from "../../conformance/src/lib/chain-harness";
import {
  GOVERNED_TEST_RSA_JWK,
  createGatewayTestCtx,
  createGovernedWorkbenchDb,
  governedGatewayPublicJwk,
  governedTenantId,
  mintGovernedGatewayJwt,
} from "./test/governed-workbench-harness";

let gatewayJwt = "";

type CapturedPipelineRequest = {
  pathname: string;
  tenantId: string | null;
  cfWorker: string | null;
};

function buildPipelineBinding(captured: CapturedPipelineRequest[]) {
  const pipelineWaitUntil = executionContext();
  const pipelineEnv = {
    DATABASE_URL: "postgres://mock",
    CACHE_DB: {
      prepare: () => ({ bind: () => ({ run: async () => ({}) }) }),
    },
    CACHE: { put: async () => undefined },
    CANONICAL_SPINE_DB: undefined,
  };
  return {
    fetch: (request: Request) => {
      const url = new URL(request.url);
      captured.push({
        pathname: url.pathname,
        tenantId: request.headers.get("x-tenant-id"),
        cfWorker: request.headers.get("cf-worker"),
      });
      return pipelineWorker.fetch(request, pipelineEnv as never, pipelineWaitUntil.ctx as never);
    },
  };
}

function buildGatewayEnv(pipeline: { fetch: (request: Request) => Promise<Response> }) {
  return {
    DB: createGovernedWorkbenchDb().db,
    CONNECTOR: { fetch: vi.fn(() => new Response("connector ok")) },
    PIPELINE: pipeline,
    INTELLIGENCE: { fetch: vi.fn(() => new Response("intelligence ok")) },
    KNOWLEDGE: { fetch: vi.fn(() => new Response("knowledge ok")) },
    BFF: { fetch: vi.fn(() => new Response("bff ok")) },
    RATE_LIMITS: {
      get: vi.fn(() => Promise.resolve("0")),
      put: vi.fn(() => Promise.resolve()),
    },
    SESSIONS: {
      get: vi.fn(() => Promise.resolve(null)),
      put: vi.fn(() => Promise.resolve()),
    },
    ALLOWED_ORIGINS: "https://app.spineworkspace.com,http://localhost:3000",
    OAUTH_PRIVATE_KEY: process.env.OAUTH_PRIVATE_KEY,
    OAUTH_PUBLIC_JWK: governedGatewayPublicJwk(),
  };
}

beforeAll(async () => {
  process.env.OAUTH_PRIVATE_KEY = JSON.stringify(GOVERNED_TEST_RSA_JWK);
  gatewayJwt = await mintGovernedGatewayJwt();
});

describe("Gateway → Pipeline spine work write (JWT ingress)", () => {
  const captured: CapturedPipelineRequest[] = [];

  beforeEach(() => {
    vi.clearAllMocks();
    sqlCalls.length = 0;
    captured.length = 0;
  });

  it("POST /api/v1/pipeline/v1/spine/work forwards tenant JWT context and hits canonical Work route", async () => {
    const pipeline = buildPipelineBinding(captured);
    const env = buildGatewayEnv(pipeline);

    const response = await gateway.fetch(
      new Request("https://app.spineworkspace.com/api/v1/pipeline/v1/spine/work", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${gatewayJwt}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          work: {
            work_id: "work-gateway-pipeline-integration",
            work_type: "task",
            title: "Gateway binding probe",
            objective: "Prove JWT → PIPELINE → normalize path",
            owner_id: "act_rep",
            initiator: "vitest",
            current_holder: "act_rep",
            status: "ready",
          },
        }),
      }),
      env as never,
      createGatewayTestCtx()
    );

    expect(response.status).toBe(200);
    const body = (await response.json()) as { success?: boolean; work_id?: string };
    expect(body.success).toBe(true);
    expect(body.work_id).toBeTruthy();

    expect(captured).toHaveLength(1);
    expect(captured[0]?.pathname).toBe("/api/v1/pipeline/v1/spine/work");
    expect(captured[0]?.tenantId).toBe(governedTenantId);
    expect(captured[0]?.cfWorker).toBe("gateway");
    expect(sqlCalls.some((q) => q.includes("spine.work_records"))).toBe(true);
  });

  it("rejects missing Authorization on Pipeline work POST", async () => {
    const pipeline = buildPipelineBinding(captured);
    const env = buildGatewayEnv(pipeline);

    const response = await gateway.fetch(
      new Request("https://app.spineworkspace.com/api/v1/pipeline/v1/spine/work", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          work: { work_id: "w1", work_type: "task", title: "t" },
        }),
      }),
      env as never,
      createGatewayTestCtx()
    );

    expect(response.status).toBe(401);
    expect(captured).toHaveLength(0);
  });

  it("rejects x-tenant-id that disagrees with JWT tenant", async () => {
    const pipeline = buildPipelineBinding(captured);
    const env = buildGatewayEnv(pipeline);

    const response = await gateway.fetch(
      new Request("https://app.spineworkspace.com/api/v1/pipeline/v1/spine/work", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${gatewayJwt}`,
          "Content-Type": "application/json",
          "x-tenant-id": "tenant-other",
        },
        body: JSON.stringify({
          work: { work_id: "w2", work_type: "task", title: "t" },
        }),
      }),
      env as never,
      createGatewayTestCtx()
    );

    expect(response.status).toBe(403);
    expect(captured).toHaveLength(0);
  });
});

describe("Gateway → Pipeline spine signal canonical write (JWT ingress)", () => {
  const captured: CapturedPipelineRequest[] = [];

  beforeEach(() => {
    vi.clearAllMocks();
    sqlCalls.length = 0;
    captured.length = 0;
  });

  it("POST /api/v1/pipeline/v1/spine/signal/canonical forwards tenant and hits Signal route", async () => {
    const pipeline = buildPipelineBinding(captured);
    const env = buildGatewayEnv(pipeline);

    const response = await gateway.fetch(
      new Request(
        "https://app.spineworkspace.com/api/v1/pipeline/v1/spine/signal/canonical",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${gatewayJwt}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            signal: {
              signal_id: "sig-gateway-pipeline-integration",
              signal_type: "renewal_attention",
              domain: "Customer Success",
              severity: "high",
              status: "acknowledged",
              priority: "medium",
            },
          }),
        }
      ),
      env as never,
      createGatewayTestCtx()
    );

    expect(response.status).toBe(200);
    const body = (await response.json()) as {
      success?: boolean;
      signal_id?: string;
      via?: string;
    };
    expect(body.success).toBe(true);
    expect(body.signal_id).toBeTruthy();
    expect(body.via).toBe("signal-canonical-writer");

    expect(captured).toHaveLength(1);
    expect(captured[0]?.pathname).toBe("/api/v1/pipeline/v1/spine/signal/canonical");
    expect(captured[0]?.tenantId).toBe(governedTenantId);
    expect(sqlCalls.some((q) => q.includes("spine.signal_records"))).toBe(true);
  });
});
