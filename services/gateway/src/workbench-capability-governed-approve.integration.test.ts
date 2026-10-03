/**
 * Workbench HTTP approve → Govern prepare → Hermes execute (no Nango proxy).
 * Closes the gap between dispatchViaGovernedChain and routeWorkbenchCapabilityRequest.
 */

import { beforeEach, describe, expect, it, vi } from "vitest";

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
});
