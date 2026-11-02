import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import type { ManagedConnectionIntent } from "@spineworkspace/contracts";
vi.mock("server-only", () => ({}));
const mocks = vi.hoisted(() => ({ auth: vi.fn(), gateway: vi.fn(), oidc: vi.fn(), start: vi.fn(), token: vi.fn(), revoke: vi.fn(), evict: vi.fn() }));
vi.mock("@/lib/marketplace/gateway-bff", () => ({ requireMarketplaceBffAuth: mocks.auth, gatewayFetchJson: mocks.gateway }));
vi.mock("@vercel/oidc", () => ({ getVercelOidcTokenSync: mocks.oidc }));
vi.mock("@vercel/connect", async (original) => ({ ...await original<typeof import("@vercel/connect")>(),
  startAuthorization: mocks.start, getTokenResponse: mocks.token, revokeToken: mocks.revoke, deleteTokenCacheEntry: mocks.evict,
}));
import { UserAuthorizationRequiredError } from "@vercel/connect";
import { authorizeConnectProvider, completeConnectAuthorization, disconnectConnectProvider, listConnectProviders } from "./runtime";
import { configuredConnectProvider, connectTokenParams } from "./registry";

const baseActor = { ok: true, bearer: "Bearer fixture-user", actorId: "person-a", tenantId: "tenant-a", workspaceId: "workspace-a" };
const prefix = "/api/v1/managed-connection-intents";
let actor = { ...baseActor };
let intents: ManagedConnectionIntent[];
let flows: Map<string, { nonce: string; version: number; consumed: boolean }>;
let order: string[];
const request = (path: string, body?: unknown) => new Request(`https://app.spineworkspace.com/api/connect/${path}`, {
  ...(body !== undefined ? { method: "POST", body: JSON.stringify(body) } : {}),
  headers: { origin: "https://app.spineworkspace.com", cookie: "iw_session=fixture" },
});
function seed(): ManagedConnectionIntent {
  const intent: ManagedConnectionIntent = { id: `intent-${intents.length + 1}`, tenantId: actor.tenantId, workspaceId: actor.workspaceId,
    ownerActorId: actor.actorId, providerKey: "notion", environment: "production", configurationVersion: "notion-mcp-v1",
    enabled: true, version: 1, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  intents.push(intent); return intent;
}
function owns(item: ManagedConnectionIntent) {
  return item.tenantId === actor.tenantId && item.workspaceId === actor.workspaceId && item.ownerActorId === actor.actorId;
}
function update(id: string, patch: Partial<ManagedConnectionIntent>) {
  const index = intents.findIndex((item) => item.id === id);
  intents[index] = { ...intents[index], ...patch }; return intents[index];
}
function callback() { return new Request(mocks.start.mock.calls.at(-1)![2].callbackUrl); }

beforeEach(() => {
  vi.resetAllMocks(); actor = { ...baseActor }; intents = []; flows = new Map(); order = [];
  vi.stubEnv("VERCEL", "1"); vi.stubEnv("VERCEL_ENV", "production");
  vi.stubEnv("NEON_AUTH_URL", "https://auth.example.test/neondb/auth");
  vi.stubEnv("SPINE_CONNECT_NOTION_UID", "notion/customer-connections");
  vi.stubEnv("SPINE_CONNECT_NOTION_SCOPES_JSON", '["default"]');
  vi.stubEnv("VERCEL_TOKEN", "operator-PAT-must-not-be-used");
  mocks.auth.mockImplementation(async () => ({ ...actor }));
  mocks.oidc.mockResolvedValue("project-oidc-only");
  mocks.start.mockResolvedValue({ url: "https://vercel.com/connect/authorize?request=opaque", request: "secret-request", verifier: "secret-verifier" });
  mocks.token.mockImplementation(async () => ({ token: "secret-provider-token", expiresAt: Date.now() + 60_000,
    connector: { uid: "notion/customer-connections", id: "scl_fixture", type: "oauth" }, metadata: { secret: "private-provider-data" } }));
  mocks.revoke.mockImplementation(async () => { order.push("revoke"); });
  mocks.evict.mockImplementation(() => { order.push("evict"); });
  mocks.gateway.mockImplementation(async (bearer, tenant, path, init) => {
    expect(bearer).toBe(actor.bearer); expect(tenant).toBe(actor.tenantId);
    order.push(`${init.method} ${path}`);
    const body = init.body ? JSON.parse(init.body) : undefined;
    const ok = (data: unknown) => ({ ok: true, status: 200, data: structuredClone(data) });
    const fail = (status = 404) => ({ ok: false, status, error: "not_found" });
    if (path.startsWith(`${prefix}?`)) return ok({ intents: intents.filter(owns) });
    if (path === prefix && init.method === "POST") return ok({ intent: intents.find(owns) ?? seed() });
    const [id, operation, flowId, consume] = path.slice(prefix.length + 1).split("/");
    let intent = intents.find((item) => item.id === id && owns(item));
    if (!intent) return fail();
    if (!operation) return ok({ intent });
    if (operation === "enable" || operation === "disable") {
      intent = update(id, { enabled: operation === "enable", version: intent.version + 1 });
      return ok({ intent });
    }
    if (operation === "flows" && !flowId) {
      if (!intent.enabled) return fail(409);
      const key = `flow-${flows.size + 1}`;
      flows.set(key, { nonce: "callback-nonce", version: intent.version, consumed: false });
      return ok({ flow: { id: key, intentId: id, nonce: "callback-nonce", intentVersion: intent.version, expiresAt: new Date(Date.now() + 600_000).toISOString() } });
    }
    if (operation === "flows" && consume === "consume") {
      const flow = flows.get(flowId);
      if (!flow || flow.nonce !== body.nonce || flow.consumed || flow.version !== intent.version || !intent.enabled) return fail(409);
      flow.consumed = true;
      return ok({ intent, flow: { id: flowId, intentId: id, consumedAt: new Date().toISOString() } });
    }
    return fail();
  });
});
afterEach(() => vi.unstubAllEnvs());

function status(response: Response) { return new URL(response.headers.get("location")!).searchParams.get("connection"); }

describe("Connect subject and registry policy", () => {
  it("derives a stable subject isolated across every identity boundary", () => {
    const provider = configuredConnectProvider("notion")!;
    const original = connectTokenParams(baseActor, "production", provider)!;
    expect(connectTokenParams(baseActor, "production", provider)).toEqual(original);
    const variations = [
      connectTokenParams({ ...baseActor, actorId: "person-b" }, "production", provider),
      connectTokenParams({ ...baseActor, workspaceId: "workspace-b" }, "production", provider),
      connectTokenParams({ ...baseActor, tenantId: "tenant-b" }, "production", provider),
      connectTokenParams(baseActor, "preview", provider),
      connectTokenParams(baseActor, "production", provider, { NEON_AUTH_URL: "https://other.example.test/auth" }),
    ];
    for (const value of variations) expect(value!.subject).not.toEqual(original.subject);
    expect(original).toMatchObject({ subject: { type: "user", issuer: "https://auth.example.test/neondb/auth" }, scopes: ["default"], resources: ["https://mcp.notion.com/mcp"] });
    expect(JSON.stringify(original)).not.toContain("person-a");
  });
  it.each(['[]', '["*"]', '["read"]', '["default","ema_issuer:manage"]', 'invalid'])("rejects an unverified scope policy %s", (scopes) => {
    vi.stubEnv("SPINE_CONNECT_NOTION_SCOPES_JSON", scopes);
    expect(configuredConnectProvider("notion")).toBeNull();
  });
});

describe("Connect Web authority and lifecycle", () => {
  it("starts authorization for only the current user and returns no verifier", async () => {
    const response = await authorizeConnectProvider(request("authorize", { providerKey: "notion" }));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: "authorization_required", authorizationUrl: "https://vercel.com/connect/authorize?request=opaque" });
    expect(mocks.auth).toHaveBeenCalledWith(expect.any(Request));
    expect(mocks.start).toHaveBeenCalledWith("notion/customer-connections", expect.objectContaining({ subject: expect.objectContaining({ type: "user" }) }), expect.objectContaining({ vercelToken: "project-oidc-only" }));
    expect(callback().url).toMatch(/^https:\/\/app.spineworkspace.com\/api\/connect\/callback\?/);
    expect(mocks.gateway.mock.calls.map((call) => call[3].body ?? "").join(" ")).not.toMatch(/secret-|project-oidc|operator-PAT/);
  });
  it.each(["uid", "scopes", "subject", "tenantId", "returnUrl", "environment"])("rejects browser supplied %s", async (field) => {
    const response = await authorizeConnectProvider(request("authorize", { providerKey: "notion", [field]: "attacker" }));
    expect(response.status).toBe(400); expect(mocks.gateway).not.toHaveBeenCalled(); expect(mocks.start).not.toHaveBeenCalled();
  });
  it("rejects cross-origin mutation before authority or provider calls", async () => {
    const req = request("authorize", { providerKey: "notion" }); req.headers.set("origin", "https://attacker.test");
    expect((await authorizeConnectProvider(req)).status).toBe(403); expect(mocks.auth).not.toHaveBeenCalled();
  });
  it("never provisions or starts a provider grant when Web auth is denied", async () => {
    mocks.auth.mockResolvedValue({ ok: false, status: 403 });
    expect((await authorizeConnectProvider(request("authorize", { providerKey: "notion" }))).status).toBe(403);
    expect(mocks.gateway).not.toHaveBeenCalled(); expect(mocks.oidc).not.toHaveBeenCalled();
  });
  it.each(["registry", "oidc", "runtime", "issuer"])("fails honestly with missing %s and never uses an operator PAT", async (missing) => {
    if (missing === "registry") vi.stubEnv("SPINE_CONNECT_NOTION_UID", "");
    if (missing === "oidc") mocks.oidc.mockRejectedValue(new Error("sensitive error"));
    if (missing === "runtime") vi.stubEnv("VERCEL_ENV", "");
    if (missing === "issuer") { vi.stubEnv("NEON_AUTH_URL", ""); vi.stubEnv("NEXT_PUBLIC_NEON_AUTH_URL", ""); }
    const response = await authorizeConnectProvider(request("authorize", { providerKey: "notion" }));
    expect(response.status).toBe(503); expect(mocks.start).not.toHaveBeenCalled(); expect(mocks.gateway).not.toHaveBeenCalled();
    expect(await response.text()).not.toMatch(/sensitive|operator-PAT/);
  });
  it("consumes a callback once and verifies live authorization before redirect", async () => {
    await authorizeConnectProvider(request("authorize", { providerKey: "notion" }));
    const req = callback();
    expect(status(await completeConnectAuthorization(req))).toBe("connected");
    expect(mocks.token).toHaveBeenCalledWith("notion/customer-connections", expect.any(Object), { vercelToken: "project-oidc-only", forceRefresh: true });
    expect(status(await completeConnectAuthorization(req))).toBe("expired");
    expect(mocks.token).toHaveBeenCalledTimes(1);
  });
  it.each(["actorId", "tenantId", "workspaceId"])("rejects callback replay under another %s before token access", async (field) => {
    await authorizeConnectProvider(request("authorize", { providerKey: "notion" }));
    const req = callback(); actor = { ...actor, [field]: "different" };
    expect(status(await completeConnectAuthorization(req))).toBe("failed"); expect(mocks.token).not.toHaveBeenCalled();
  });
  it("invalidates an old flow when disconnected", async () => {
    await authorizeConnectProvider(request("authorize", { providerKey: "notion" })); const req = callback();
    await disconnectConnectProvider(request("disconnect", { providerKey: "notion" }));
    expect(status(await completeConnectAuthorization(req))).toBe("expired"); expect(mocks.token).not.toHaveBeenCalled();
  });
  it("rejects a callback in another runtime environment without consuming its nonce", async () => {
    await authorizeConnectProvider(request("authorize", { providerKey: "notion" })); const req = callback();
    vi.stubEnv("VERCEL_ENV", "preview");
    expect(status(await completeConnectAuthorization(req))).toBe("failed");
    expect([...flows.values()][0].consumed).toBe(false);
    expect(mocks.token).not.toHaveBeenCalled();
  });
  it("does not label callback completion connected without live provider authorization", async () => {
    await authorizeConnectProvider(request("authorize", { providerKey: "notion" }));
    mocks.token.mockRejectedValue(new UserAuthorizationRequiredError("secret provider error"));
    expect(status(await completeConnectAuthorization(callback()))).toBe("authorization_required");
  });
  it.each(["https://attacker.test/authorize", "https://vercel.com@attacker.test/", "http://vercel.com/", "https://vercel.com:444/", "https://vercel.com/connect?verifier=secret"])("rejects unsafe authorization destination %s", async (url) => {
    mocks.start.mockResolvedValue({ url, verifier: "secret-verifier" });
    const response = await authorizeConnectProvider(request("authorize", { providerKey: "notion" }));
    expect(response.status).toBe(502); expect(await response.text()).not.toContain("secret-verifier");
  });
  it("does not equate an intent with authorization, and exposes only sanitized live metadata", async () => {
    expect((await (await listConnectProviders(request("providers"))).json()).providers[0].status).toBe("not_connected");
    expect(mocks.token).not.toHaveBeenCalled(); seed();
    const response = await listConnectProviders(request("providers")); const text = await response.text();
    expect(JSON.parse(text).providers[0].status).toBe("connected");
    expect(text).not.toMatch(/secret-provider-token|private-provider-data|grantedScopes|project-oidc|ownerActorId/);
  });
  it("does not return connected if intent was disabled during the token check", async () => {
    const intent = seed(); mocks.token.mockImplementation(async () => {
      update(intent.id, { enabled: false, version: 2 });
      return { token: "secret-provider-token", expiresAt: Date.now() + 60_000, connector: { uid: "notion/customer-connections" } };
    });
    expect((await (await listConnectProviders(request("providers"))).json()).providers[0].status).toBe("error");
  });
  it("disables first and revokes only the same user subject", async () => {
    seed(); const response = await disconnectConnectProvider(request("disconnect", { providerKey: "notion" }));
    expect(await response.json()).toEqual({ status: "disabled", disabled: true, revoked: true });
    expect(order.findIndex((entry) => entry.endsWith("/disable"))).toBeLessThan(order.indexOf("revoke"));
    expect(mocks.revoke).toHaveBeenCalledWith("notion/customer-connections", { subject: connectTokenParams(actor, "production", configuredConnectProvider("notion")!)!.subject }, { vercelToken: "project-oidc-only" });
    expect(mocks.evict).toHaveBeenCalledTimes(2);
  });
  it.each(["revoke", "oidc", "registry"])("reports a disabled intent even when %s fails", async (mode) => {
    seed();
    if (mode === "revoke") mocks.revoke.mockRejectedValue(new Error("secret-token private-provider-data"));
    if (mode === "oidc") mocks.oidc.mockRejectedValue(new Error("no project token"));
    if (mode === "registry") vi.stubEnv("SPINE_CONNECT_NOTION_UID", "");
    const response = await disconnectConnectProvider(request("disconnect", { providerKey: "notion" }));
    expect(response.status).toBe(503); const text = await response.text();
    expect(JSON.parse(text)).toMatchObject({ disabled: true, revoked: false });
    expect(text).not.toMatch(/secret-token|private-provider-data|no project token/);
    expect(intents[0].enabled).toBe(false);
  });
  it("reconnect explicitly enables a disabled intent and creates a new flow", async () => {
    const intent = seed(); update(intent.id, { enabled: false });
    expect((await authorizeConnectProvider(request("authorize", { providerKey: "notion" }))).status).toBe(200);
    expect(intents[0].enabled).toBe(true); expect(intents[0].version).toBe(2);
  });
});
