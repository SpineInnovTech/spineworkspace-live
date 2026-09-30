import { beforeEach, describe, expect, it, vi } from "vitest";

const { proxy, createNangoClientMock } = vi.hoisted(() => ({
  proxy: vi.fn(),
  createNangoClientMock: vi.fn(),
}));

vi.mock("./lib/nango-client", () => ({
  createNangoClient: createNangoClientMock,
}));

import { __test__, routeWorkbenchCapabilityRequest } from "./workbench-capabilities";
import {
  BOOTSTRAP_WORKBENCH_RUNTIME_WIRING,
  activateRuntimeBindings,
  compileRuntimeWiring,
  resolveRuntimeBindings,
} from "./runtime-wiring";

const actor = { tenantId: "tenant-a", userId: "user-a", role: "member" };

interface DbOptions {
  context?: Record<string, string | null> | null;
  integrations?: Array<Record<string, string | null>>;
  runtimeConfig?: Record<string, string | null> | null;
  salesforceRecordId?: string | null;
  proposal?: Record<string, string | null> | null;
  approvalChanges?: number;
}

function createDb(options: DbOptions = {}) {
  const calls: Array<{ sql: string; binds: unknown[] }> = [];
  const db = {
    prepare: vi.fn((sql: string) => ({
      bind: (...binds: unknown[]) => {
        calls.push({ sql, binds });
        return {
          all: vi.fn(async () => {
            if (sql.includes("FROM tenant_integrations")) {
              return { results: options.integrations || [] };
            }
            return { results: [] };
          }),
          first: vi.fn(async () => {
            if (sql.includes("FROM active_work_context")) return options.context || null;
            if (sql.includes("FROM tenant_spine_config")) return options.runtimeConfig || null;
            if (sql.includes("FROM spine_entities")) {
              return options.salesforceRecordId ? { source_id: options.salesforceRecordId } : null;
            }
            if (sql.includes("FROM action_proposals")) return options.proposal || null;
            if (sql.includes("SELECT id") && sql.includes("tenant_integrations")) {
              return (options.integrations || []).length ? { id: "connection-row" } : null;
            }
            return null;
          }),
          run: vi.fn(async () => ({ meta: { changes: options.approvalChanges ?? 1 } })),
        };
      },
    })),
  };
  return { db, calls };
}

function activeContext() {
  return {
    context_id: "account:spine-acme",
    route: "/app/work/sales/accounts/spine-acme",
    view_id: "sales-accounts",
    entity_type: "account",
    entity_id: "spine-acme",
    event_id: "evt-1",
    expires_at: new Date(Date.now() + 60_000).toISOString(),
    metadata: JSON.stringify({ entityName: "Acme Corp" }),
  };
}

function integrations() {
  return [
    {
      provider_config_key: "salesforce",
      nango_connection_id: "tenant-a:salesforce",
      status: "active",
      metadata: "{}",
    },
    {
      provider_config_key: "slack",
      nango_connection_id: "tenant-a:slack",
      status: "connected",
      metadata: "{}",
    },
  ];
}

function bootstrapManifestVersion() {
  const registry = integrations().map((integration) => ({
    providerConfigKey: integration.provider_config_key || "",
    connectionId: integration.nango_connection_id || "",
    status: integration.status || "",
  }));
  return activateRuntimeBindings(
    resolveRuntimeBindings(compileRuntimeWiring(BOOTSTRAP_WORKBENCH_RUNTIME_WIRING), registry)
  ).manifestVersion;
}

describe("Workbench Capability Fabric", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    proxy.mockResolvedValue({ id: "provider-result" });
    createNangoClientMock.mockReturnValue({ proxy });
  });

  it("resolves only connected, context-compatible capabilities without leaking execution details", async () => {
    const { db } = createDb({
      context: activeContext(),
      integrations: integrations(),
      salesforceRecordId: "001ABCDEF123456",
    });

    const response = await routeWorkbenchCapabilityRequest(
      new Request("https://app.spineworkspace.com/api/v1/workbench/capabilities/resolve", {
        method: "POST",
      }),
      { DB: db as any, NANGO_SECRET_KEY: "nango-secret" },
      actor
    );
    const body = (await response?.json()) as any;

    expect(response?.status).toBe(200);
    expect(body.activeContext).toMatchObject({
      contextId: "account:spine-acme",
      entityId: "spine-acme",
      entityName: "Acme Corp",
    });
    expect(body.capabilities.map((capability: { id: string }) => capability.id)).toEqual([
      "salesforce.account.update",
      "slack.message.send",
    ]);
    expect(JSON.stringify(body)).not.toContain("endpoint");
    expect(JSON.stringify(body)).not.toContain("connectionId");
    expect(JSON.stringify(body)).not.toContain("tenant-a:salesforce");
  });

  it("does not route a connected provider that the tenant runtime configuration did not activate", async () => {
    const { db } = createDb({
      context: activeContext(),
      integrations: integrations(),
      salesforceRecordId: "001ABCDEF123456",
      runtimeConfig: {
        connected_connectors: JSON.stringify(["slack"]),
        schema_version: "v9",
        updated_at: "2026-07-14T00:00:00.000Z",
      },
    });

    const resolved = await routeWorkbenchCapabilityRequest(
      new Request("https://app.spineworkspace.com/api/v1/workbench/capabilities/resolve", {
        method: "POST",
      }),
      { DB: db as any, NANGO_SECRET_KEY: "nango-secret" },
      actor
    );
    const resolvedBody = (await resolved?.json()) as any;
    expect(resolved?.status).toBe(200);
    expect(resolvedBody.capabilities.map((capability: { id: string }) => capability.id)).toEqual([
      "slack.message.send",
    ]);

    const prepared = await routeWorkbenchCapabilityRequest(
      new Request(
        "https://app.spineworkspace.com/api/v1/workbench/capabilities/salesforce.account.update/invoke",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ input: { name: "Acme Renewed" } }),
        }
      ),
      { DB: db as any, NANGO_SECRET_KEY: "nango-secret" },
      actor
    );
    const preparedBody = (await prepared?.json()) as any;
    expect(prepared?.status).toBe(409);
    expect(preparedBody.error).toBe("capability_not_activated");
  });

  it("prepares an immutable plan against the Spine-backed focused record", async () => {
    const { db, calls } = createDb({
      context: activeContext(),
      integrations: integrations(),
      salesforceRecordId: "001ABCDEF123456",
    });

    const response = await routeWorkbenchCapabilityRequest(
      new Request(
        "https://app.spineworkspace.com/api/v1/workbench/capabilities/salesforce.account.update/invoke",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ input: { name: "Acme Renewed" } }),
        }
      ),
      { DB: db as any, NANGO_SECRET_KEY: "nango-secret" },
      actor
    );
    const body = (await response?.json()) as any;

    expect(response?.status).toBe(201);
    expect(body).toMatchObject({
      status: "pending_approval",
      plan: {
        capabilityId: "salesforce.account.update",
        provider: "salesforce",
        review: { name: "Acme Renewed" },
        context: { entityId: "spine-acme" },
      },
    });
    const insert = calls.find((call) => call.sql.includes("INSERT INTO action_proposals"));
    expect(insert).toBeDefined();
    const stored = JSON.parse(String(insert?.binds[3]));
    expect(stored.execution.request.endpoint).toBe(
      "/services/data/v60.0/sobjects/Account/001ABCDEF123456"
    );
    expect(stored.execution.request.data).toEqual({ Name: "Acme Renewed" });
    expect(JSON.stringify(body)).not.toContain("endpoint");
  });

  it("rejects caller-supplied runtime fields instead of accepting a provider or endpoint", async () => {
    const { db } = createDb({
      context: activeContext(),
      integrations: integrations(),
      salesforceRecordId: "001ABCDEF123456",
    });

    const response = await routeWorkbenchCapabilityRequest(
      new Request(
        "https://app.spineworkspace.com/api/v1/workbench/capabilities/salesforce.account.update/invoke",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            input: {
              name: "Acme Renewed",
              provider: "slack",
              endpoint: "/api/chat.postMessage",
            },
          }),
        }
      ),
      { DB: db as any, NANGO_SECRET_KEY: "nango-secret" },
      actor
    );
    const body = (await response?.json()) as any;

    expect(response?.status).toBe(400);
    expect(body.error).toBe("invalid_input");
    expect(proxy).not.toHaveBeenCalled();
  });

  it("executes a verified, approved plan through its server-owned Nango request", async () => {
    const execution = {
      version: "workbench-capability-plan.v1" as const,
      capabilityId: "slack.message.send",
      runtimeManifestVersion: bootstrapManifestVersion(),
      adapter: "nango" as const,
      provider: "slack",
      providerConfigKey: "slack",
      connectionId: "tenant-a:slack",
      activeContext: {
        contextId: "account:spine-acme",
        route: "/app/work/sales/accounts/spine-acme",
        viewId: "sales-accounts",
        entityType: "account",
        entityId: "spine-acme",
        eventId: "evt-1",
      },
      request: {
        method: "POST" as const,
        endpoint: "/api/chat.postMessage",
        data: { channel: "C123", text: "Renewal approved" },
      },
      review: { channel: "C123", text: "Renewal approved" },
      preparedBy: "user-a",
      preparedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
    };
    const proposal = {
      id: "wcp-1",
      action_type: "workbench.capability.slack.message.send",
      status: "pending",
      parameters: JSON.stringify({
        execution,
        signature: await __test__.planSignature("nango-secret", execution),
      }),
    };
    const { db } = createDb({ proposal, integrations: integrations() });
    proxy.mockResolvedValue({ channel: "C123", ts: "1710000000.0001" });

    const response = await routeWorkbenchCapabilityRequest(
      new Request("https://app.spineworkspace.com/api/v1/workbench/capability-plans/wcp-1/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmation: "approve" }),
      }),
      { DB: db as any, NANGO_SECRET_KEY: "nango-secret" },
      actor
    );
    const body = (await response?.json()) as any;

    expect(response?.status).toBe(200);
    expect(body).toEqual({
      status: "executed",
      planId: "wcp-1",
      result: { provider: "slack", channel: "C123", timestamp: "1710000000.0001" },
    });
    expect(createNangoClientMock).toHaveBeenCalledWith("nango-secret");
    expect(proxy).toHaveBeenCalledWith("POST", "slack", "tenant-a:slack", "/api/chat.postMessage", {
      channel: "C123",
      text: "Renewal approved",
    });
  });

  it("records the execution outcome on the shared substrate without marking it verified", async () => {
    const execution = {
      version: "workbench-capability-plan.v1" as const,
      capabilityId: "slack.message.send",
      runtimeManifestVersion: bootstrapManifestVersion(),
      adapter: "nango" as const,
      provider: "slack",
      providerConfigKey: "slack",
      connectionId: "tenant-a:slack",
      activeContext: {
        contextId: "account:spine-acme",
        route: "/app/work/sales/accounts/spine-acme",
        viewId: "sales-accounts",
        entityType: "account",
        entityId: "spine-acme",
        eventId: "evt-1",
      },
      request: {
        method: "POST" as const,
        endpoint: "/api/chat.postMessage",
        data: { channel: "C123", text: "Renewal approved" },
      },
      review: { channel: "C123", text: "Renewal approved" },
      preparedBy: "user-a",
      preparedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
    };
    const proposal = {
      id: "wcp-outcome",
      action_type: "workbench.capability.slack.message.send",
      status: "pending",
      parameters: JSON.stringify({
        execution,
        signature: await __test__.planSignature("nango-secret", execution),
      }),
    };
    const { db, calls } = createDb({ proposal, integrations: integrations() });
    proxy.mockResolvedValue({ channel: "C123", ts: "1710000000.0001" });

    const response = await routeWorkbenchCapabilityRequest(
      new Request("https://app.spineworkspace.com/api/v1/workbench/capability-plans/wcp-outcome/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmation: "approve" }),
      }),
      { DB: db as any, NANGO_SECRET_KEY: "nango-secret" },
      actor
    );

    expect(response?.status).toBe(200);
    const outcomeInsert = calls.find((call) => call.sql.includes("INSERT INTO outcome_events"));
    expect(outcomeInsert).toBeDefined();
    const binds = outcomeInsert!.binds;
    expect(binds[1]).toBe("wcp-outcome"); // package_id = the approved plan
    expect(binds[2]).toBe("success"); // provider acknowledgement only
    const evidence = JSON.parse(binds[3] as string) as Record<string, any>;
    expect(evidence.expected_effect).toMatchObject({
      capability_id: "slack.message.send",
      provider: "slack",
      provider_config_key: "slack",
      endpoint: "/api/chat.postMessage",
      entity_id: "spine-acme",
    });
    expect(evidence.expected_effect).not.toHaveProperty("data");
    expect(evidence.result_reference).toEqual({
      channel: "C123",
      timestamp: "1710000000.0001",
    });
    expect(binds[4]).toBe("workbench_capability");
    expect(String(binds[5])).toMatch(/^capability-execution:war_/);
    // verified_at is bound as SQL-literal NULL — ack is not verification.
    expect(binds).toHaveLength(8);
    expect(outcomeInsert!.sql).toContain(", NULL)");
  });

  it("records a failure outcome when provider execution fails", async () => {
    const execution = {
      version: "workbench-capability-plan.v1" as const,
      capabilityId: "slack.message.send",
      runtimeManifestVersion: bootstrapManifestVersion(),
      adapter: "nango" as const,
      provider: "slack",
      providerConfigKey: "slack",
      connectionId: "tenant-a:slack",
      activeContext: {
        contextId: "account:spine-acme",
        route: "/app/work",
        viewId: "work",
        entityType: "account",
        entityId: "spine-acme",
        eventId: "evt-1",
      },
      request: {
        method: "POST" as const,
        endpoint: "/api/chat.postMessage",
        data: { channel: "C123", text: "Will fail" },
      },
      review: { channel: "C123", text: "Will fail" },
      preparedBy: "user-a",
      preparedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
    };
    const proposal = {
      id: "wcp-fail",
      action_type: "workbench.capability.slack.message.send",
      status: "pending",
      parameters: JSON.stringify({
        execution,
        signature: await __test__.planSignature("nango-secret", execution),
      }),
    };
    const { db, calls } = createDb({ proposal, integrations: integrations() });
    proxy.mockRejectedValue(new Error("upstream 500"));

    const response = await routeWorkbenchCapabilityRequest(
      new Request("https://app.spineworkspace.com/api/v1/workbench/capability-plans/wcp-fail/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmation: "approve" }),
      }),
      { DB: db as any, NANGO_SECRET_KEY: "nango-secret" },
      actor
    );

    expect(response?.status).toBe(502);
    const outcomeInsert = calls.find((call) => call.sql.includes("INSERT INTO outcome_events"));
    expect(outcomeInsert).toBeDefined();
    const binds = outcomeInsert!.binds;
    expect(binds[1]).toBe("wcp-fail");
    expect(binds[2]).toBe("failure");
    const evidence = JSON.parse(binds[3] as string) as Record<string, any>;
    expect(evidence.error_class).toBe("provider_execution_failed");
    expect(evidence.result_reference).toBeNull();
    // The provider response body is never persisted into evidence.
    expect(binds[3] as string).not.toContain("upstream 500");
    expect(binds).toHaveLength(8);
  });

  it("does not execute a signed plan when its configured connection is no longer active", async () => {
    const execution = {
      version: "workbench-capability-plan.v1" as const,
      capabilityId: "slack.message.send",
      runtimeManifestVersion: bootstrapManifestVersion(),
      adapter: "nango" as const,
      provider: "slack",
      providerConfigKey: "slack",
      connectionId: "tenant-a:slack",
      activeContext: {
        contextId: "context-1",
        route: "/app/work",
        viewId: "work",
        eventId: "evt-1",
      },
      request: {
        method: "POST" as const,
        endpoint: "/api/chat.postMessage",
        data: { channel: "C123", text: "Do not send after revocation" },
      },
      review: { channel: "C123", text: "Do not send after revocation" },
      preparedBy: "user-a",
      preparedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
    };
    const inactiveIntegrations = integrations().map((integration) =>
      integration.provider_config_key === "slack"
        ? { ...integration, status: "revoked" }
        : integration
    );
    const proposal = {
      id: "wcp-revoked",
      action_type: "workbench.capability.slack.message.send",
      status: "pending",
      parameters: JSON.stringify({
        execution,
        signature: await __test__.planSignature("nango-secret", execution),
      }),
    };
    const { db } = createDb({ proposal, integrations: inactiveIntegrations });

    const response = await routeWorkbenchCapabilityRequest(
      new Request(
        "https://app.spineworkspace.com/api/v1/workbench/capability-plans/wcp-revoked/approve",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ confirmation: "approve" }),
        }
      ),
      { DB: db as any, NANGO_SECRET_KEY: "nango-secret" },
      actor
    );
    const body = (await response?.json()) as any;

    expect(response?.status).toBe(409);
    expect(body.error).toBe("activated_route_unavailable");
    expect(proxy).not.toHaveBeenCalled();
  });

  it("fails closed when a stored plan has been modified", async () => {
    const execution = {
      version: "workbench-capability-plan.v1" as const,
      capabilityId: "slack.message.send",
      runtimeManifestVersion: bootstrapManifestVersion(),
      adapter: "nango" as const,
      provider: "slack",
      providerConfigKey: "slack",
      connectionId: "tenant-a:slack",
      activeContext: {
        contextId: "context-1",
        route: "/app/work",
        viewId: "work",
        eventId: "evt-1",
      },
      request: {
        method: "POST" as const,
        endpoint: "/api/chat.postMessage",
        data: { channel: "C123", text: "Changed after review" },
      },
      review: { channel: "C123", text: "Changed after review" },
      preparedBy: "user-a",
      preparedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
    };
    const proposal = {
      id: "wcp-2",
      action_type: "workbench.capability.slack.message.send",
      status: "pending",
      parameters: JSON.stringify({ execution, signature: "not-the-real-signature" }),
    };
    const { db } = createDb({ proposal, integrations: integrations() });

    const response = await routeWorkbenchCapabilityRequest(
      new Request("https://app.spineworkspace.com/api/v1/workbench/capability-plans/wcp-2/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmation: "approve" }),
      }),
      { DB: db as any, NANGO_SECRET_KEY: "nango-secret" },
      actor
    );
    const body = (await response?.json()) as any;

    expect(response?.status).toBe(409);
    expect(body.error).toBe("plan_integrity_failed");
    expect(proxy).not.toHaveBeenCalled();
  });

  it("does not let an unrelated member approve another human's plan", async () => {
    const execution = {
      version: "workbench-capability-plan.v1" as const,
      capabilityId: "slack.message.send",
      runtimeManifestVersion: bootstrapManifestVersion(),
      adapter: "nango" as const,
      provider: "slack",
      providerConfigKey: "slack",
      connectionId: "tenant-a:slack",
      activeContext: {
        contextId: "context-1",
        route: "/app/work",
        viewId: "work",
        eventId: "evt-1",
      },
      request: {
        method: "POST" as const,
        endpoint: "/api/chat.postMessage",
        data: { channel: "C123", text: "A manager must approve this" },
      },
      review: { channel: "C123", text: "A manager must approve this" },
      preparedBy: "user-b",
      preparedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
    };
    const proposal = {
      id: "wcp-3",
      action_type: "workbench.capability.slack.message.send",
      status: "pending",
      parameters: JSON.stringify({
        execution,
        signature: await __test__.planSignature("nango-secret", execution),
      }),
    };
    const { db } = createDb({ proposal, integrations: integrations() });

    const response = await routeWorkbenchCapabilityRequest(
      new Request("https://app.spineworkspace.com/api/v1/workbench/capability-plans/wcp-3/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmation: "approve" }),
      }),
      { DB: db as any, NANGO_SECRET_KEY: "nango-secret" },
      actor
    );
    const body = (await response?.json()) as any;

    expect(response?.status).toBe(403);
    expect(body.error).toBe("approval_not_authorized");
    expect(proxy).not.toHaveBeenCalled();
  });

  it("requires an explicit approval confirmation before reading or executing a plan", async () => {
    const { db } = createDb();

    const response = await routeWorkbenchCapabilityRequest(
      new Request("https://app.spineworkspace.com/api/v1/workbench/capability-plans/wcp-4/approve", {
        method: "POST",
      }),
      { DB: db as any, NANGO_SECRET_KEY: "nango-secret" },
      actor
    );
    const body = (await response?.json()) as any;

    expect(response?.status).toBe(400);
    expect(body.error).toBe("approval_confirmation_required");
    expect(proxy).not.toHaveBeenCalled();
  });
});
