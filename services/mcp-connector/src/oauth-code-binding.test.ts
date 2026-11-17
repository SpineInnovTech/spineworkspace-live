import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { URL as NodeURL } from "node:url";
import { beforeAll, afterEach, describe, expect, it, vi } from "vitest";
import app from "./index";
import { verifyAuth } from "./handlers/tools";

const AUTH = "https://auth.test.spineworkspace.com";
const RESOURCE = "https://mcp.test.spineworkspace.com";
const REDIRECT = "https://client.example.test/callback";
const NEON_BASE = "https://auth.fixture.example/code-binding";
const VERIFIER = "fixture-verifier-".repeat(4);
const databases: DatabaseSync[] = [];
let privateJwk: JsonWebKey;
let publicJwk: JsonWebKey;
let neonPrivate: CryptoKey;
let neonPublicJwk: JsonWebKey;
const challengeFor = async (verifier: string) =>
  Buffer.from(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier))).toString(
    "base64url"
  );

beforeAll(async () => {
  const pair = (await crypto.subtle.generateKey(
    {
      name: "RSASSA-PKCS1-v1_5",
      hash: "SHA-256",
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
    },
    true,
    ["sign", "verify"]
  )) as CryptoKeyPair;
  privateJwk = (await crypto.subtle.exportKey("jwk", pair.privateKey)) as JsonWebKey;
  publicJwk = (await crypto.subtle.exportKey("jwk", pair.publicKey)) as JsonWebKey;
  Object.assign(privateJwk, { kid: "fixture-code-binding" });
  Object.assign(publicJwk, { kid: "fixture-code-binding" });
  const neonPair = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])) as CryptoKeyPair;
  neonPrivate = neonPair.privateKey;
  neonPublicJwk = (await crypto.subtle.exportKey("jwk", neonPair.publicKey)) as JsonWebKey;
  (neonPublicJwk as { kid?: string }).kid = "fixture-neon";
});
afterEach(() => {
  databases.splice(0).forEach((db) => db.close());
  vi.restoreAllMocks();
});

function fixture() {
  const sql = new DatabaseSync(":memory:");
  databases.push(sql);
  sql.exec("PRAGMA foreign_keys=ON");
  sql.exec(
    readFileSync(new NodeURL("../migrations/0001_oauth_tables.sql", import.meta.url), "utf8")
  );
  sql.exec(`CREATE TABLE tenant_users (
    id TEXT PRIMARY KEY, principal_id TEXT, tenant_id TEXT NOT NULL,
    status TEXT NOT NULL, role TEXT, email TEXT
  )`);
  sql.prepare("INSERT INTO tenant_users (id,principal_id,tenant_id,status,role,email) VALUES (?,?,?,?,?,?)")
    .run("fixture-person", "fixture-person", "fixture-tenant", "active", "Member", "person@example.test");
  const flags = {
    failClaim: false,
    zeroClaim: false,
    badClaim: false,
    failDelete: false,
    failRefresh: false,
    ambiguousClaim: false,
  };
  const DB = {
    prepare(query: string) {
      let values: unknown[] = [];
      return {
        bind(...args: unknown[]) {
          values = args;
          return this;
        },
        async first() {
          return sql.prepare(query).get(...(values as never[])) || null;
        },
        async all() {
          return { results: sql.prepare(query).all(...(values as never[])) };
        },
        async run() {
          if (
            query.includes("oauth_revocations") &&
            String(values[0]).startsWith("authorization-code:")
          ) {
            if (flags.failClaim) throw new Error("synthetic ledger unavailable");
            if (flags.badClaim) return { success: false, meta: { changes: 1 } };
            if (flags.zeroClaim) return { success: true, meta: { changes: 0 } };
          }
          if (flags.failRefresh && query.includes("INSERT INTO oauth_refresh_tokens"))
            throw new Error("synthetic refresh persistence failure");
          const result = sql.prepare(query).run(...(values as never[]));
          if (flags.ambiguousClaim && query.includes("oauth_revocations"))
            throw new Error("synthetic committed claim response failure");
          return { success: true, meta: { changes: Number(result.changes) } };
        },
      };
    },
  } as unknown as D1Database;
  const store = new Map<string, string>();
  const kv = {
    get: vi.fn(async (key: string) => store.get(key) ?? null),
    put: vi.fn(async (key: string, value: string) => {
      store.set(key, value);
    }),
    delete: vi.fn(async (key: string) => {
      if (flags.failDelete) throw new Error("synthetic KV unavailable");
      store.delete(key);
    }),
  };
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
  const fetch = vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
    const url = String(input instanceof Request ? input.url : input);
    if (url === `${NEON_BASE}/.well-known/jwks.json`) return Response.json({ keys: [neonPublicJwk] });
    if (url === `${NEON_BASE}/sign-in/email` || url === `${NEON_BASE}/sign-up/email`) {
      const header = { alg: "EdDSA", typ: "JWT", kid: "fixture-neon" };
      const payload = {
        iss: NEON_BASE,
        aud: NEON_BASE,
        sub: "fixture-person",
        email: "person@example.test",
        dct: "fixture-tenant",
        exp: Math.floor(Date.now() / 1000) + 600,
      };
      const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
      const signingInput = `${encode(header)}.${encode(payload)}`;
      const signature = await crypto.subtle.sign({ name: "Ed25519" }, neonPrivate, new TextEncoder().encode(signingInput));
      return Response.json({ user: { emailVerified: true }, session: { access_token: `${signingInput}.${Buffer.from(signature).toString("base64url")}` } });
    }
    throw new Error(`External request blocked: ${url}`);
  });
  const env = {
    DB,
    ENVIRONMENT: "test",
    MCP_EXTERNAL_OAUTH_ENABLED: "true",
    OAUTH_ISSUER: AUTH,
    OAUTH_RESOURCE: RESOURCE,
    OAUTH_STATE_KV: kv,
    NEON_AUTH_URL: NEON_BASE,
    OAUTH_PRIVATE_KEY: JSON.stringify(privateJwk),
    OAUTH_HS256_SECRET: "fixture-only-cookie-secret",
  };
  const request = (path: string, init?: RequestInit) =>
    app.request(AUTH + path, init, env as never);
  const register = async (method = "none", requestedScope = "internal continuity:write") => {
    const response = await request("/oauth/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        client_name: "Synthetic ChatGPT MCP client",
        redirect_uris: [REDIRECT],
        token_endpoint_auth_method: method,
        scope: requestedScope,
        grant_types: ["client_credentials"],
      }),
    });
    expect(response.status).toBe(201);
    return (await response.json()) as {
      client_id: string;
      client_secret?: string;
      scope: string;
      token_endpoint_auth_method: string;
    };
  };
  const authorize = async (clientId: string, pkce: Record<string, string> = {}) =>
    request(
      "/oauth/authorize?" +
        new URLSearchParams({
          response_type: "code",
          client_id: clientId,
          redirect_uri: REDIRECT,
          scope: "continuity:read",
          state: "fixture-client-state",
          ...pkce,
        })
    );
  const completeConsent = async (
    clientId: string,
    verifier: string | null = VERIFIER,
    beforeConfirm?: () => void,
    expectedStatus = 302,
    requestedScope = "continuity:read",
    resource?: string
  ) => {
    const response = await authorize(
      clientId,
      {
        ...(resource ? { resource } : {}),
        ...(verifier === null ? {} : { code_challenge: await challengeFor(verifier), code_challenge_method: "S256", scope: requestedScope }),
      }
    );
    expect(response.status, await response.clone().text()).toBe(302);
    const loginUrl = new URL(response.headers.get("Location")!);
    const txn = loginUrl.searchParams.get("txn")!;
    const login = await request(loginUrl.pathname + loginUrl.search);
    expect(login.status).toBe(200);
    const loginNonce = (await login.text()).match(/name="login_nonce" value="([^"]+)"/)![1];
    const posted = await request("/oauth/login", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded", origin: AUTH, cookie: login.headers.get("set-cookie")!.split(";")[0] },
      body: new URLSearchParams({ txn, login_nonce: loginNonce, email: "person@example.test", password: "fixture-password" }),
    });
    expect(posted.status, await posted.clone().text()).toBe(302);
    const cookie = posted.headers.get("Set-Cookie")!.split(";")[0];
    const resumeUrl = new URL(posted.headers.get("Location")!);
    const consent = await request(resumeUrl.pathname + resumeUrl.search, {
      headers: { Cookie: cookie },
    });
    expect(consent.status).toBe(200);
    const html = await consent.text();
    if (requestedScope.includes("continuity:observe")) {
      expect(html).toContain("Receive source records for review");
      expect(html).toContain("does not connect other apps, run actions, approve records, or change business records");
    }
    const confirmBody = new URLSearchParams({
      txn: html.match(/name="txn" value="([^"]+)"/)![1],
      consent_nonce: html.match(/name="consent_nonce" value="([^"]+)"/)![1],
    });
    beforeConfirm?.();
    const confirm = await request("/oauth/authorize/confirm", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded", Cookie: cookie },
      body: confirmBody,
    });
    expect(confirm.status, await confirm.clone().text()).toBe(expectedStatus);
    if (expectedStatus !== 302) {
      expect(await confirm.json()).toMatchObject({ error: "invalid_scope" });
      return "";
    }
    const redirect = new URL(confirm.headers.get("Location")!);
    expect(redirect.origin + redirect.pathname).toBe(REDIRECT);
    expect(redirect.searchParams.get("state")).toBe("fixture-client-state");
    expect(redirect.searchParams.get("iss")).toBe(AUTH);
    return redirect.searchParams.get("code")!;
  };
  const exchange = (
    clientId: string,
    code: string,
    extra: Record<string, string> = {},
    headers: Record<string, string> = {}
  ) =>
    request("/oauth/token", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded", ...headers },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        client_id: clientId,
        code,
        redirect_uri: REDIRECT,
        code_verifier: VERIFIER,
        ...extra,
      }),
    });
  const counts = () => ({
    refresh: Number(sql.prepare("SELECT count(*) AS n FROM oauth_refresh_tokens").get()!.n),
    claims: Number(
      sql
        .prepare(
          "SELECT count(*) AS n FROM oauth_revocations WHERE token_hash LIKE 'authorization-code:%'"
        )
        .get()!.n
    ),
  });
  return {
    env,
    sql,
    store,
    kv,
    flags,
    fetch,
    register,
    authorize,
    completeConsent,
    exchange,
    request,
    counts,
  };
}

describe("MCP client authorization-code binding through real HTTP handlers", () => {
  it.each([RESOURCE, `${RESOURCE}/mcp`, `${RESOURCE}/mcp/`])(
    "accepts the exact resource %s through consent, exchange, verification, and refresh",
    async (resource) => {
      const f = fixture();
      const client = await f.register("none", "continuity:read continuity:observe");
      const scope = "continuity:read continuity:observe";
      const code = await f.completeConsent(client.client_id, VERIFIER, undefined, 302, scope, resource);
      const canonicalResource = resource.replace(/\/$/, "");
      expect(JSON.parse(f.store.get(`oauth_code:${code}`)!).resource).toBe(canonicalResource);
      const issued = await f.exchange(client.client_id, code, { resource });
      expect(issued.status).toBe(200);
      const initial = await issued.json() as { access_token: string; refresh_token: string };
      const claims = JSON.parse(Buffer.from(initial.access_token.split(".")[1], "base64url").toString());
      expect(claims).toMatchObject({ aud: canonicalResource, sub: "fixture-person", tenant_id: "fixture-tenant", scope });
      const log = { info: vi.fn(), warn: vi.fn(), error: vi.fn() };
      const auth = await verifyAuth(
        `Bearer ${initial.access_token}`, null, false, log as never,
        { ...f.env, OAUTH_PUBLIC_JWK: JSON.stringify(publicJwk) }, null, null
      );
      expect(auth).toMatchObject({ user_id: "fixture-person", tenant_id: "fixture-tenant", scope });
      const refreshed = await f.request("/oauth/token", {
        method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ grant_type: "refresh_token", client_id: client.client_id, refresh_token: initial.refresh_token, resource }),
      });
      expect(refreshed.status).toBe(200);
      const renewed = await refreshed.json() as { access_token: string };
      const renewedClaims = JSON.parse(Buffer.from(renewed.access_token.split(".")[1], "base64url").toString());
      expect(renewedClaims).toMatchObject({ aud: canonicalResource, sub: claims.sub, tenant_id: claims.tenant_id, scope });
      expect(f.counts()).toEqual({ refresh: 2, claims: 1 });
      expect((await f.exchange(client.client_id, code, { resource })).status).toBe(400);
    },
  );

  it("rejects foreign resources and a different allowed alias without consuming the bound code", async () => {
    const f = fixture();
    const client = await f.register();
    const pkce = { code_challenge: await challengeFor(VERIFIER), code_challenge_method: "S256" };
    for (const resource of [`${RESOURCE}/mcp/other`, `${RESOURCE}.evil.example/mcp`, "https://unrelated.example/mcp"]) {
      const denied = await f.authorize(client.client_id, { ...pkce, resource });
      expect(denied.status).toBe(400);
      expect(await denied.json()).toMatchObject({ error: "invalid_target" });
    }
    const resource = `${RESOURCE}/mcp`;
    const code = await f.completeConsent(client.client_id, VERIFIER, undefined, 302, "continuity:read", resource);
    const foreign = await f.exchange(client.client_id, code, { resource: "https://unrelated.example/mcp" });
    expect(foreign.status).toBe(400);
    expect(await foreign.json()).toMatchObject({ error: "invalid_target" });
    const wrongAlias = await f.exchange(client.client_id, code, { resource: RESOURCE });
    expect(wrongAlias.status).toBe(400);
    expect(await wrongAlias.json()).toMatchObject({ error: "invalid_grant" });
    expect(f.counts()).toEqual({ refresh: 0, claims: 0 });
    expect((await f.exchange(client.client_id, code, { resource })).status).toBe(200);
  });
  it("grants requested observation permission only after verified member consent", async () => {
    const f = fixture();
    const client = await f.register("none", "continuity:observe continuity:write continuity:approve internal");
    expect(client.scope).toBe("mcp:tools mcp:resources continuity:read continuity:observe");
    expect(f.counts()).toEqual({ refresh: 0, claims: 0 });
    const code = await f.completeConsent(client.client_id, VERIFIER, undefined, 302, "continuity:read continuity:observe");
    const response = await f.exchange(client.client_id, code);
    expect(response.status).toBe(200);
    const token = await response.json() as { access_token: string };
    const claims = JSON.parse(Buffer.from(token.access_token.split(".")[1], "base64url").toString());
    expect(claims.scope).toBe("continuity:read continuity:observe");
    expect(claims.sub).toBe("fixture-person");
  });

  it("does not add observation permission when the authorization request only consents to reads", async () => {
    const f = fixture();
    const client = await f.register("none", "continuity:observe");
    const code = await f.completeConsent(client.client_id);
    const response = await f.exchange(client.client_id, code);
    const token = await response.json() as { access_token: string };
    expect(JSON.parse(Buffer.from(token.access_token.split(".")[1], "base64url").toString()).scope).toBe("continuity:read");
  });
  it("registers public clients without secrets, retains read-only scopes and advertises S256", async () => {
    const f = fixture();
    const client = await f.register();
    expect(client).not.toHaveProperty("client_secret");
    expect(client.scope).toBe("mcp:tools mcp:resources continuity:read");
    expect(
      f.sql
        .prepare("SELECT client_secret_hash FROM oauth_clients WHERE client_id=?")
        .get(client.client_id)!.client_secret_hash
    ).toBe("");
    const metadata = (await (
      await f.request("/.well-known/oauth-authorization-server")
    ).json()) as { code_challenge_methods_supported: string[] };
    expect(metadata.code_challenge_methods_supported).toEqual(["S256"]);
    expect(f.counts()).toEqual({ refresh: 0, claims: 0 });
  });
  it.each([
    {},
    { code_challenge: "a".repeat(43) },
    { code_challenge: "a".repeat(43), code_challenge_method: "plain" },
    { code_challenge: "short", code_challenge_method: "S256" },
  ])("rejects missing or malformed public PKCE before login: %j", async (pkce) => {
    const f = fixture();
    const client = await f.register();
    const response = await f.authorize(client.client_id, pkce as Record<string, string>);
    expect(response.status).toBe(400);
    expect(f.store.size).toBe(0);
    expect(f.fetch).not.toHaveBeenCalled();
  });
  it("refuses a signed tenant claim without active subject membership", async () => {
    const f = fixture();
    const client = await f.register();
    f.sql.prepare("DELETE FROM tenant_users WHERE id=?").run("fixture-person");
    const response = await f.authorize(client.client_id, {
      code_challenge: await challengeFor(VERIFIER), code_challenge_method: "S256",
    });
    const txn = new URL(response.headers.get("Location")!).searchParams.get("txn")!;
    const login = await f.request(`/oauth/login?txn=${txn}`);
    const loginNonce = (await login.text()).match(/name="login_nonce" value="([^"]+)"/)![1];
    const denied = await f.request("/oauth/login", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded", origin: AUTH, cookie: login.headers.get("set-cookie")!.split(";")[0] },
      body: new URLSearchParams({ txn, login_nonce: loginNonce, email: "person@example.test", password: "fixture-password" }),
    });
    expect(denied.status).toBe(403);
    expect(await denied.text()).toContain("onboarding");
    expect(denied.headers.get("Set-Cookie")).toBeNull();
    expect([...f.store.keys()].filter(key => key.startsWith("oauth_code:"))).toEqual([]);
  });
  it("refuses code redemption and refresh after active membership is revoked", async () => {
    const f = fixture();
    const client = await f.register();
    const firstCode = await f.completeConsent(client.client_id);
    f.sql.prepare("UPDATE tenant_users SET status='inactive' WHERE id=?").run("fixture-person");
    const denied = await f.exchange(client.client_id, firstCode);
    expect(denied.status).toBe(400);
    expect(await denied.json()).toMatchObject({ error: "invalid_grant" });
    expect(f.counts()).toEqual({ refresh: 0, claims: 0 });
    f.sql.prepare("UPDATE tenant_users SET status='active' WHERE id=?").run("fixture-person");
    const secondCode = await f.completeConsent(client.client_id);
    const issued = await f.exchange(client.client_id, secondCode);
    expect(issued.status).toBe(200);
    const issuedBody = (await issued.json()) as { refresh_token: string };
    expect(issuedBody.refresh_token).toBeTruthy();
    f.sql.prepare("UPDATE tenant_users SET status='inactive' WHERE id=?").run("fixture-person");
    const refresh = await f.request("/oauth/token", {
      method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ grant_type: "refresh_token", client_id: client.client_id, refresh_token: issuedBody.refresh_token }),
    });
    expect(refresh.status).toBe(400);
    expect(await refresh.json()).toMatchObject({ error: "invalid_grant" });
  });
  it("completes public MCP PKCE and mints only consented authority", async () => {
    const f = fixture();
    const client = await f.register();
    const code = await f.completeConsent(client.client_id);
    const record = JSON.parse(f.store.get(`oauth_code:${code}`)!);
    expect(record).toMatchObject({
      client_id: client.client_id,
      redirect_uri: REDIRECT,
      issuer: AUTH,
      resource: RESOURCE,
      code_challenge: await challengeFor(VERIFIER),
      code_challenge_method: "S256",
    });
    expect(record).not.toHaveProperty("code_verifier");
    const response = await f.exchange(client.client_id, code);
    expect(response.status).toBe(200);
    const body = (await response.json()) as { access_token: string };
    const claims = JSON.parse(Buffer.from(body.access_token.split(".")[1], "base64url").toString());
    expect(claims).toMatchObject({
      iss: AUTH,
      aud: RESOURCE,
      sub: "fixture-person",
      tenant_id: "fixture-tenant",
      role: "Member",
      scope: "continuity:read",
    });
    expect(claims).not.toHaveProperty("host_adapter");
    expect(claims).not.toHaveProperty("workspace_id");
    expect(f.counts()).toEqual({ refresh: 1, claims: 1 });
    const ledger = f.sql.prepare("SELECT * FROM oauth_revocations").get()!;
    expect(String(ledger.token_hash)).not.toContain(code);
    expect(String(ledger.reason)).not.toContain(VERIFIER);
    expect(JSON.parse(String(ledger.reason))).toMatchObject({
      reason: "authorization_code_consumed",
      expires_at: record.expires_at,
    });
  });
  it.each<Record<string, string>>([
    { client_id: "" },
    { redirect_uri: "" },
    { redirect_uri: "https://other.example.test/callback" },
    { code_verifier: "" },
    { code_verifier: "wrong".repeat(12) },
    { code_verifier: "!".repeat(43) },
    { client_secret: "unrequested-secret" },
  ])("rejects unbound redemption without consuming the legitimate code: %j", async (extra) => {
    const f = fixture();
    const client = await f.register();
    const code = await f.completeConsent(client.client_id);
    expect((await f.exchange(client.client_id, code, extra)).status).toBeGreaterThanOrEqual(400);
    expect(f.counts()).toEqual({ refresh: 0, claims: 0 });
    expect((await f.exchange(client.client_id, code)).status).toBe(200);
  });
  it("rejects another registered client even with its own valid credentials", async () => {
    const f = fixture();
    const owner = await f.register();
    const other = await f.register("client_secret_post");
    const code = await f.completeConsent(owner.client_id);
    expect(
      (await f.exchange(other.client_id, code, { client_secret: other.client_secret! })).status
    ).toBe(400);
    expect(f.counts()).toEqual({ refresh: 0, claims: 0 });
    expect((await f.exchange(owner.client_id, code)).status).toBe(200);
  });
  it.each([
    { expires_at: 0 },
    { issuer: "https://auth.spineworkspace.com" },
    { resource: "https://mcp.spineworkspace.com" },
    { code_challenge: undefined, code_challenge_method: undefined },
    { redirect_uri: undefined },
  ])("rejects expired, cross-environment or legacy unbound code: %j", async (override) => {
    const f = fixture();
    const client = await f.register();
    const code = await f.completeConsent(client.client_id);
    f.store.set(
      `oauth_code:${code}`,
      JSON.stringify({ ...JSON.parse(f.store.get(`oauth_code:${code}`)!), ...override })
    );
    expect((await f.exchange(client.client_id, code)).status).toBe(400);
    expect(f.counts()).toEqual({ refresh: 0, claims: 0 });
  });
  it("rejects codes whose client was disabled or whose redirect was removed", async () => {
    const f = fixture();
    const client = await f.register();
    const code = await f.completeConsent(client.client_id);
    f.sql.prepare("UPDATE oauth_clients SET is_active=0 WHERE client_id=?").run(client.client_id);
    expect((await f.exchange(client.client_id, code)).status).toBe(401);
    f.sql
      .prepare("UPDATE oauth_clients SET is_active=1,redirect_uris='[]' WHERE client_id=?")
      .run(client.client_id);
    expect((await f.exchange(client.client_id, code)).status).toBe(400);
    expect(f.counts()).toEqual({ refresh: 0, claims: 0 });
  });
  it.each(["client_secret_post", "client_secret_basic"])(
    "preserves authenticated confidential %s without adding a PKCE requirement",
    async (method) => {
      const f = fixture();
      const client = await f.register(method);
      const code = await f.completeConsent(client.client_id, null);
      expect((await f.exchange(client.client_id, code, { code_verifier: "" })).status).toBe(401);
      const extra: Record<string, string> =
        method === "client_secret_post"
          ? { client_secret: client.client_secret!, code_verifier: "" }
          : { code_verifier: "" };
      const headers: Record<string, string> =
        method === "client_secret_basic"
          ? { Authorization: `Basic ${btoa(`${client.client_id}:${client.client_secret}`)}` }
          : {};
      expect((await f.exchange(client.client_id, code, extra, headers)).status).toBe(200);
      expect(f.counts()).toEqual({ refresh: 1, claims: 1 });
    }
  );
  it("enforces confidential PKCE when supplied and rejects conflicting Basic identity", async () => {
    const f = fixture();
    const client = await f.register("client_secret_basic");
    const code = await f.completeConsent(client.client_id);
    const headers = {
      Authorization: `Basic ${btoa(`${client.client_id}:${client.client_secret}`)}`,
    };
    expect(
      (await f.exchange(client.client_id, code, { code_verifier: "bad".repeat(16) }, headers))
        .status
    ).toBe(400);
    expect(
      (await f.exchange(client.client_id, code, { client_id: "another-client" }, headers)).status
    ).toBe(401);
    expect((await f.exchange(client.client_id, code, {}, headers)).status).toBe(200);
  });
  it("admits exactly one concurrent redemption using the real SQLite primary key", async () => {
    const f = fixture();
    const client = await f.register();
    const code = await f.completeConsent(client.client_id);
    const snapshot = f.store.get(`oauth_code:${code}`)!;
    // Model two Worker requests reading the same eventually-consistent KV value.
    f.kv.get.mockImplementation(async (key) =>
      key === `oauth_code:${code}` ? snapshot : (f.store.get(key) ?? null)
    );
    const responses = await Promise.all([
      f.exchange(client.client_id, code),
      f.exchange(client.client_id, code),
    ]);
    expect(responses.map((r) => r.status).sort()).toEqual([200, 400]);
    expect(f.counts()).toEqual({ refresh: 1, claims: 1 });
    expect((await f.exchange(client.client_id, code)).status).toBe(400);
    expect(f.counts()).toEqual({ refresh: 1, claims: 1 });
  });
  it.each(["missing", "failed", "zero", "bad-result"])(
    "never mints when the durable claim is %s",
    async (mode) => {
      const f = fixture();
      const client = await f.register();
      const code = await f.completeConsent(client.client_id);
      if (mode === "missing") f.env.DB = undefined as never;
      if (mode === "failed") f.flags.failClaim = true;
      if (mode === "zero") f.flags.zeroClaim = true;
      if (mode === "bad-result") f.flags.badClaim = true;
      expect((await f.exchange(client.client_id, code)).status).toBe(mode === "zero" ? 400 : 503);
      expect(f.counts()).toEqual({ refresh: 0, claims: 0 });
    }
  );
  it("consumption survives KV cleanup failure and token-signing failure", async () => {
    const f = fixture();
    const client = await f.register();
    const code = await f.completeConsent(client.client_id);
    f.flags.failDelete = true;
    f.env.OAUTH_PRIVATE_KEY = "";
    f.env.OAUTH_HS256_SECRET = "";
    expect((await f.exchange(client.client_id, code)).status).toBe(500);
    expect(f.counts()).toEqual({ refresh: 0, claims: 1 });
    f.env.OAUTH_PRIVATE_KEY = JSON.stringify(privateJwk);
    expect((await f.exchange(client.client_id, code)).status).toBe(400);
    expect(f.counts()).toEqual({ refresh: 0, claims: 1 });
  });
  it("rejects unsupported registration authentication methods", async () => {
    const f = fixture();
    const response = await f.request("/oauth/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token_endpoint_auth_method: "private_key_jwt" }),
    });
    expect(response.status).toBe(400);
    expect(f.sql.prepare("SELECT count(*) AS n FROM oauth_clients").get()!.n).toBe(0);
  });
  it.each(["", "continuity:write"])(
    "refuses an explicit ungranted scope '%s' without a registry fallback",
    async (scope) => {
      const f = fixture();
      const client = await f.register();
      const response = await f.authorize(client.client_id, {
        scope,
        code_challenge: await challengeFor(VERIFIER),
        code_challenge_method: "S256",
      });
      expect(response.status).toBe(400);
      expect(await response.json()).toMatchObject({ error: "invalid_scope" });
      expect(f.store.size).toBe(0);
      expect(f.fetch).not.toHaveBeenCalled();
    }
  );
  it.each([{ allowed: [] }, { allowed: ["continuity:write"] }])(
    "does not substitute changed registry scopes at confirmation: %j",
    async ({ allowed }) => {
      const f = fixture();
      const client = await f.register();
      await f.completeConsent(
        client.client_id,
        VERIFIER,
        () => {
          f.sql
            .prepare("UPDATE oauth_clients SET allowed_scopes=? WHERE client_id=?")
            .run(JSON.stringify(allowed), client.client_id);
        },
        400
      );
      expect([...f.store.keys()].filter((key) => key.startsWith("oauth_code:"))).toEqual([]);
      expect(f.counts()).toEqual({ refresh: 0, claims: 0 });
    }
  );
  it("keeps the original read consent when the registry adds write before confirmation", async () => {
    const f = fixture();
    const client = await f.register();
    const code = await f.completeConsent(client.client_id, VERIFIER, () => {
      f.sql
        .prepare("UPDATE oauth_clients SET allowed_scopes=? WHERE client_id=?")
        .run('["continuity:read","continuity:write"]', client.client_id);
    });
    expect(JSON.parse(f.store.get(`oauth_code:${code}`)!).scope).toBe("continuity:read");
    const response = await f.exchange(client.client_id, code);
    expect(response.status).toBe(200);
    const body = (await response.json()) as { access_token: string };
    expect(
      JSON.parse(Buffer.from(body.access_token.split(".")[1], "base64url").toString()).scope
    ).toBe("continuity:read");
  });
  it.each([{ allowed: [] }, { allowed: ["continuity:write"] }])(
    "refuses a code after all consented scopes are removed: %j",
    async ({ allowed }) => {
      const f = fixture();
      const client = await f.register();
      const code = await f.completeConsent(client.client_id);
      f.sql
        .prepare("UPDATE oauth_clients SET allowed_scopes=? WHERE client_id=?")
        .run(JSON.stringify(allowed), client.client_id);
      const response = await f.exchange(client.client_id, code);
      expect(response.status).toBe(400);
      expect(await response.json()).toMatchObject({ error: "invalid_grant" });
      expect(f.counts()).toEqual({ refresh: 0, claims: 0 });
    }
  );
  it.each(["refresh-insert", "claim-response"])(
    "fails closed after durable consumption when %s fails",
    async (failure) => {
      const f = fixture();
      const client = await f.register();
      const code = await f.completeConsent(client.client_id);
      if (failure === "refresh-insert") f.flags.failRefresh = true;
      else f.flags.ambiguousClaim = true;
      const response = await f.exchange(client.client_id, code);
      expect(response.status).toBe(failure === "refresh-insert" ? 500 : 503);
      expect(await response.text()).not.toContain("access_token");
      expect(f.counts()).toEqual({ refresh: 0, claims: 1 });
      f.flags.failRefresh = false;
      f.flags.ambiguousClaim = false;
      expect((await f.exchange(client.client_id, code)).status).toBe(400);
      expect(f.counts()).toEqual({ refresh: 0, claims: 1 });
    }
  );
});

describe("verified host-client binding through real One Auth handlers", () => {
  // Production shape of the tenant host-executor registry (D1 spine-cache).
  const TENANT_INTEGRATIONS = `CREATE TABLE tenant_integrations (
    id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, provider_config_key TEXT NOT NULL,
    nango_connection_id TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'active', created_by TEXT,
    workspace_id TEXT, metadata TEXT DEFAULT '{}',
    created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`;
  type Fixture = ReturnType<typeof fixture>;
  type Binding = { id: string; client: string; tenant?: string; host?: string; status?: string };
  const claimsOf = (token: string) =>
    JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString()) as Record<string, unknown>;
  const bind = (f: Fixture, row: Binding) =>
    f.sql
      .prepare(
        `INSERT INTO tenant_integrations
           (id, tenant_id, provider_config_key, nango_connection_id, status, created_by, workspace_id, metadata)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        row.id,
        row.tenant ?? "fixture-tenant",
        row.host ?? "hermes",
        `host-binding:${row.client}`,
        row.status ?? "active",
        "fixture-owner",
        "fixture-workspace",
        JSON.stringify({ kind: "host_client_binding", oauth_client_id: row.client, allowed_capabilities: ["repo.pr.read"] })
      );
  const issue = async (f: Fixture, clientId: string) => {
    const code = await f.completeConsent(clientId);
    const response = await f.exchange(clientId, code);
    expect(response.status, await response.clone().text()).toBe(200);
    return (await response.json()) as { access_token: string; refresh_token: string };
  };
  const refresh = async (f: Fixture, clientId: string, refreshToken: string) => {
    const response = await f.request("/oauth/token", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ grant_type: "refresh_token", client_id: clientId, refresh_token: refreshToken }),
    });
    expect(response.status, await response.clone().text()).toBe(200);
    return (await response.json()) as { access_token: string; refresh_token?: string };
  };
  const verify = (f: Fixture, token: string) =>
    verifyAuth(
      `Bearer ${token}`, null, false, { info: vi.fn(), warn: vi.fn(), error: vi.fn() } as never,
      { ...f.env, OAUTH_PUBLIC_JWK: JSON.stringify(publicJwk) }, null, null
    );

  it("names the submitting client but no host for an unbound dynamic client", async () => {
    const f = fixture();
    f.sql.exec(TENANT_INTEGRATIONS);
    const client = await f.register();
    const issued = await issue(f, client.client_id);
    const claims = claimsOf(issued.access_token);
    expect(claims).toMatchObject({ sub: "fixture-person", tenant_id: "fixture-tenant", client_id: client.client_id });
    expect(claims.host_adapter).toBeUndefined();
    const auth = await verify(f, issued.access_token);
    expect(auth).toMatchObject({ user_id: "fixture-person", tenant_id: "fixture-tenant", oauth_client_id: client.client_id });
    expect(auth?.host_adapter).toBeUndefined();
  });

  it("mints the bound host for this exact client, keeps it on refresh and drops it after revocation", async () => {
    const f = fixture();
    f.sql.exec(TENANT_INTEGRATIONS);
    const client = await f.register();
    bind(f, { id: "binding-hermes", client: client.client_id });
    const issued = await issue(f, client.client_id);
    expect(claimsOf(issued.access_token)).toMatchObject({
      sub: "fixture-person",
      client_id: client.client_id,
      host_adapter: "hermes",
      host_binding_id: "binding-hermes",
    });
    const auth = await verify(f, issued.access_token);
    expect(auth).toMatchObject({ user_id: "fixture-person", host_adapter: "hermes", oauth_client_id: client.client_id });

    const renewed = await refresh(f, client.client_id, issued.refresh_token);
    expect(claimsOf(renewed.access_token)).toMatchObject({ host_adapter: "hermes", client_id: client.client_id });

    f.sql.prepare("UPDATE tenant_integrations SET status = 'revoked' WHERE id = ?").run("binding-hermes");
    const afterRevocation = await refresh(f, client.client_id, renewed.refresh_token ?? issued.refresh_token);
    const revokedClaims = claimsOf(afterRevocation.access_token);
    expect(revokedClaims.host_adapter).toBeUndefined();
    expect(revokedClaims.client_id).toBe(client.client_id);
  });

  it.each<[string, Partial<Binding>]>([
    ["an unregistered adapter", { host: "not-a-registered-host" }],
    ["a binding in another tenant", { tenant: "other-tenant" }],
    ["a binding of another client", { client: "dyn_0000000000000000" }],
    ["an inactive binding", { status: "revoked" }],
  ])("fails closed for %s", async (_label, override) => {
    const f = fixture();
    f.sql.exec(TENANT_INTEGRATIONS);
    const client = await f.register();
    bind(f, { id: "binding-under-test", client: client.client_id, ...override });
    const issued = await issue(f, client.client_id);
    expect(claimsOf(issued.access_token).host_adapter).toBeUndefined();
  });

  it("fails closed when one client holds two active host bindings", async () => {
    const f = fixture();
    f.sql.exec(TENANT_INTEGRATIONS);
    const client = await f.register();
    bind(f, { id: "binding-a", client: client.client_id, host: "hermes" });
    bind(f, { id: "binding-b", client: client.client_id, host: "opencode" });
    const issued = await issue(f, client.client_id);
    expect(claimsOf(issued.access_token).host_adapter).toBeUndefined();
  });

  it("never derives a host from a self-declared client name", async () => {
    const f = fixture();
    f.sql.exec(TENANT_INTEGRATIONS);
    const registered = await f.request("/oauth/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        client_name: "Grok Hermes Agent",
        redirect_uris: [REDIRECT],
        token_endpoint_auth_method: "none",
        scope: "continuity:read",
      }),
    });
    expect(registered.status).toBe(201);
    const client = (await registered.json()) as { client_id: string };
    expect(client.client_id.startsWith("dyn_")).toBe(true);
    const issued = await issue(f, client.client_id);
    expect(claimsOf(issued.access_token).host_adapter).toBeUndefined();
  });
});
