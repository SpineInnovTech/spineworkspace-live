/**
 * Route-auth invariants, driven through the REAL Gateway `fetch` handler.
 *
 * This file calls `worker.fetch(request, env, ctx)` from src/index.ts. It does
 * not mock the handler, the route dispatcher, the membership SQL, or the
 * tenant/principal guards. It supplies the minimum environment a request
 * actually dereferences, plus recording stubs for every other service binding
 * so an unexpected downstream call fails the assertion:
 *
 *   - `RATE_LIMITS`      in-memory KV (the handler reads it on every API request;
 *                        a failure is fail-open by design, but the fake keeps
 *                        the rate-limit branch real instead of exercising a
 *                        caught TypeError)
 *   - `DB`               in-memory `node:sqlite` D1 with the live membership
 *                        shape used by src/cross-tenant-isolation.test.ts
 *                        (tenants + tenant_users + workspaces). The real SQL
 *                        from src/request-authority.ts and src/index.ts runs.
 *   - `TENANT_RATE_LIMITER`  always-admits native throttle (required by every
 *                        authenticated route after tenant resolution)
 *   - `OAUTH_HS256_SECRET`  test-only HS256 secret so a REAL application JWT can
 *                        be signed and verified by src/lib/jwt.ts. No secret or
 *                        token here is a provider credential.
 *   - `BILLING`          recording stub used only by the positive control; it
 *                        returns 200 and proves the request crossed auth and
 *                        reached the downstream dispatch.
 *
 * All other service bindings are recording stubs that fail the assertion if
 * they are invoked: `downstreamCalls` must stay empty on every denial case.
 *
 * ---------------------------------------------------------------------------
 * WHAT IS STUBBED, AND WHY
 * ---------------------------------------------------------------------------
 * `resolveIdentityPrincipal` (the external Neon/Clerk product-session
 * credential edge) is replaced with a controllable stub for the three
 * product-session cases only. Everything after that edge — `resolveRequestAuthority`,
 * the active-membership SQL, the cross-tenant guard, the role gates and the
 * route handlers — is the real module code. The same precedent is already used
 * by src/cross-tenant-isolation.test.ts. Legacy application-token cases do NOT
 * use the stub: they are signed and verified with real HS256 code.
 *
 * ---------------------------------------------------------------------------
 * NOT PROVEN HERE (local stub lacks the binding / external dependency)
 * ---------------------------------------------------------------------------
 *   - Any route that executes through a real downstream Worker: CONNECTOR,
 *     MCP_CONNECTOR, PIPELINE, INTELLIGENCE, KNOWLEDGE, BFF, AGENT_RUNTIME,
 *     SPINE, GOVERN, HERMES, TENANTS, ADMIN, BILLING (beyond the 200 stub),
 *     MARKETPLACE_INSTALLATION, CONTEXT_FETCH, DEVELOPER_DELIVERY.
 *     Their internal authorization is UNPROVEN locally.
 *   - Durable-object / KV / queue / Hyperdrive paths: SESSIONS, SIGNAL_CACHE,
 *     METRICS, OAUTH_STATE_KV, CONNECTOR_STATUS, PIPELINE_QUEUE, HYPERDRIVE.
 *   - Secret-bound lanes: GATEWAY_CONNECTOR_AUTH_SECRET, SERVICE_SECRET,
 *     TENANTS_GATEWAY_ASSERTION_SECRET, CONTEXT_FETCH_ASSERTION_SECRET,
 *     DEVELOPER_WEBHOOK_ENCRYPTION_KEY, provider webhook signatures.
 *   - /api/v1/auth/me and /api/v1/auth/update bypass the Gateway auth block and
 *     are proxied to INTERNAL_AUTH; their enforcement is UNPROVEN here.
 *   - MCP OAuth lane (/api/v1/mcp, /api/v1/spine-network/*) is only proven for
 *     its 401 missing-Bearer branch; a valid audience token is UNPROVEN.
 */
import { DatabaseSync } from "node:sqlite";
import { beforeEach, describe, expect, it, vi } from "vitest";

const identity = vi.hoisted(() => ({ resolve: vi.fn() }));

vi.mock("./identity-principal", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./identity-principal")>();
  return { ...actual, resolveIdentityPrincipal: identity.resolve };
});

import type { Env } from "./index";
import { signJWT } from "./lib/jwt";

// ── Harness ────────────────────────────────────────────────────────────────

const TENANT_A = "tenant-a";
const TENANT_B = "tenant-b"; // never a membership of user-a
const USER_A = "user-a";
const TEST_HS256_SECRET = "route-auth-invariants-test-only-secret";
const APP_ISSUER = "https://auth.test.spineworkspace.com";
const APP_AUDIENCE = "https://app.test.spineworkspace.com";

type DownstreamCall = { binding: string; method: string; url: string; tenantId: string | null };

let downstreamCalls: DownstreamCall[] = [];

function recordingFetcher(binding: string, status = 503, body: unknown = { error: "binding_not_available" }): Fetcher {
  return {
    fetch: async (input: RequestInfo | URL, init?: RequestInit) => {
      const request = input instanceof Request ? input : new Request(input, init);
      downstreamCalls.push({
        binding,
        method: request.method,
        url: request.url,
        tenantId: request.headers.get("x-tenant-id"),
      });
      return Response.json(body, { status });
    },
  } as unknown as Fetcher;
}

function memoryKv(): KVNamespace {
  const store = new Map<string, string>();
  return {
    async get(key: string) {
      return store.get(key) ?? null;
    },
    async put(key: string, value: string) {
      store.set(key, value);
    },
    async delete(key: string) {
      store.delete(key);
    },
    async list() {
      return { keys: [...store.keys()].map((name) => ({ name })), list_complete: true };
    },
  } as unknown as KVNamespace;
}

const D1_SCHEMA = `
CREATE TABLE tenants (id TEXT PRIMARY KEY, name TEXT NOT NULL, slug TEXT NOT NULL,
  plan TEXT NOT NULL DEFAULT 'free', status TEXT NOT NULL DEFAULT 'active',
  settings TEXT NOT NULL DEFAULT '{}', metadata TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL, tenant_id TEXT);
CREATE TABLE tenant_users (id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, principal_id TEXT NOT NULL,
  email TEXT NOT NULL, name TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'member',
  status TEXT NOT NULL DEFAULT 'active', metadata TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL, last_seen_at TEXT,
  UNIQUE(tenant_id, principal_id), UNIQUE(tenant_id, email));
CREATE TABLE workspaces (id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, name TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'production', settings TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
`;

function d1(membershipRole = "member"): D1Database {
  const raw = new DatabaseSync(":memory:");
  raw.exec(D1_SCHEMA);
  const now = "2026-01-01T00:00:00.000Z";
  raw.prepare("INSERT INTO tenants (id,name,slug,status,created_at,updated_at) VALUES (?,?,?,?,?,?)")
    .run(TENANT_A, "Tenant A", "tenant-a", "active", now, now);
  raw.prepare("INSERT INTO tenant_users (id,tenant_id,principal_id,email,name,role,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?)")
    .run("tu-a", TENANT_A, USER_A, "user-a@example.test", "User A", membershipRole, "active", now, now);
  raw.prepare("INSERT INTO workspaces (id,tenant_id,name,created_at,updated_at) VALUES (?,?,?,?,?)")
    .run("ws-a", TENANT_A, "Primary", now, now);

  return {
    prepare(sql: string) {
      return {
        bind(...args: unknown[]) {
          return {
            async first<T>() {
              return (raw.prepare(sql).get(...(args as never[])) as T | undefined) ?? null;
            },
            async all<T>() {
              return { results: raw.prepare(sql).all(...(args as never[])) as T[] };
            },
            async run() {
              return { meta: { changes: Number(raw.prepare(sql).run(...(args as never[])).changes) } };
            },
          };
        },
      };
    },
  } as unknown as D1Database;
}

const ctx = {
  waitUntil: (_promise: Promise<unknown>) => undefined,
  passThroughOnException: () => undefined,
} as unknown as ExecutionContext;

function buildEnv(overrides: Record<string, unknown> = {}): Env {
  return {
    ENVIRONMENT: "test",
    RATE_LIMITS: memoryKv(),
    DB: d1(),
    TENANT_RATE_LIMITER: { limit: async () => ({ success: true }) } as unknown as RateLimit,
    OAUTH_HS256_SECRET: TEST_HS256_SECRET,
    BILLING: recordingFetcher("BILLING", 200, { ok: true, tenant: TENANT_A }),
    // Denial cases must never reach any of these. Each records the call and
    // returns a conspicuous 503 instead of a plausible success.
    CONNECTOR: recordingFetcher("CONNECTOR"),
    MCP_CONNECTOR: recordingFetcher("MCP_CONNECTOR"),
    PIPELINE: recordingFetcher("PIPELINE"),
    INTELLIGENCE: recordingFetcher("INTELLIGENCE"),
    KNOWLEDGE: recordingFetcher("KNOWLEDGE"),
    BFF: recordingFetcher("BFF"),
    AGENT_RUNTIME: recordingFetcher("AGENT_RUNTIME"),
    SPINE: recordingFetcher("SPINE"),
    GOVERN: recordingFetcher("GOVERN"),
    HERMES: recordingFetcher("HERMES"),
    TENANTS: recordingFetcher("TENANTS"),
    ADMIN: recordingFetcher("ADMIN"),
    MARKETPLACE_INSTALLATION: recordingFetcher("MARKETPLACE_INSTALLATION"),
    ...overrides,
  } as unknown as Env;
}

async function call(worker: { fetch: typeof import("./index").default.fetch }, request: Request, env: Env) {
  return worker.fetch(request, env, ctx);
}

async function appToken(claims: { sub: string; tenantId: string; role: string; scope?: string; exp?: number }) {
  return signJWT(
    {
      iss: APP_ISSUER,
      aud: APP_AUDIENCE,
      sub: claims.sub,
      tenant_id: claims.tenantId,
      role: claims.role,
      scope: claims.scope ?? "full",
      exp: claims.exp ?? Math.floor(Date.now() / 1000) + 3600,
    },
    undefined,
    TEST_HS256_SECRET
  );
}

function api(path: string, init: RequestInit = {}) {
  return new Request(`https://gateway.test${path}`, init);
}

let worker: typeof import("./index").default;
async function gateway() {
  worker ??= (await import("./index")).default;
  return worker;
}

beforeEach(() => {
  downstreamCalls = [];
  identity.resolve.mockReset();
});

// ── Public routes ──────────────────────────────────────────────────────────

describe("public routes answer without a credential", () => {
  it.each([
    ["/health", "GET", 200],
    ["/api/v1/platform/effective-config/health", "GET", 200],
    ["/api/v1/host-ingestion", "GET", 410],
    ["/api/v1/host-ingestion", "POST", 410],
  ])("%s %s -> %i with no Authorization header", async (path, method, status) => {
    const response = await call(await gateway(), api(path, { method }), buildEnv());
    expect(response.status).toBe(status);
    expect(downstreamCalls).toEqual([]);
  });

  it("health ignores a forged tenant header and returns no tenant data", async () => {
    const response = await call(
      await gateway(),
      api("/health", { headers: { "x-tenant-id": TENANT_B, "x-user-id": "forged" } }),
      buildEnv()
    );
    expect(response.status).toBe(200);
    const body = (await response.json()) as Record<string, unknown>;
    expect(body.status).toBe("ok");
    expect(body.tenant_id ?? body.tenantId ?? null).toBeNull();
    expect(JSON.stringify(body)).not.toContain(TENANT_B);
    expect(downstreamCalls).toEqual([]);
  });
});

// ── Class-spread 401 matrix ────────────────────────────────────────────────

type DenialCase = {
  name: string;
  lane: string;
  path: string;
  method: string;
  status: number;
  error: string;
  code?: string;
  message?: string;
  env?: Record<string, unknown>;
};

const NO_TOKEN_CASES: DenialCase[] = [
  {
    name: "tenant-scoped knowledge read",
    lane: "main auth gate",
    path: "/api/v1/knowledge/search",
    method: "GET",
    status: 401,
    error: "Unauthorized: Missing JWT. All requests require Cf-Access-Jwt-Assertion or Authorization header.",
  },
  {
    name: "tenant-scoped forwarded billing read",
    lane: "main auth gate",
    path: "/api/v1/billing/usage",
    method: "GET",
    status: 401,
    error: "Unauthorized: Missing JWT. All requests require Cf-Access-Jwt-Assertion or Authorization header.",
  },
  {
    name: "tenant-optional entry",
    lane: "main auth gate",
    path: "/api/v1/entry",
    method: "GET",
    status: 401,
    error: "Unauthorized: Missing JWT. All requests require Cf-Access-Jwt-Assertion or Authorization header.",
  },
  {
    name: "operator-only key management",
    lane: "main auth gate (role gate is later)",
    path: "/api/v1/keys",
    method: "GET",
    status: 401,
    error: "Unauthorized: Missing JWT. All requests require Cf-Access-Jwt-Assertion or Authorization header.",
  },
  {
    name: "operator-only reconciliation",
    lane: "main auth gate (role gate is later)",
    path: "/api/v1/control-reconciliation",
    method: "GET",
    status: 401,
    error: "Unauthorized: Missing JWT. All requests require Cf-Access-Jwt-Assertion or Authorization header.",
  },
  {
    name: "governed host execution",
    lane: "main auth gate",
    path: "/api/v1/handoff/prepare",
    method: "POST",
    status: 401,
    error: "Unauthorized: Missing JWT. All requests require Cf-Access-Jwt-Assertion or Authorization header.",
  },
  {
    name: "governed semantic tool call",
    lane: "main auth gate",
    path: "/api/v1/spine-network/tools/spine.read",
    method: "POST",
    status: 401,
    error: "Unauthorized: Missing JWT. All requests require Cf-Access-Jwt-Assertion or Authorization header.",
  },
  {
    name: "governed approval decision",
    lane: "main auth gate",
    path: "/api/v1/govern/approvals/abc/decide",
    method: "POST",
    status: 401,
    error: "Unauthorized: Missing JWT. All requests require Cf-Access-Jwt-Assertion or Authorization header.",
  },
  {
    name: "MCP OAuth transport",
    lane: "early MCP resource-server gate",
    path: "/api/v1/mcp",
    method: "GET",
    status: 401,
    error: "unauthorized",
    message: "Bearer token required for MCP routes",
    // Without a resolvable OAuth surface the handler returns 503
    // oauth_configuration_unavailable BEFORE the Bearer check (recorded
    // finding). Supplying the two non-secret origins makes the 401 branch
    // reachable; no token is presented.
    env: {
      OAUTH_ISSUER: "https://auth.test.spineworkspace.com",
      OAUTH_RESOURCE: "https://mcp.test.spineworkspace.com",
    },
  },
  {
    name: "workspace canvas HTTP counterpart",
    lane: "early routeWorkspaceHttp gate",
    path: "/api/v1/workspace/canvas",
    method: "POST",
    status: 401,
    error: "authentication_required",
  },
  {
    name: "early capability introspection",
    lane: "resolveRequestAuthority",
    path: "/api/v1/capabilities",
    method: "GET",
    status: 401,
    error: "Unauthorized",
    code: "UNAUTHENTICATED",
  },
];

describe("every class rejects a missing credential with its documented 401", () => {
  it.each(NO_TOKEN_CASES)("$name ($lane) -> $status", async ({ path, method, status, error, code, message, env }) => {
    const response = await call(await gateway(), api(path, { method }), buildEnv(env));
    expect(response.status).toBe(status);
    const body = (await response.json()) as { error?: string; code?: string; message?: string };
    expect(body.error).toBe(error);
    if (code) expect(body.code).toBe(code);
    if (message) expect(body.message).toBe(message);
    // A credential-less request never reaches a downstream service.
    expect(downstreamCalls).toEqual([]);
  });

  it("a forged x-tenant-id cannot substitute for a credential", async () => {
    const response = await call(
      await gateway(),
      api("/api/v1/knowledge/search", { headers: { "x-tenant-id": TENANT_A, "x-user-id": USER_A } }),
      buildEnv()
    );
    expect(response.status).toBe(401);
    expect(downstreamCalls).toEqual([]);
  });

  it("records the MCP lane's fail-closed 503 before its Bearer check when OAuth is unconfigured", async () => {
    // FOUND WHILE BUILDING THIS MATRIX: /api/v1/mcp checks `mcpOAuth` before
    // the Authorization header. With no OAUTH_ISSUER/OAUTH_RESOURCE the route
    // returns 503 oauth_configuration_unavailable, not 401. That is fail-closed
    // (no data), but the missing-token invariant is not observable on this
    // route without deployment OAuth config.
    const response = await call(await gateway(), api("/api/v1/mcp"), buildEnv());
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: "oauth_configuration_unavailable" });
    expect(downstreamCalls).toEqual([]);
  });
});

// ── Forged bearer / forged identity headers ────────────────────────────────

describe("forged credentials and identity headers fail closed", () => {
  it("a signed-but-wrong-secret bearer token is rejected by real HS256 verification", async () => {
    const forged = await signJWT(
      {
        iss: APP_ISSUER,
        aud: APP_AUDIENCE,
        sub: USER_A,
        tenant_id: TENANT_A,
        role: "owner",
        scope: "full",
        exp: Math.floor(Date.now() / 1000) + 3600,
      },
      undefined,
      "not-the-deployment-secret"
    );
    const response = await call(
      await gateway(),
      api("/api/v1/knowledge/search", { headers: { authorization: `Bearer ${forged}` } }),
      buildEnv()
    );
    expect(response.status).toBe(401);
    expect((await response.json()) as { error: string }).toMatchObject({
      error: expect.stringContaining("Invalid Authorization Token"),
    });
    expect(downstreamCalls).toEqual([]);
  });

  it("an expired token is rejected", async () => {
    const expired = await appToken({ sub: USER_A, tenantId: TENANT_A, role: "owner", exp: Math.floor(Date.now() / 1000) - 60 });
    const response = await call(
      await gateway(),
      api("/api/v1/knowledge/search", { headers: { authorization: `Bearer ${expired}` } }),
      buildEnv()
    );
    expect(response.status).toBe(401);
    expect(downstreamCalls).toEqual([]);
  });

  it("valid token + forged x-tenant-id -> 403 TENANT_MISMATCH, never foreign data", async () => {
    const token = await appToken({ sub: USER_A, tenantId: TENANT_A, role: "owner" });
    const response = await call(
      await gateway(),
      api("/api/v1/knowledge/search", {
        headers: { authorization: `Bearer ${token}`, "x-tenant-id": TENANT_B },
      }),
      buildEnv()
    );
    expect(response.status).toBe(403);
    expect(await response.json()).toMatchObject({ code: "TENANT_MISMATCH" });
    expect(downstreamCalls).toEqual([]);
  });

  it("valid token + forged x-user-id -> 403 PRINCIPAL_MISMATCH", async () => {
    const token = await appToken({ sub: USER_A, tenantId: TENANT_A, role: "owner" });
    const response = await call(
      await gateway(),
      api("/api/v1/knowledge/search", {
        headers: { authorization: `Bearer ${token}`, "x-user-id": "someone-else" },
      }),
      buildEnv()
    );
    expect(response.status).toBe(403);
    expect(await response.json()).toMatchObject({ code: "PRINCIPAL_MISMATCH" });
    expect(downstreamCalls).toEqual([]);
  });

  it("positive control: a verified tenant-bound request reaches the downstream handler", async () => {
    const token = await appToken({ sub: USER_A, tenantId: TENANT_A, role: "owner" });
    const response = await call(
      await gateway(),
      api("/api/v1/billing/usage", { headers: { authorization: `Bearer ${token}` } }),
      buildEnv()
    );
    // Not a 401 for a missing-token reason: auth passed and BILLING ran.
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, tenant: TENANT_A });
    expect(downstreamCalls).toHaveLength(1);
    expect(downstreamCalls[0]).toMatchObject({ binding: "BILLING", tenantId: TENANT_A });
  });
});

// ── Product-session role gates (credential edge stubbed) ───────────────────

function productPrincipal(role: string) {
  return {
    userId: USER_A,
    email: "user-a@example.test",
    name: "User A",
    roles: [role],
    tenantId: TENANT_A,
    organizationId: null,
    needsTenantSelection: false,
    hostAdapter: null,
  };
}

function productEnv(role: string): Env {
  identity.resolve.mockResolvedValue(productPrincipal(role));
  return buildEnv({ DESCOPE_PROJECT_ID: "test-project" });
}

describe("product-session role gates (real guards, stubbed credential edge)", () => {
  it("real resolveRequestAuthority denies a cross-tenant selection -> 403 TENANT_MISMATCH", async () => {
    const response = await call(
      await gateway(),
      api("/api/v1/capabilities", {
        headers: { authorization: "Bearer product-session", "x-tenant-id": TENANT_B },
      }),
      productEnv("owner")
    );
    expect(response.status).toBe(403);
    expect(await response.json()).toMatchObject({ code: "TENANT_MISMATCH" });
    expect(identity.resolve).toHaveBeenCalledTimes(1);
    expect(downstreamCalls).toEqual([]);
  });

  it("a member cannot reach owner/admin key management -> 403 key_management_forbidden", async () => {
    const response = await call(
      await gateway(),
      api("/api/v1/keys", {
        headers: { authorization: "Bearer product-session", "x-tenant-id": TENANT_A },
      }),
      productEnv("member")
    );
    expect(response.status).toBe(403);
    expect(await response.json()).toMatchObject({ error: "key_management_forbidden" });
    // The role gate fires before the TENANTS owner call.
    expect(downstreamCalls).toEqual([]);
  });

  it("a member cannot reach operator reconciliation -> 403 platform_operator_required", async () => {
    const response = await call(
      await gateway(),
      api("/api/v1/control-reconciliation", {
        headers: { authorization: "Bearer product-session", "x-tenant-id": TENANT_A },
      }),
      productEnv("member")
    );
    expect(response.status).toBe(403);
    expect(await response.json()).toMatchObject({ error: "platform_operator_required" });
    expect(downstreamCalls).toEqual([]);
  });

  it("a legacy app token is not a product session: /api/v1/keys -> 401 product_session_required", async () => {
    // FOUND WHILE BUILDING THIS MATRIX: `verifiedProductUserId` is set only in
    // the product-identity branch. A valid legacy HS256 app token (even with
    // role=owner) has no product session, so operator/console routes reject it
    // 401 at the handler's first gate rather than reaching the owner/admin 403.
    // Fail-closed, but the status is 401 and the role gate is not the reason.
    const token = await appToken({ sub: USER_A, tenantId: TENANT_A, role: "owner" });
    const response = await call(
      await gateway(),
      api("/api/v1/keys", { headers: { authorization: `Bearer ${token}`, "x-tenant-id": TENANT_A } }),
      buildEnv()
    );
    expect(response.status).toBe(401);
    expect(await response.json()).toMatchObject({ error: "product_session_required" });
    expect(downstreamCalls).toEqual([]);
  });
});

// ── Recorded findings (documented defects, not accepted behaviour) ─────────

describe("recorded findings", () => {
  it("/metrics/signals no longer accepts an unverified bearer string", async () => {
    // WAS A DEFECT: the endpoint tested only that `Authorization` starts with "Bearer ", so an arbitrary string was
    // served SIGNAL_CACHE contents, BFF approval counts and pipeline latency. It is now operator-only: verified request
    // authority plus an active `platform_operators` grant, and it fails closed when the grant store is unreachable.
    //
    // This test used to assert the bypass (forged bearer -> 200). It now asserts the guard, so a future change cannot
    // quietly reopen it and still look green.
    const env = buildEnv({ ENABLE_SIGNALS: "false" });

    const missing = await call(await gateway(), api("/metrics/signals"), env);
    expect(missing.status).toBe(401);

    const forged = await call(
      await gateway(),
      api("/metrics/signals", { headers: { authorization: "Bearer definitely-not-a-verified-token" } }),
      env
    );
    expect(forged.status).not.toBe(200);
    expect([401, 403, 503]).toContain(forged.status);
    // Still no operational data reaches an unverified caller.
    expect(await forged.text()).not.toContain("recent_signals");
    expect(downstreamCalls).toEqual([]);
  });
});


// ── Pre-authentication quota identity ──────────────────────────────────────

describe("pre-authentication rate-limit identity", () => {
  it("ignores a client-supplied x-user-id when keying the AI throttle", async () => {
    // `x-user-id` is only trustworthy after this Gateway verifies a principal and rewrites the header itself. Before that
    // it is attacker-controlled, so using it as a quota key lets a caller burn someone else's allowance — or dodge their
    // own by rotating the header. Two requests that differ ONLY in that header must therefore hit the same throttle key.
    const keys: string[] = [];
    const recordingKv = {
      async get(key: string) {
        keys.push(key);
        return null;
      },
      async put(key: string) {
        keys.push(key);
      },
      async delete() {
        return undefined;
      },
    } as unknown as KVNamespace;

    const env = buildEnv({ RATE_LIMITS: recordingKv });
    const worker = await gateway();

    await call(
      worker,
      api("/api/v1/brainstorm", { method: "POST", headers: { "x-user-id": "attacker-one" } }),
      env
    );
    const firstPass = [...keys];
    keys.length = 0;

    await call(
      worker,
      api("/api/v1/brainstorm", { method: "POST", headers: { "x-user-id": "attacker-two" } }),
      env
    );
    const secondPass = [...keys];

    // The throttle must actually have run, or this proves nothing.
    expect(firstPass.length).toBeGreaterThan(0);
    // Same peer, different spoofed identity -> identical keys.
    expect(secondPass).toEqual(firstPass);
    // Keys are peer-scoped, and no caller-supplied identity leaks into them.
    expect(firstPass.every((key) => key.includes("ip:"))).toBe(true);
    expect(firstPass.some((key) => key.includes("attacker"))).toBe(false);
  });
});
