/**
 * Workbench HTTP approve → Govern prepare → Hermes execute (no Nango proxy).
 * Closes the gap between dispatchViaGovernedChain and routeWorkbenchCapabilityRequest.
 */

import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { signJWT } from "./lib/jwt";
import gateway from "./index";

const { proxy, createNangoClientMock, canonicalWrites } = vi.hoisted(() => ({
  proxy: vi.fn(),
  createNangoClientMock: vi.fn(),
  canonicalWrites: [] as Record<string, unknown>[],
}));

vi.mock("./lib/nango-client", () => ({
  createNangoClient: createNangoClientMock,
}));

vi.mock("./spine-postgres", () => ({
  createCanonicalSpineWriter: (hyperdrive: unknown) => {
    if (!hyperdrive) return null;
    return async (write: Record<string, unknown>) => {
      canonicalWrites.push(write);
      return { id: "uuid-mock", canonicalId: write.canonicalId, version: 1, deduplicated: false };
    };
  },
}));

import governRuntime from "../../govern/src/runtime";
import hermesApp from "../../hermes/src/index";
import connectorApp from "../../connector/src/routes/capability";

import {
  ACTOR,
  APPROVAL_SIGNING_SECRET,
  ChainDb,
  ProviderTransport,
  SALESFORCE_CONNECTION,
  SERVICE_SECRET,
  executionContext,
} from "../../conformance/src/lib/chain-harness";

import { __test__, routeWorkbenchCapabilityRequest } from "./workbench-capabilities";
import { projectionCacheKeysForWorkbenchClosure } from "./workbench-hermes-closure";
import {
  BOOTSTRAP_WORKBENCH_RUNTIME_WIRING,
  activateRuntimeBindings,
  compileRuntimeWiring,
  resolveRuntimeBindings,
} from "./runtime-wiring";

const hyperdrive = { connectionString: "postgres://hyperdrive.local/db" };
const tenantId = "tenant-a";
const actor = { tenantId, userId: ACTOR, role: "Manager" };
const salesforceId = "001ABCDEF123456";

const TEST_RSA_JWK = {
  kty: "RSA",
  n: "tHFqV3Q9zlkvFsjTXm0bhlwDoND4OJSbmyahtehe-x_kGgYfzmF9oHFAD7ptrIDQCEcepjccDRvm-LdSZBshsnFyAYFmwbWU9G8nE5iIQ0lsZIRsUnDNDi6mr82GQOPYlRnJ5wHFrMajD5ApsmfrPiZYDAddb7Dv84ptaCKq1oQ4iOJ1UsN4PtMg3CajOjpP7VftU_r5b86OQYUp7gajzcaNAjw09-78QO7XA5GO4zO-BSzpI7dV8LfJMDfnYPc1XzHqd3kqbzoBYp1X97nGXGPwKLlSab1IfXsl3crfmqc1CCd4EGCE4dDFstt3eBErdQfSRRjLeZhA5XwUyYQ3Hw",
  e: "AQAB",
  d: "EHGvi8XDpiz5fh2SKa5OzllPWVYB8QIWBjcokI_bLA6VdoutVV0MGlWHzYcjXI-mpcJ5eBNYopcy3uKyBv5z_TOafKmiyC94oigJCx-g92TXFHf--SpffZXhye60d_BrufbOMBe4wIyfqpjsO959kT3kU0BOkxGwZGTuoIlcQU1G7svU_avxc5ykeB-faI64b9dHmaaiWoElcApJBv9aBee49fWy2J18h-mEn7rubII-zPhR0rULGafaNf0o5JFX7tH2IXvFuwVdPOVhA6j6aK1KWvvIRAxG6kyEw8QEqU_s75AImNXWXK7DQnPdCMMR59OjLh4sNOG8nAXqHQvicQ",
  p: "8-ps3LbmucMMZH8Z49YmkNvPkyTYfjpURj2knnVOC4mOS5h0AiHqWlRT7fEoselAlDe4Zj2nNSQhuKTZ4LZ9DNYMGQywB7JVtMQzwaJ6lzxknln94QTL8ZTgkcspO3Rv4jFBT3EhnJt1E1oDse-ymVCK5AevJb8FXATG-np-zJE",
  q: "vWH32EgnRxt680f6h4hVdK1JtdmR4eGuJe5UL8Z1YnDZ5eoADrtXzVlTSNw_7BwPyFgRvfv-QzAzvgopdaD5DfmaiVLfSWjE06BhD7LAxxxo49oVxCuXDMYJnNN7XhjGWOI3WyRRLhOaV_X-xxIFFkBIbEoVxZLijjgEwg4gYK8",
  dp: "q3xZZSPCO0ACanVhwmlBW_7uhUkWXEiuD2QvZKicYkgnnsZkaUtm9HLtPxCZx9tx58L1Bgy6jgYFH0fnVrF2YZvrjYD6Ea8zyo9WxABzp_hx1VL3x0gUCpjc-iOXrZFDSAfRHwUu2GgDe8OBbYxUSK3zuDYe0a7nGbbSHjAZDcE",
  dq: "c6nTzxoyMvGLo-3ACuqvFnWHYTMiL8y_qZbnf847fwXhbtP9eQHeXCJEBWnO-Isi8H8pRtkSr0JPN6_JJnhL48cgJOKiUJlWLNH0tbu8lV66iP528LqWpEyHLmrTG-MRsNNob5e8pOGAEFzDYB2XUcGs-cY9ic9t4uI_ta0fBS0",
  qi: "ebfxD62OtmMD_8G8WzYG57NUdSIpOBtOyOa1gL1xpXVupOBQ-n8GHGISPqX__mIqMmoLgJ-sGxQY8Cx-uyfI2jFOa_4K32cKHG3BlQruKtGRIFSl7f4KwZ5u6ZjdhH_MQ-mJSynuFZ9KW9yJFEPVizYKy_zZ3ttdHwugrXtlVNQ",
  kid: "iw-oauth-key-1",
  alg: "RS256",
  use: "sig",
};

let gatewayJwt = "";

function gatewayPublicJwk(): string {
  const { kty, n, e, kid, alg, use } = TEST_RSA_JWK;
  return JSON.stringify({ kty, n, e, kid, alg, use });
}

function createGatewayCtx(): ExecutionContext {
  return { waitUntil: vi.fn(), passThroughOnException: vi.fn() } as ExecutionContext;
}

beforeAll(async () => {
  process.env.OAUTH_PRIVATE_KEY = JSON.stringify(TEST_RSA_JWK);
  gatewayJwt = await signJWT(
    {
      iss: "https://auth.spineworkspace.com",
      aud: "https://app.spineworkspace.com",
      sub: ACTOR,
      email: "rep@test.local",
      tenant_id: tenantId,
      role: "Manager",
      scope: "mcp:tools",
      exp: Math.floor(Date.now() / 1000) + 3600,
    },
    process.env.OAUTH_PRIVATE_KEY
  );
});

function bootstrapManifestVersion() {
  const registry = [
    {
      providerConfigKey: "salesforce",
      connectionId: `${tenantId}:salesforce`,
      status: "active",
    },
  ];
  return activateRuntimeBindings(
    resolveRuntimeBindings(compileRuntimeWiring(BOOTSTRAP_WORKBENCH_RUNTIME_WIRING), registry)
  ).manifestVersion;
}

function createApproveDb(proposal: Record<string, string | null>) {
  const entities = [
    {
      id: "spine-acme",
      tenant_id: tenantId,
      source_id: salesforceId,
      entity_type: "account",
      source: "salesforce",
      status: "active",
      updated_at: new Date().toISOString(),
      data: JSON.stringify({ industry: "Renewal" }),
    },
  ];
  const db = {
    prepare: vi.fn((sql: string) => ({
      bind: (...binds: unknown[]) => ({
        all: vi.fn(async () => {
          if (sql.includes("FROM tenant_integrations")) {
            return {
              results: [
                {
                  provider_config_key: "salesforce",
                  nango_connection_id: `${tenantId}:salesforce`,
                  status: "active",
                  metadata: "{}",
                },
              ],
            };
          }
          return { results: [] };
        }),
        first: vi.fn(async () => {
          if (sql.includes("FROM action_proposals")) return proposal;
          if (sql.includes("FROM tenant_spine_config")) return null;
          if (sql.includes("FROM spine_entities") && sql.includes("source = 'salesforce'")) {
            return (
              entities.find(
                (e) => e.tenant_id === binds[0] && e.id === binds[1] && e.source === "salesforce"
              ) || null
            );
          }
          if (sql.includes("FROM spine_entities")) {
            return entities.find((e) => e.tenant_id === binds[0] && e.id === binds[1]) || null;
          }
          if (sql.includes("SELECT id, data FROM spine_entities")) {
            return entities.find((e) => e.tenant_id === binds[0] && e.id === binds[1]) || null;
          }
          return null;
        }),
        run: vi.fn(async () => ({ meta: { changes: 1 } })),
      }),
    })),
  };
  return { db, entities };
}

function buildChainServices() {
  const chainDb = new ChainDb();
  chainDb.seedConnection({
    ...SALESFORCE_CONNECTION,
    tenant_id: tenantId,
    workspace_id: "wsp_tenant-a",
    id: "con_sfdc_tenant_a",
  });

  const provider = new ProviderTransport();
  provider.seedRecord(salesforceId, { Id: salesforceId, Industry: "Legacy" });

  const governEnv = {
    DB: chainDb,
    CONNECTIONS_DB: chainDb,
    ENVIRONMENT: "test",
    SERVICE_SECRET,
    APPROVAL_SIGNING_SECRET,
  };
  const govern = {
    fetch: (request: Request) =>
      governRuntime.fetch(request, governEnv as never, executionContext().ctx as never),
  };

  const connectorEnv = {
    EDGE_DB: chainDb,
    LOADER: provider.fetch,
    SERVICE_SECRET,
    ENVIRONMENT: "test",
  };
  const connector = {
    fetch: (request: Request) =>
      connectorApp.fetch(request, connectorEnv as never, executionContext().ctx as never),
  };

  const hermesEnv = {
    GOVERN: govern,
    CONNECTOR: connector,
    SERVICE_SECRET,
    APPROVAL_SIGNING_SECRET,
    EXECUTION_META: { get: async () => null, put: async () => {} },
  };
  const hermes = {
    fetch: (request: Request) =>
      hermesApp.fetch(request, hermesEnv as never, executionContext().ctx as never),
  };

  return { provider, govern, hermes };
}

describe("Workbench capability approve (governed hot path)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    canonicalWrites.length = 0;
    proxy.mockResolvedValue({ id: "nango-should-not-run" });
    createNangoClientMock.mockReturnValue({ proxy });
  });

  it("approves Salesforce update via Govern → Hermes without Nango proxy", async () => {
    const preparedAt = new Date().toISOString();
    const execution = {
      version: "workbench-capability-plan.v1" as const,
      capabilityId: "salesforce.account.update",
      runtimeManifestVersion: bootstrapManifestVersion(),
      adapter: "nango" as const,
      provider: "salesforce",
      providerConfigKey: "salesforce",
      connectionId: `${tenantId}:salesforce`,
      activeContext: {
        contextId: "account:spine-acme",
        route: "/workspace/work/sales/accounts/spine-acme",
        viewId: "sales-accounts",
        entityType: "account",
        entityId: "spine-acme",
        eventId: "evt-1",
      },
      request: {
        method: "PATCH" as const,
        endpoint: `/services/data/v60.0/sobjects/Account/${salesforceId}`,
        data: { Industry: "Renewal" },
      },
      review: { industry: "Renewal" },
      preparedBy: ACTOR,
      preparedAt,
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
    };
    const proposal = {
      id: "wcp-governed-hot",
      action_type: "workbench.capability.salesforce.account.update",
      status: "pending",
      parameters: JSON.stringify({
        execution,
        signature: await __test__.planSignature(SERVICE_SECRET, execution),
      }),
    };

    const { db } = createApproveDb(proposal);
    const { provider, govern, hermes } = buildChainServices();
    const cacheDeletes: string[] = [];
    const cache = {
      delete: vi.fn(async (key: string) => {
        cacheDeletes.push(key);
      }),
    };

    const response = await routeWorkbenchCapabilityRequest(
      new Request(
        "https://app.spineworkspace.com/api/v1/workbench/capability-plans/wcp-governed-hot/approve",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ confirmation: "approve" }),
        }
      ),
      {
        DB: db as never,
        SERVICE_SECRET,
        GOVERN: govern as never,
        HERMES: hermes as never,
        HYPERDRIVE: hyperdrive as never,
        CACHE: cache as never,
      },
      actor
    );

    const body = (await response?.json()) as {
      status?: string;
      reconciled?: boolean;
      verification?: { state?: string };
    };

    expect(response?.status).toBe(200);
    expect(body.status).toBe("reconciled");
    expect(body.reconciled).toBe(true);
    expect(body.verification?.state).toBe("reconciled");
    expect(proxy).not.toHaveBeenCalled();
    expect(provider.dispatches).toHaveLength(1);
    const expectedKeys = projectionCacheKeysForWorkbenchClosure(
      actor,
      execution.activeContext.route,
      execution.capabilityId,
      execution.activeContext.entityId
    );
    expect([...cacheDeletes].sort()).toEqual([...expectedKeys].sort());
  });

  it("approves governed Salesforce plan when Nango secret is absent (service-secret signing)", async () => {
    const preparedAt = new Date().toISOString();
    const execution = {
      version: "workbench-capability-plan.v1" as const,
      capabilityId: "salesforce.account.update",
      runtimeManifestVersion: bootstrapManifestVersion(),
      adapter: "nango" as const,
      provider: "salesforce",
      providerConfigKey: "salesforce",
      connectionId: `${tenantId}:salesforce`,
      activeContext: {
        contextId: "account:spine-acme",
        route: "/workspace/work/sales/accounts/spine-acme",
        viewId: "sales-accounts",
        entityType: "account",
        entityId: "spine-acme",
        eventId: "evt-1",
      },
      request: {
        method: "PATCH" as const,
        endpoint: `/services/data/v60.0/sobjects/Account/${salesforceId}`,
        data: { Industry: "Renewal" },
      },
      review: { industry: "Renewal" },
      preparedBy: ACTOR,
      preparedAt,
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
    };
    const proposal = {
      id: "wcp-governed-no-nango",
      action_type: "workbench.capability.salesforce.account.update",
      status: "pending",
      parameters: JSON.stringify({
        execution,
        signature: await __test__.planSignature(SERVICE_SECRET, execution),
      }),
    };

    const { db } = createApproveDb(proposal);
    const { provider, govern, hermes } = buildChainServices();

    const response = await routeWorkbenchCapabilityRequest(
      new Request(
        "https://app.spineworkspace.com/api/v1/workbench/capability-plans/wcp-governed-no-nango/approve",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ confirmation: "approve" }),
        }
      ),
      {
        DB: db as never,
        SERVICE_SECRET,
        GOVERN: govern as never,
        HERMES: hermes as never,
        HYPERDRIVE: hyperdrive as never,
        CACHE: { delete: vi.fn(async () => {}) } as never,
      },
      actor
    );

    expect(response?.status).toBe(200);
    expect(proxy).not.toHaveBeenCalled();
    expect(provider.dispatches).toHaveLength(1);
  });

  it("HTTP gateway.fetch approves governed Salesforce plan with JWT auth (BFF target surface)", async () => {
    const preparedAt = new Date().toISOString();
    const execution = {
      version: "workbench-capability-plan.v1" as const,
      capabilityId: "salesforce.account.update",
      runtimeManifestVersion: bootstrapManifestVersion(),
      adapter: "nango" as const,
      provider: "salesforce",
      providerConfigKey: "salesforce",
      connectionId: `${tenantId}:salesforce`,
      activeContext: {
        contextId: "account:spine-acme",
        route: "/workspace/work/sales/accounts/spine-acme",
        viewId: "sales-accounts",
        entityType: "account",
        entityId: "spine-acme",
        eventId: "evt-http",
      },
      request: {
        method: "PATCH" as const,
        endpoint: `/services/data/v60.0/sobjects/Account/${salesforceId}`,
        data: { Industry: "Renewal" },
      },
      review: { industry: "Renewal" },
      preparedBy: ACTOR,
      preparedAt,
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
    };
    const proposal = {
      id: "wcp-governed-http",
      action_type: "workbench.capability.salesforce.account.update",
      status: "pending",
      parameters: JSON.stringify({
        execution,
        signature: await __test__.planSignature(SERVICE_SECRET, execution),
      }),
    };

    const { db } = createApproveDb(proposal);
    const { provider, govern, hermes } = buildChainServices();
    const cacheDeletes: string[] = [];

    const env = {
      DB: db as never,
      SERVICE_SECRET,
      GOVERN: govern as never,
      HERMES: hermes as never,
      HYPERDRIVE: hyperdrive as never,
      CACHE: {
        delete: vi.fn(async (key: string) => {
          cacheDeletes.push(key);
        }),
      } as never,
      OAUTH_PRIVATE_KEY: process.env.OAUTH_PRIVATE_KEY,
      OAUTH_PUBLIC_JWK: gatewayPublicJwk(),
      ALLOWED_ORIGINS: "https://app.spineworkspace.com,http://localhost:3000",
      CONNECTOR: { fetch: vi.fn(() => new Response("connector ok")) },
      RATE_LIMITS: { get: vi.fn(async () => "0"), put: vi.fn(async () => {}) },
      SESSIONS: { get: vi.fn(async () => null), put: vi.fn(async () => {}) },
    };

    const response = await gateway.fetch(
      new Request(
        "https://app.spineworkspace.com/api/v1/workbench/capability-plans/wcp-governed-http/approve",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${gatewayJwt}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ confirmation: "approve" }),
        }
      ),
      env as never,
      createGatewayCtx()
    );

    const body = (await response.json()) as {
      status?: string;
      reconciled?: boolean;
      verification?: { state?: string };
    };

    expect(response.status).toBe(200);
    expect(body.status).toBe("reconciled");
    expect(body.reconciled).toBe(true);
    expect(body.verification?.state).toBe("reconciled");
    expect(proxy).not.toHaveBeenCalled();
    expect(provider.dispatches).toHaveLength(1);
    const expectedKeys = projectionCacheKeysForWorkbenchClosure(
      actor,
      execution.activeContext.route,
      execution.capabilityId,
      execution.activeContext.entityId
    );
    expect([...cacheDeletes].sort()).toEqual([...expectedKeys].sort());
  });
});
