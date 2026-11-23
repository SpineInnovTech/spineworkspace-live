import { readFileSync } from "node:fs";
import { URL as NodeURL } from "node:url";
import { DatabaseSync } from "node:sqlite";
import { afterEach, describe, expect, it } from "vitest";
import {
  COMPOSIO_PROVIDER_PATH,
  MANAGED_PROVIDER_PATH,
  composioUserId,
  routeManagedProviders,
  type ManagedPlane,
} from "./managed-provider-connections";
import { routeManagedConnectionIntents } from "./managed-connection-intents";

const databases: DatabaseSync[] = [];
afterEach(() => databases.splice(0).forEach((db) => db.close()));

function fixture() {
  const raw = new DatabaseSync(":memory:");
  databases.push(raw);
  raw.exec(`CREATE TABLE tenant_users(id TEXT PRIMARY KEY,principal_id TEXT,tenant_id TEXT,role TEXT,status TEXT);
    CREATE TABLE workspaces(id TEXT PRIMARY KEY,tenant_id TEXT);
    INSERT INTO tenant_users VALUES('membership-a','person-a','tenant-a','member','active'),('membership-b','person-b','tenant-a','member','active');
    INSERT INTO workspaces VALUES('workspace-a','tenant-a'),('workspace-c','tenant-a');`);
  for (const file of ["031_managed_connection_intents.sql", "038_managed_connection_authorizations.sql"])
    raw.exec(readFileSync(new NodeURL(`../../../sql-migrations/d1/${file}`, import.meta.url), "utf8"));
  const db = {
    prepare(query: string) {
      return {
        bind(...values: (string | number | null)[]) {
          return {
            first: async () => raw.prepare(query).get(...values) ?? null,
            all: async () => ({ success: true, results: raw.prepare(query).all(...values) }),
            run: async () => ({ meta: { changes: Number(raw.prepare(query).run(...values).changes) } }),
          };
        },
      };
    },
  } as unknown as D1Database;
  const actor = { actorType: "human" as const, tenantId: "tenant-a", workspaceId: "workspace-a", actorId: "person-a" };
  const calls: Array<{ path: string; body: Record<string, unknown> }> = [];
  let redirectUrl = "https://connect.composio.dev/link/lt_1";
  let revokeReply: (() => Response) | null = null;
  const composioVersion = `composio-personal-v1:${"c".repeat(64)}`;
  const nangoVersion = `nango-personal-v1:${"a".repeat(64)}`;
  const config = {
    environment: "development",
    secret: "gateway-private",
    connector: {
      async fetch(request: Request) {
        const path = new URL(request.url).pathname;
        const body = (await request.json()) as Record<string, unknown>;
        calls.push({ path, body });
        const plane = path.split("/")[2];
        const version = plane === "composio" ? composioVersion : nangoVersion;
        const action = path.split("/").pop();
        if (action === "catalog")
          return Response.json({
            providers: (body.providers as string[]).map((id) => ({ id, configurationVersion: version })),
          });
        if (action === "authorize")
          return Response.json(
            plane === "composio"
              ? { redirectUrl, expiresAt: "2099-01-01T00:00:00Z", configurationVersion: version }
              : { token: "nango-token", expiresAt: "2099-01-01T00:00:00Z", configurationVersion: version }
          );
        if (action === "revoke")
          return revokeReply
            ? revokeReply()
            : Response.json({ state: "not_connected", revoked: 1, upstreamRevocation: "requested", revokeJobIds: ["rj_1"], configurationVersion: version });
        return Response.json({ state: "authorized", configurationVersion: version });
      },
    },
  };
  const call = (
    plane: ManagedPlane,
    suffix = "",
    options: { method?: string; body?: unknown; authority?: typeof actor } = {}
  ) =>
    routeManagedProviders(
      new Request(`https://gateway.test${plane === "composio" ? COMPOSIO_PROVIDER_PATH : MANAGED_PROVIDER_PATH}${suffix}`, {
        method: options.method ?? "GET",
        headers: { "content-type": "application/json" },
        ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
      }),
      db,
      options.authority ?? actor,
      config,
      plane
    );
  return {
    raw,
    db,
    actor,
    calls,
    call,
    setRedirect: (url: string) => (redirectUrl = url),
    setRevokeReply: (reply: (() => Response) | null) => (revokeReply = reply),
  };
}

describe("Composio managed plane", () => {
  it("stores a composio intent and hands back only a Connect Link", async () => {
    const f = fixture();
    const response = await f.call("composio", "/google_calendar/authorize", { method: "POST", body: {} });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      redirectUrl: "https://connect.composio.dev/link/lt_1",
      expiresAt: "2099-01-01T00:00:00Z",
    });
    expect(f.raw.prepare("SELECT provider_key, owner_actor_id FROM managed_connection_intents").get()).toEqual({
      provider_key: "composio:google_calendar",
      owner_actor_id: "person-a",
    });
    const authorize = f.calls.find((c) => c.path.endsWith("/authorize"))!;
    expect(authorize.path).toBe("/internal/composio/managed/authorize");
    expect(authorize.body.user).toBe(await composioUserId("development", f.actor));
    expect(authorize.body).not.toHaveProperty("subject");
    expect(JSON.stringify(authorize.body)).not.toMatch(/tenant-a|workspace-a|person-a/);
  });

  it("derives one stable pseudonymous user per environment, tenant, workspace and person", async () => {
    const f = fixture();
    const a = await composioUserId("development", f.actor);
    expect(a).toMatch(/^sw1_[a-f0-9]{40}$/);
    expect(await composioUserId("development", f.actor)).toBe(a);
    expect(await composioUserId("production", f.actor)).not.toBe(a);
    expect(await composioUserId("development", { ...f.actor, workspaceId: "workspace-c" })).not.toBe(a);
    expect(await composioUserId("development", { ...f.actor, actorId: "person-b" })).not.toBe(a);
  });

  it("keeps the Nango and Composio planes apart in one intent table", async () => {
    const f = fixture();
    await f.call("composio", "/github/authorize", { method: "POST", body: {} });
    await f.call("nango", "/github/authorize", { method: "POST", body: {} });
    const composio = (await (await f.call("composio")).json()) as { accounts: Record<string, unknown>[] };
    const nango = (await (await f.call("nango")).json()) as { accounts: Record<string, unknown>[] };
    expect(composio.accounts.map((a) => [a.providerId, a.broker, a.state])).toEqual([["github", "composio", "authorized"]]);
    expect(nango.accounts.map((a) => [a.providerId, a.broker])).toEqual([["github", "nango"]]);
    expect(f.calls.filter((c) => c.path === "/internal/composio/managed/status")).toHaveLength(1);
  });

  it("keeps Composio intents off the legacy unversioned mutation route", async () => {
    const f = fixture();
    await f.call("composio", "/github/authorize", { method: "POST", body: {} });
    const row = f.raw.prepare("SELECT id, enabled, version FROM managed_connection_intents").get() as { id: string; enabled: number; version: number };
    const legacy = await routeManagedConnectionIntents(
      new Request(`https://gateway.test/api/v1/managed-connection-intents/${row.id}/disable`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: "{}",
      }),
      f.db,
      f.actor
    );
    expect(legacy.status).toBe(409);
    expect(await legacy.json()).toEqual({ error: "personal_provider_route_required" });
    expect(f.raw.prepare("SELECT enabled, version FROM managed_connection_intents").get()).toEqual({ enabled: row.enabled, version: row.version });
  });

  it("revokes the grant at the broker first, then retires the intent", async () => {
    const f = fixture();
    await f.call("composio", "/github/authorize", { method: "POST", body: {} });
    const before = f.raw.prepare("SELECT enabled, version FROM managed_connection_intents").get() as { enabled: number; version: number };
    const response = await f.call("composio", "/github/revoke", { method: "POST", body: { version: before.version } });
    expect(response.status).toBe(200);
    const body = (await response.json()) as { state: string; revoked: number; upstreamRevocation: unknown; account: { state: string } };
    expect(body.state).toBe("revoked");
    expect(body.revoked).toBe(1);
    expect(body.upstreamRevocation).toEqual({ state: "requested", jobIds: ["rj_1"] });
    expect(body.account.state).toBe("disabled");
    expect(f.raw.prepare("SELECT enabled, version FROM managed_connection_intents").get()).toEqual({ enabled: 0, version: before.version + 1 });
    const revoke = f.calls.find((c) => c.path === "/internal/composio/managed/revoke")!;
    expect(revoke.body.user).toBe(await composioUserId("development", f.actor));
    expect(JSON.stringify(revoke.body)).not.toMatch(/tenant-a|workspace-a|person-a/);
  });

  it("keeps the intent enabled when the broker cannot confirm the revocation", async () => {
    const f = fixture();
    await f.call("composio", "/github/authorize", { method: "POST", body: {} });
    const before = f.raw.prepare("SELECT enabled, version FROM managed_connection_intents").get() as { enabled: number; version: number };
    f.setRevokeReply(() => Response.json({ error: "revocation_unconfirmed" }, { status: 502 }));
    const response = await f.call("composio", "/github/revoke", { method: "POST", body: { version: before.version } });
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: "revocation_unconfirmed" });
    expect(f.raw.prepare("SELECT enabled, version FROM managed_connection_intents").get()).toEqual(before);
  });

  it("blocks a new Connect authorization while a revocation is in flight", async () => {
    const f = fixture();
    await f.call("composio", "/github/authorize", { method: "POST", body: {} });
    const { version } = f.raw.prepare("SELECT version FROM managed_connection_intents").get() as { version: number };
    // A completed revocation releases its claim, so Connect works again afterwards.
    expect((await f.call("composio", "/github/revoke", { method: "POST", body: { version } })).status).toBe(200);
    expect((await f.call("composio", "/github/authorize", { method: "POST", body: {} })).status).toBe(200);
    // A revocation claim still held (as while the broker is deleting) blocks Connect at any
    // intent version, and a second revocation. Other issuance windows are expired here so only
    // the revocation claim can be what refuses.
    f.raw.prepare(
      "INSERT OR REPLACE INTO managed_connection_authorizations (intent_id,intent_version,tenant_id,workspace_id,owner_actor_id,claim_id,state,expires_at,created_at,updated_at) SELECT id,0,tenant_id,workspace_id,owner_actor_id,'held','issuing','2099-01-01T00:00:00.000Z','x','x' FROM managed_connection_intents"
    ).run();
    f.raw.prepare("UPDATE managed_connection_authorizations SET expires_at='2000-01-01T00:00:00.000Z' WHERE intent_version<>0").run();
    const blocked = await f.call("composio", "/github/authorize", { method: "POST", body: {} });
    expect(blocked.status).toBe(409);
    expect(((await blocked.json()) as { error: string }).error).toBe("connection_authorization_in_progress");
    const current = f.raw.prepare("SELECT version FROM managed_connection_intents").get() as { version: number };
    const second = await f.call("composio", "/github/revoke", { method: "POST", body: { version: current.version } });
    expect(second.status).toBe(409);
    expect(await second.json()).toEqual({ error: "revocation_in_progress" });
  });

  it("refuses revocation for a stale version, a missing intent, a non-member and the Nango plane", async () => {
    const f = fixture();
    await f.call("composio", "/github/authorize", { method: "POST", body: {} });
    const { version } = f.raw.prepare("SELECT version FROM managed_connection_intents").get() as { version: number };
    expect((await f.call("composio", "/github/revoke", { method: "POST", body: { version: version + 5 } })).status).toBe(409);
    expect((await f.call("composio", "/slack/revoke", { method: "POST", body: { version: 1 } })).status).toBe(404);
    const outsider = { ...f.actor, actorId: "person-z" };
    expect((await f.call("composio", "/github/revoke", { method: "POST", body: { version }, authority: outsider })).status).toBe(403);
    expect((await f.call("composio", "/github/revoke", { method: "GET" })).status).toBe(405);
    const nango = await f.call("nango", "/github/revoke", { method: "POST", body: { version: 1 } });
    expect(nango.status).toBe(409);
    expect(await nango.json()).toEqual({ error: "revocation_not_supported" });
    expect(f.calls.filter((c) => c.path.endsWith("/revoke"))).toHaveLength(0);
  });

  it("refuses a non-HTTPS Connect Link, a malformed slug and a non-member", async () => {
    const f = fixture();
    f.setRedirect("http://phish.example/link");
    expect((await f.call("composio", "/github/authorize", { method: "POST", body: {} })).status).toBe(502);
    expect((await f.call("composio", "/google-calendar/authorize", { method: "POST", body: {} })).status).toBe(409);
    const outsider = { ...f.actor, actorId: "person-z" };
    expect((await f.call("composio", "/github/authorize", { method: "POST", body: {}, authority: outsider })).status).toBe(403);
  });
});
