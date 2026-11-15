import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { readFileSync } from "node:fs";
import { URL as NodeURL } from "node:url";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { clearNeonAuthJwksCache } from "@spineworkspace/types";
import { DEFAULT_WORKSPACE_INTELLIGENCE_POLICY } from "@spineworkspace/contracts";
const seam = vi.hoisted(() => ({ fetch: vi.fn(), incoming: new Headers(), generate: vi.fn(), stream: vi.fn() }));
vi.mock("next/headers", () => ({ headers: async () => seam.incoming }));
vi.mock("@/lib/server/gateway-transport", async original => ({
  ...await original<typeof import("@/lib/server/gateway-transport")>(),
  configuredGatewayOrigin: () => "https://gateway.fixture.test",
  resolveGatewayFetcher: async () => seam.fetch,
}));
vi.mock("@spineworkspace/cloudflare-adapters", async original => ({
  ...await original<typeof import("@spineworkspace/cloudflare-adapters")>(),
  createTenantModelGateway: () => ({ generate: seam.generate, stream: seam.stream }),
}));
import gateway from "../../../../../services/gateway/src/index";
import { handleWorkspaceTwinOperation } from "../../../../../services/intelligence/src/console/workspace-twin";
import { changeIntelligenceControl } from "../../../../../services/intelligence/src/console/workspace-policy";
import { resetIntelligenceCatalogCache } from "../../../../../services/intelligence/src/lib/model-inventory";
import { POST } from "./route";
let raw: DatabaseSync, token: string, failReadback: boolean, changeWorkspace: boolean;
const calls: { path: string; headers: Headers; body: unknown }[] = [];
const scope = { tenantId: "tenant-a", workspaceId: "workspace-a", principalId: "person-a", role: "owner" };
beforeEach(async () => {
  raw = new DatabaseSync(":memory:"); failReadback = false; changeWorkspace = false; calls.length = 0;
  for (const file of ["services/tenants/migrations/0001_init_tenants.sql", "services/intelligence/migrations/0005_workspace_intelligence_console.sql"])
    raw.exec(readFileSync(new NodeURL(`../../../../../${file}`, import.meta.url), "utf8"));
  raw.exec(`ALTER TABLE tenant_users ADD COLUMN principal_id TEXT;
    INSERT INTO tenants(id,name,slug) VALUES('tenant-a','Fixture','fixture');
    INSERT INTO workspaces(id,tenant_id,name) VALUES('workspace-a','tenant-a','Fixture');
    INSERT INTO tenant_users(id,tenant_id,principal_id,email,role,metadata) VALUES('membership-a','tenant-a','person-a','person-a@example.test','owner','{"department":"sales"}');
    CREATE TABLE active_work_context(tenant_id TEXT,user_id TEXT,route TEXT,department TEXT,context_id TEXT,view_id TEXT,entity_id TEXT,work_id TEXT,expires_at TEXT);
    INSERT INTO active_work_context VALUES('tenant-a','person-a','/workspace/work/sales/dashboard','sales','ctx','dashboard',NULL,'work-a','2099-01-01T00:00:00Z');`);
  const statement = (query: string, values: SQLInputValue[] = []) => ({
    bind: (...args: SQLInputValue[]) => statement(query, args),
    async first() { return raw.prepare(query).get(...values) ?? null; },
    async all() { return { success: true, results: raw.prepare(query).all(...values) }; },
    async run() { return { success: true, meta: { changes: Number(raw.prepare(query).run(...values).changes) } }; },
  });
  const db = { prepare: statement, async batch(statements: ReturnType<typeof statement>[]) {
    raw.exec("BEGIN"); try { const results = []; for (const stmt of statements) results.push(await stmt.run()); raw.exec("COMMIT"); return results; } catch (error) { raw.exec("ROLLBACK"); throw error; }
  } } as unknown as D1Database;
  const policy = structuredClone(DEFAULT_WORKSPACE_INTELLIGENCE_POLICY); policy.routing.enabled = true; policy.contributors = ["planner"];
  await changeIntelligenceControl(db, scope, { revision: 0, requestKey: "fixture-routing", policy });
  const issuer = "https://identity.fixture.test/auth", secret = "fixture-private-twin-service";
  const keys = await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"]);
  const jwk = { ...await crypto.subtle.exportKey("jwk", keys.publicKey), kid: "fixture-twin", alg: "EdDSA", use: "sig" };
  const header = Buffer.from(JSON.stringify({ alg: "EdDSA", kid: "fixture-twin" })).toString("base64url");
  const payload = Buffer.from(JSON.stringify({ iss: issuer, aud: issuer, sub: scope.principalId, email: "person-a@example.test", exp: Math.floor(Date.now()/1000)+600 })).toString("base64url");
  token = `${header}.${payload}.${Buffer.from(await crypto.subtle.sign("Ed25519", keys.privateKey, new TextEncoder().encode(`${header}.${payload}`))).toString("base64url")}`;
  const catalog = { openrouter: { id: "openrouter", name: "Fixture", env: ["OPENROUTER_API_KEY"], npm: "@openrouter/ai-sdk-provider", api: "https://provider.fixture/v1", models: { "fixture-model": { id: "fixture-model", name: "Fixture model", tool_call: true, limit: { context: 128000, output: 4096 }, cost: { input: 0, output: 0 } } } } };
  vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL) => {
    const url = input instanceof Request ? input.url : String(input);
    if (url === `${issuer}/.well-known/jwks.json`) return Response.json({ keys: [jwk] });
    if (url === "https://catalog.fixture.test/models") return Response.json(catalog);
    throw new Error("Unexpected fixture network");
  }));
  const ownerEnv = { DB: db, SERVICE_SECRET: secret, OPENROUTER_API_KEY: "fixture-model", MODELS_DEV_CATALOG_URL: "https://catalog.fixture.test/models", PIPELINE: { fetch: async () => Response.json({ version: "context-graph.v1", scope: { tenantId: scope.tenantId, workspaceId: scope.workspaceId, principalId: scope.principalId }, observedAt: "2026-11-11T00:00:00Z", nodes: [], edges: [], truncated: false }) } };
  const env = { ENVIRONMENT: "test", NEON_AUTH_URL: issuer, DB: db, SERVICE_SECRET: secret, INTELLIGENCE: { fetch: (request: Request) => handleWorkspaceTwinOperation(request, ownerEnv) }, ALLOWED_ORIGINS: "https://app.fixture.test", TENANT_RATE_LIMITER: { limit: async () => ({ success: true }) }, RATE_LIMITS: { get: async () => "0", put: async () => undefined } };
  seam.fetch.mockReset().mockImplementation(async (input: RequestInfo | URL, init?: RequestInit) => {
    const incoming = new Request(input, init), path = new URL(incoming.url).pathname;
    calls.push({ path, headers: new Headers(incoming.headers), body: incoming.body ? await incoming.clone().json() : undefined });
    if (changeWorkspace && path.includes("/cognitive/twin/")) { changeWorkspace = false; raw.exec("UPDATE workspaces SET id='other-workspace'"); }
    if (failReadback && path.includes("/twin/plans/")) { failReadback = false; return Response.json({ error: "readback_unavailable" }, { status: 503 }); }
    return gateway.fetch(incoming, env as never, { waitUntil: vi.fn(), passThroughOnException: vi.fn() } as never);
  });
  seam.generate.mockReset().mockResolvedValue({ content: "Fixture read-only plan", model: "fixture-model", provider: "openrouter" });
  seam.stream.mockReset().mockImplementation(async function* () { yield { content: "Fixture completed answer" }; });
  resetIntelligenceCatalogCache(); clearNeonAuthJwksCache();
});
afterEach(() => { raw.close(); vi.unstubAllGlobals(); resetIntelligenceCatalogCache(); clearNeonAuthJwksCache(); });
const send = (body: unknown, bearer = token, extra: Record<string,string> = {}) => {
  const request = new Request("https://app.fixture.test/api/twin", { method: "POST", headers: { authorization: `Bearer ${bearer}`, origin: "https://app.fixture.test", "content-type": "application/json", ...extra }, body: JSON.stringify(body) });
  seam.incoming = request.headers; return POST(request);
};
it("routes a verified user's text question with current workspace and no invented confidence", async () => {
  const response = await send({ action: "ask", prompt: "Review text I supply" });
  expect(response.status).toBe(200); const value = await response.json();
  expect(value).toMatchObject({ success: true, response: "Fixture completed answer", canonicalAuthority: false, scope: { workspaceId: scope.workspaceId } });
  expect(value).not.toHaveProperty("confidence");
  const call = calls.find(call => call.path.endsWith("/twin/ask"));
  expect(call?.headers.get("x-expected-workspace-id")).toBe(scope.workspaceId);
  expect(call?.body).toEqual({ query: "Review text I supply" });
});
it("sends the strict empty signals input and returns actual observation metadata", async () => {
  const response = await send({ action: "signals" }); expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ source: "canonical_admission", inferencePerformed: false, signals: [] });
  expect(calls.find(call => call.path.endsWith("/twin/signals"))?.body).toEqual({});
});
it("requires a stable request key and confirms the exact saved plan through independent readback", async () => {
  expect((await send({ action: "assign", prompt: "Prepare review" })).status).toBe(400);
  const body = { action: "assign", prompt: "Prepare review", request_key: "fixture-stable-request" };
  failReadback = true; expect((await send(body)).status).toBe(503); expect(seam.generate).toHaveBeenCalledOnce();
  const response = await send(body); expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ success: true, result: { proposal: { executionAuthorized: false, text: "Fixture read-only plan" } } });
  expect(seam.generate).toHaveBeenCalledOnce(); expect(calls.filter(call => call.path.includes("/twin/plans/"))).toHaveLength(2);
});
it("rejects forged identity and current membership revocation before inference", async () => {
  expect((await send({ action: "ask", query: "Read" }, "forged.invalid.signature")).status).toBe(401);
  raw.exec("UPDATE tenant_users SET status='revoked'");
  expect([401,403]).toContain((await send({ action: "ask", query: "Read" })).status);
  expect(seam.stream).not.toHaveBeenCalled(); expect(seam.generate).not.toHaveBeenCalled();
});
it("refuses scope drift, authority-shaped input and cross-site writes", async () => {
  expect((await send({ action: "ask", query: "Read", context: { tenantId: "foreign", role: "owner" } })).status).toBe(400);
  expect((await send({ action: "ask", query: "Read" }, token, { origin: "https://foreign.test" })).status).toBe(403);
  changeWorkspace = true; expect((await send({ action: "ask", query: "Read" })).status).toBe(409);
  expect(seam.stream).not.toHaveBeenCalled();
});
