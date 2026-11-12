/**
 * End-to-end contract: the real runner and GitHub installation extractor
 * against the real Gateway service surface (Vercel OIDC verification, binding
 * authority, leases and Pipeline intake) on the actual D1 migration. Only the
 * network edges are fakes: GitHub's API, Vercel Connect and the Pipeline queue.
 */
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { URL as NodeURL } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import { readGitHubInstallationPage } from "../../../packages/connectors/src/project-management/github-installation-sync";
import type { PipelineQueueMessage } from "@spineworkspace/types";
import {
  organizationInstallationConfig,
  routeConnectService,
  routeOrganizationInstallations,
  syncIntervalMs,
} from "./organization-installations";
import { clearVercelJwksCache, vercelOidcPolicy, verifyVercelServiceToken } from "./vercel-oidc";
import { runConnectSweep } from "../../../apps/vercel-connect/src/runner";

const ISSUER = "https://oidc.vercel.com/example-team";
const AUDIENCE = "https://gateway.example.test/internal/connect";
const SUBJECT = "owner:example-team:project:example-project:environment:production";
const POLICY = vercelOidcPolicy({
  VERCEL_OIDC_ISSUER: ISSUER, CONNECT_SERVICE_AUDIENCE: AUDIENCE, CONNECT_SERVICE_SUBJECTS: SUBJECT,
  VERCEL_CONNECT_PROJECT_ID: "prj_exampleProject01", VERCEL_CONNECT_OWNER_ID: "team_exampleTeam0001",
});
const CONFIG = organizationInstallationConfig({
  CONNECT_OPERATOR_TENANT_ID: "tenant-operator",
  CONNECT_GITHUB_CONNECTOR_UID: "github/example-connector",
  CONNECT_GITHUB_OPERATOR_INSTALLATION_ID: "424242",
});
const ADMIN = { actorType: "human" as const, actorId: "admin-a", tenantId: "tenant-operator", workspaceId: "workspace-a", role: "owner" };
const PROVIDER_TOKEN = "fixture-e2e-installation-token";

const databases: DatabaseSync[] = [];
afterEach(() => {
  for (const db of databases.splice(0)) db.close();
  clearVercelJwksCache();
});

const b64url = (value: Uint8Array | string) => Buffer.from(typeof value === "string" ? new TextEncoder().encode(value) : value).toString("base64url");

async function identity() {
  const pair = (await crypto.subtle.generateKey(
    { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" },
    true, ["sign", "verify"]
  )) as CryptoKeyPair;
  const jwk = await crypto.subtle.exportKey("jwk", pair.publicKey);
  const sign = async (overrides: Record<string, unknown> = {}) => {
    const now = Math.floor(Date.now() / 1000);
    const head = b64url(JSON.stringify({ alg: "RS256", kid: "k1" }));
    const body = b64url(JSON.stringify({
      iss: ISSUER, aud: AUDIENCE, sub: SUBJECT, iat: now, nbf: now, exp: now + 3600, environment: "production",
      project_id: "prj_exampleProject01", owner_id: "team_exampleTeam0001", ...overrides,
    }));
    const signature = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", pair.privateKey, new TextEncoder().encode(`${head}.${body}`));
    return `${head}.${body}.${b64url(new Uint8Array(signature))}`;
  };
  return { jwks: { keys: [{ ...jwk, kid: "k1", use: "sig" }] }, sign };
}

function database() {
  const raw = new DatabaseSync(":memory:");
  databases.push(raw);
  raw.exec("PRAGMA foreign_keys = ON");
  raw.exec(readFileSync(new NodeURL("../../../sql-migrations/d1/041_organization_installations.sql", import.meta.url), "utf8"));
  const db = {
    prepare(sql: string) {
      return {
        bind(...args: Array<string | number | null>) {
          return {
            async first() { return raw.prepare(sql).get(...args) ?? null; },
            async all() { return { success: true, results: raw.prepare(sql).all(...args) }; },
            async run() { return { success: true, meta: { changes: Number(raw.prepare(sql).run(...args).changes) } }; },
          };
        },
      };
    },
  } as unknown as D1Database;
  return { raw, db };
}

const repo = (id: number, name: string) => ({ id, name, full_name: `example-org/${name}`, owner: { login: "example-org" },
  updated_at: "2026-11-09T08:00:00Z", pushed_at: "2026-11-10T08:00:00Z", default_branch: "main", archived: false });

async function world() {
  const { raw, db } = database();
  const { jwks, sign } = await identity();
  let now = Date.parse("2026-11-12T10:00:00.000Z");
  const delivered: PipelineQueueMessage[] = [];
  const queue = { async sendBatch(items: Iterable<{ body: PipelineQueueMessage }>) { delivered.push(...[...items].map((item) => item.body)); } };
  let serviceToken = await sign();
  const providerAuthorizations: string[] = [];
  const github: Record<string, unknown> = {
    "/installation/repositories?per_page=100&page=1": { total_count: 2, repositories: [repo(1, "alpha"), repo(2, "beta")] },
    "/repos/example-org/alpha/issues?state=all&per_page=100&page=1": [
      { id: 11, number: 1, title: "Fix login", state: "open", updated_at: "2026-11-11T09:00:00Z", labels: [] },
      { id: 12, number: 2, title: "A PR", state: "open", pull_request: { url: "x" }, updated_at: "2026-11-11T09:00:00Z" },
    ],
    "/repos/example-org/beta/issues?state=all&per_page=100&page=1": [],
    "/repos/example-org/alpha/pulls?state=all&per_page=100&page=1": [
      { id: 21, number: 2, title: "A PR", state: "open", draft: false, merged_at: null, updated_at: "2026-11-11T10:00:00Z", base: { ref: "main" }, head: { ref: "f" } },
    ],
    "/repos/example-org/beta/pulls?state=all&per_page=100&page=1": [],
  };
  const fetchImpl = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(input));
    if (url.origin === "https://api.github.com") {
      providerAuthorizations.push(new Headers(init?.headers).get("authorization") ?? "");
      const body = github[`${url.pathname}${url.search}`];
      return body === undefined ? new Response("missing", { status: 404 }) : Response.json(body);
    }
    if (url.toString() === `${ISSUER}/.well-known/jwks`) return Response.json(jwks);
    if (url.origin === "https://gateway.example.test") {
      // Mirrors services/gateway/src/index.ts: verify the service identity, then route.
      const request = new Request(url, init);
      const verified = await verifyVercelServiceToken(request.headers.get("authorization"), POLICY, { fetch: fetchImpl });
      if (!verified.ok) return Response.json({ error: verified.code }, { status: verified.status });
      return routeConnectService(request, {
        db, queue: queue as unknown as Pick<Queue, "sendBatch">,
        syncIntervalMs: syncIntervalMs({ CONNECT_SYNC_INTERVAL_MINUTES: "360" }), now: () => now,
      });
    }
    return new Response("unexpected", { status: 599 });
  }) as typeof fetch;
  const admin = (path: string, method = "GET", body?: unknown) => routeOrganizationInstallations(
    new Request(`https://gateway.example.test/api/v1/organization-installations${path}`, {
      method, ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    }), db, ADMIN, CONFIG, { now: () => now });
  const sweep = () => runConnectSweep({
    gateway: new URL("https://gateway.example.test/"),
    serviceToken: async () => serviceToken,
    providerToken: async () => ({ token: PROVIDER_TOKEN, installationId: "424242" }),
    forgetProviderToken: () => {},
    readPage: (input) => readGitHubInstallationPage({ ...input, fetch: fetchImpl }),
    fetch: fetchImpl,
    now: () => now,
    budgetMs: 60_000,
  });
  return {
    raw, delivered, admin, sweep, providerAuthorizations,
    advance: (ms: number) => { now += ms; },
    useServiceToken: async (overrides: Record<string, unknown>) => { serviceToken = await sign(overrides); },
  };
}

describe("organization installation sweep, end to end", () => {
  it("binds, sweeps the installation into scoped Pipeline intake and completes", async () => {
    const w = await world();
    const bound = await w.admin("", "POST", { providerKey: "github" });
    expect(bound.status).toBe(201);
    const { installation } = (await bound.json()) as { installation: { id: string } };

    const summary = await w.sweep();
    expect(summary.jobs).toEqual([{ installationRef: installation.id, outcome: "completed", pages: 5, records: 4 }]);
    expect(w.delivered.map((message) => [message.payload._entity_type, message.payload._source_id]))
      .toEqual([["repository", "1"], ["repository", "2"], ["task", "11"], ["pull_request", "21"]]);
    for (const message of w.delivered) {
      expect(message).toMatchObject({
        source: "github", source_type: "connector_sync", tenant_id: "tenant-operator",
        metadata: { workspace_id: "workspace-a", binding_id: installation.id,
          identity: { tenant_id: "tenant-operator", provider: "github", provider_account_id: "424242" } },
      });
    }
    expect(JSON.stringify(w.delivered)).not.toContain(PROVIDER_TOKEN);
    expect(w.providerAuthorizations.every((value) => value === `Bearer ${PROVIDER_TOKEN}`)).toBe(true);
    expect(w.raw.prepare("SELECT account_login, last_run_status, lease_id FROM organization_installations").get())
      .toEqual({ account_login: "example-org", last_run_status: "completed", lease_id: null });
    expect(w.raw.prepare("SELECT COUNT(*) AS n FROM organization_installation_cursors").get()).toEqual({ n: 0 });

    // Nothing is due until the interval passes or an admin asks for a sync.
    expect((await w.sweep()).jobs).toEqual([]);
    expect((await w.admin(`/${installation.id}/sync`, "POST", {})).status).toBe(202);
    const before = JSON.stringify(w.delivered);
    w.delivered.length = 0;
    expect((await w.sweep()).jobs[0]).toMatchObject({ outcome: "completed", records: 4 });
    // Unchanged source content produces byte-identical envelopes: Pipeline replays them.
    expect(JSON.stringify(w.delivered)).toBe(before);
  });

  it("stops at disable and refuses a wrongly scoped service identity", async () => {
    const w = await world();
    const { installation } = (await (await w.admin("", "POST", { providerKey: "github" })).json()) as { installation: { id: string } };
    expect((await w.admin(`/${installation.id}/disable`, "POST", {})).status).toBe(200);
    expect((await w.sweep()).jobs).toEqual([]);
    expect(w.delivered).toEqual([]);
    await w.admin(`/${installation.id}/enable`, "POST", {});
    await w.useServiceToken({ sub: "owner:example-team:project:example-project:environment:preview", environment: "preview" });
    await expect(w.sweep()).rejects.toMatchObject({ code: "service_identity_forbidden" });
    await w.useServiceToken({ aud: "https://vercel.com/example-team" });
    await expect(w.sweep()).rejects.toMatchObject({ code: "service_identity_invalid" });
    expect(w.delivered).toEqual([]);
  });
});
