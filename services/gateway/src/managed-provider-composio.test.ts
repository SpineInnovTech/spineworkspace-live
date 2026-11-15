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
  return { raw, db, actor, calls, call, setRedirect: (url: string) => (redirectUrl = url) };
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

  it("refuses a non-HTTPS Connect Link, a malformed slug and a non-member", async () => {
    const f = fixture();
    f.setRedirect("http://phish.example/link");
    expect((await f.call("composio", "/github/authorize", { method: "POST", body: {} })).status).toBe(502);
    expect((await f.call("composio", "/google-calendar/authorize", { method: "POST", body: {} })).status).toBe(409);
    const outsider = { ...f.actor, actorId: "person-z" };
    expect((await f.call("composio", "/github/authorize", { method: "POST", body: {}, authority: outsider })).status).toBe(403);
  });
});
