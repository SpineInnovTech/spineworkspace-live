/**
 * Connector marketplace connection lifecycle — integration tests.
 *
 * These run the real worker against a real D1 (SQLite via Miniflare), so the
 * assertions are about durable rows and derived facts, not mocks. A passing
 * test here means connect and revoke actually changed stored state.
 */

import { Miniflare } from "miniflare";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import worker from "./index";
import { ensureConnectionSchema } from "./connections";

let mf: Miniflare;
let db: D1Database;

const TENANT_A = "tenant-alpha";
const TENANT_B = "tenant-beta";
const ACTOR = "actor-owner-1";

const ctx = {
  waitUntil: () => undefined,
  passThroughOnException: () => undefined,
} as unknown as ExecutionContext;

function call(
  path: string,
  init: {
    method?: string;
    tenant?: string | null;
    actor?: string | null;
    body?: unknown;
  } = {}
): Promise<Response> {
  const headers: Record<string, string> = { "content-type": "application/json" };
  const tenant = init.tenant === undefined ? TENANT_A : init.tenant;
  const actor = init.actor === undefined ? ACTOR : init.actor;
  if (tenant) headers["x-tenant-id"] = tenant;
  if (actor) headers["x-actor-id"] = actor;

  return worker.fetch!(
    new Request(`https://marketplace.internal${path}`, {
      method: init.method ?? "GET",
      headers,
      ...(init.body === undefined ? {} : { body: JSON.stringify(init.body) }),
    }),
    { DB: db } as never,
    ctx
  );
}

function connectBody(overrides: Record<string, unknown> = {}) {
  return {
    provider: "hubspot",
    kind: "managed",
    displayName: "HubSpot Production",
    workspaceId: "workspace-1",
    transport: "native_oauth",
    requestedScopes: ["crm.objects.contacts.read", "crm.objects.deals.write"],
    grantedScopes: ["crm.objects.contacts.read"],
    consent: { consentedBy: ACTOR, policyVersion: "2026-11-01" },
    credentialRef: "custody://provider/hubspot/ref-1",
    provenance: { source: "marketplace", installationId: "installation-1" },
    capabilities: [
      {
        capabilityId: "crm.contact.read",
        operation: "contacts.list",
        riskClass: "read",
        requiresApproval: false,
        enabled: true,
      },
    ],
    authorizedConsumers: [
      { kind: "host", ref: "spineworkspace-web", label: "SpineWorkspace Web" },
    ],
    ...overrides,
  };
}

beforeAll(async () => {
  mf = new Miniflare({
    modules: true,
    script: "export default { fetch() { return new Response('ok') } }",
    compatibilityDate: "2026-04-01",
    d1Databases: { DB: "connector-marketplace-test" },
  });
  db = (await mf.getD1Database("DB")) as unknown as D1Database;
  await ensureConnectionSchema(db);
}, 60_000);

afterAll(async () => {
  await mf?.dispose();
});

describe("connect", () => {
  it("creates a durable connection whose facts are derived, not assumed", async () => {
    const res = await call("/api/v1/marketplace/connections", {
      method: "POST",
      body: connectBody(),
    });
    expect(res.status).toBe(201);

    const { data, idempotent } = (await res.json()) as any;
    expect(idempotent).toBe(false);
    expect(data.connectionId).toMatch(/^cnn_/);
    expect(data.tenantId).toBe(TENANT_A);
    expect(data.owner.actorId).toBe(ACTOR);
    expect(data.provenance.source).toBe("marketplace");
    expect(data.provenance.installationId).toBe("installation-1");

    // connected: an active authorization exists
    expect(data.facts.connected.state).toBe("yes");
    // executable: one enabled capability route resolves through it
    expect(data.facts.executable.state).toBe("yes");
    // ingestible: the granted read scope permits ingestion
    expect(data.facts.ingestible.state).toBe("yes");
    // persistent: no independent readback yet — unverified, not "yes"
    expect(data.facts.persistent.state).toBe("unknown");
    expect(data.facts.persistent.reason).toContain("unverified");

    // The credential is a custody pointer, never a token.
    expect(data.credentialRef).toBe("custody://provider/hubspot/ref-1");

    // Durable rows exist, not just a response body.
    const grantCount = await db
      .prepare("SELECT COUNT(*) AS n FROM connector_grants WHERE connection_id = ?")
      .bind(data.connectionId)
      .first<{ n: number }>();
    expect(grantCount?.n).toBe(1);

    const routeCount = await db
      .prepare(
        "SELECT COUNT(*) AS n FROM connector_capability_routes WHERE connection_id = ? AND enabled = 1"
      )
      .bind(data.connectionId)
      .first<{ n: number }>();
    expect(routeCount?.n).toBe(1);
  });

  it("is idempotent on (tenant, provider, displayName)", async () => {
    const first = await call("/api/v1/marketplace/connections", {
      method: "POST",
      body: connectBody({ displayName: "Idempotent Connector" }),
    });
    const firstBody = (await first.json()) as any;

    const second = await call("/api/v1/marketplace/connections", {
      method: "POST",
      body: connectBody({ displayName: "Idempotent Connector" }),
    });
    const secondBody = (await second.json()) as any;

    expect(second.status).toBe(200);
    expect(secondBody.idempotent).toBe(true);
    expect(secondBody.data.connectionId).toBe(firstBody.data.connectionId);
  });

  it("reports connected-but-not-executable when no capability route exists", async () => {
    const res = await call("/api/v1/marketplace/connections", {
      method: "POST",
      body: connectBody({
        provider: "notion",
        displayName: "Notion (no routes)",
        capabilities: [],
      }),
    });
    expect(res.status).toBe(201);

    const { data } = (await res.json()) as any;
    expect(data.facts.connected.state).toBe("yes");
    expect(data.facts.executable.state).toBe("no");
    expect(data.facts.executable.reason).toContain("installation is not execution authority");
    expect(data.capabilityRoutes).toHaveLength(0);
  });

  it("rejects a connect with no verified actor", async () => {
    const res = await call("/api/v1/marketplace/connections", {
      method: "POST",
      actor: null,
      body: connectBody({ displayName: "No Actor" }),
    });
    expect(res.status).toBe(401);
  });

  it("rejects a connect with no tenant", async () => {
    const res = await call("/api/v1/marketplace/connections", {
      method: "POST",
      tenant: null,
      body: connectBody({ displayName: "No Tenant" }),
    });
    expect(res.status).toBe(400);
  });
});

describe("revoke", () => {
  it("withdraws authorization, disables capability routes, and queues a projection invalidation", async () => {
    const created = await call("/api/v1/marketplace/connections", {
      method: "POST",
      body: connectBody({ provider: "salesforce", displayName: "Salesforce Revoke Case" }),
    });
    const { data: connection } = (await created.json()) as any;
    expect(connection.facts.executable.state).toBe("yes");

    const revoked = await call(
      `/api/v1/marketplace/connections/${connection.connectionId}/revoke`,
      { method: "POST", body: { reason: "Customer disconnected the integration" } }
    );
    expect(revoked.status).toBe(200);

    const { data: after } = (await revoked.json()) as any;
    expect(after.authorizationStatus).toBe("revoked");
    expect(after.revokedBy).toBe(ACTOR);
    expect(after.revokeReason).toBe("Customer disconnected the integration");
    expect(after.facts.connected.state).toBe("no");
    expect(after.facts.executable.state).toBe("unknown");
    expect(after.grants.every((g: any) => g.status === "revoked")).toBe(true);
    expect(after.consumers.every((c: any) => c.status === "revoked")).toBe(true);
    expect(after.capabilityRoutes.every((r: any) => r.enabled === false)).toBe(true);

    // Capability state actually changed in storage.
    const enabledRoutes = await db
      .prepare(
        "SELECT COUNT(*) AS n FROM connector_capability_routes WHERE connection_id = ? AND enabled = 1"
      )
      .bind(connection.connectionId)
      .first<{ n: number }>();
    expect(enabledRoutes?.n).toBe(0);

    // Projection state actually changed: a pending invalidation was queued.
    const invalidations = await db
      .prepare(
        `SELECT reason, status FROM connector_projection_invalidations
          WHERE connection_id = ? AND tenant_id = ?
          ORDER BY created_at ASC`
      )
      .bind(connection.connectionId, TENANT_A)
      .all<{ reason: string; status: string }>();
    const reasons = (invalidations.results ?? []).map((r) => r.reason);
    expect(reasons).toContain("connection.connected");
    expect(reasons).toContain("connection.revoked");
    expect((invalidations.results ?? []).every((r) => r.status === "pending")).toBe(true);

    // Audit trail records the revocation.
    const events = await call(
      `/api/v1/marketplace/connections/${connection.connectionId}/events`
    );
    const { data: eventRows } = (await events.json()) as any;
    const types = eventRows.map((e: any) => e.eventType);
    expect(types).toContain("connection.connected");
    expect(types).toContain("connection.revoked");
  });

  it("is idempotent on an already-revoked connection", async () => {
    const created = await call("/api/v1/marketplace/connections", {
      method: "POST",
      body: connectBody({ provider: "zendesk", displayName: "Zendesk Double Revoke" }),
    });
    const { data: connection } = (await created.json()) as any;

    await call(`/api/v1/marketplace/connections/${connection.connectionId}/revoke`, {
      method: "POST",
      body: { reason: "first" },
    });
    const second = await call(
      `/api/v1/marketplace/connections/${connection.connectionId}/revoke`,
      { method: "POST", body: { reason: "second" } }
    );
    expect(second.status).toBe(200);
    const { idempotent, data } = (await second.json()) as any;
    expect(idempotent).toBe(true);
    expect(data.revokeReason).toBe("first");
  });

  it("refuses to authorize a consumer on a revoked connection", async () => {
    const created = await call("/api/v1/marketplace/connections", {
      method: "POST",
      body: connectBody({ provider: "slack", displayName: "Slack Revoked Consumer" }),
    });
    const { data: connection } = (await created.json()) as any;
    await call(`/api/v1/marketplace/connections/${connection.connectionId}/revoke`, {
      method: "POST",
      body: { reason: "closed" },
    });

    const res = await call(
      `/api/v1/marketplace/connections/${connection.connectionId}/consumers`,
      { method: "POST", body: { kind: "agent", ref: "agent-1", label: "Agent One" } }
    );
    expect(res.status).toBe(409);
  });
});

describe("tenant isolation", () => {
  it("hides another tenant's connection from reads, lists, and revocation", async () => {
    const created = await call("/api/v1/marketplace/connections", {
      method: "POST",
      body: connectBody({ provider: "github", displayName: "GitHub Tenant A Only" }),
    });
    const { data: connection } = (await created.json()) as any;

    // Tenant B cannot read it.
    const read = await call(`/api/v1/marketplace/connections/${connection.connectionId}`, {
      tenant: TENANT_B,
    });
    expect(read.status).toBe(404);

    // Tenant B cannot see it in a list.
    const list = await call("/api/v1/marketplace/connections", { tenant: TENANT_B });
    const { data: tenantBConnections } = (await list.json()) as any;
    expect(
      tenantBConnections.some((c: any) => c.connectionId === connection.connectionId)
    ).toBe(false);

    // Tenant B cannot revoke it.
    const revoke = await call(
      `/api/v1/marketplace/connections/${connection.connectionId}/revoke`,
      { method: "POST", tenant: TENANT_B, body: { reason: "cross-tenant attempt" } }
    );
    expect(revoke.status).toBe(404);

    // Tenant A's connection is untouched.
    const stillThere = await call(`/api/v1/marketplace/connections/${connection.connectionId}`);
    const { data: after } = (await stillThere.json()) as any;
    expect(after.authorizationStatus).toBe("active");
    expect(after.facts.connected.state).toBe("yes");
  });

  it("does not leak another tenant's projection invalidations", async () => {
    const res = await call("/api/v1/marketplace/projection-invalidations", {
      tenant: TENANT_B,
    });
    const { data } = (await res.json()) as any;
    expect(data.every((row: any) => row.tenantId === TENANT_B)).toBe(true);
  });
});

describe("persistence readback", () => {
  it("only reports persistent after an independent readback", async () => {
    const created = await call("/api/v1/marketplace/connections", {
      method: "POST",
      body: connectBody({ provider: "stripe", displayName: "Stripe Readback Case" }),
    });
    const { data: connection } = (await created.json()) as any;
    expect(connection.facts.persistent.state).toBe("unknown");

    const readback = await call(
      `/api/v1/marketplace/connections/${connection.connectionId}/readback`,
      {
        method: "POST",
        body: {
          verifiedAt: "2026-11-05T09:00:00.000Z",
          recordCount: 42,
          source: "spine-store.readback",
        },
      }
    );
    expect(readback.status).toBe(200);
    const { data: after } = (await readback.json()) as any;
    expect(after.facts.persistent.state).toBe("yes");
    expect(after.facts.persistent.reason).toContain("42");
    expect(after.facts.persistent.evidence?.source).toBe("spine-store.readback");
  });

  it("reports persistent=no when readback finds no landed records", async () => {
    const created = await call("/api/v1/marketplace/connections", {
      method: "POST",
      body: connectBody({ provider: "xero", displayName: "Xero Empty Readback" }),
    });
    const { data: connection } = (await created.json()) as any;

    const readback = await call(
      `/api/v1/marketplace/connections/${connection.connectionId}/readback`,
      {
        method: "POST",
        body: {
          verifiedAt: "2026-11-05T09:00:00.000Z",
          recordCount: 0,
          source: "spine-store.readback",
        },
      }
    );
    const { data: after } = (await readback.json()) as any;
    expect(after.facts.persistent.state).toBe("no");
  });
});
