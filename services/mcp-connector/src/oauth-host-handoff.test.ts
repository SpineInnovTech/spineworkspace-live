import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const identity = vi.hoisted(() => ({ claims: null as null | { sub: string; email: string; exp: number } }));
vi.mock("@spineworkspace/types", async original => ({
  ...await original<typeof import("@spineworkspace/types")>(), verifyNeonAuthJwt: vi.fn(async () => identity.claims),
}));
import { handleOAuthLogin, type OAuthAuthServerEnv } from "./lib/oauth-auth-server";

const origin = "https://auth.example.test", provider = "https://identity.example.test/auth";
let store: Map<string, string>, env: OAuthAuthServerEnv, fetcher: ReturnType<typeof vi.fn>, members: Array<{ user_id: string; tenant_id: string; role: string }>, records: unknown[];
const time = Date.parse("2026-11-01T12:00:00Z");
function seed(id = "txn-fixture", extra: Record<string, unknown> = {}) {
  store.set(`oauth_txn:${id}`, JSON.stringify({ txn_id: id, client_id: "registered-client", redirect_uri: "https://client.example.test/callback",
    scope: "mcp:tools continuity:observe", consent_nonce: "fixture-consent-nonce", client_state: "client-state", created_at: Math.floor(Date.now() / 1000), ...extra }));
  return id;
}
beforeEach(() => {
  vi.useFakeTimers(); vi.setSystemTime(time); store = new Map();
  identity.claims = { sub: "verified-member", email: "member@example.test", exp: Math.floor(Date.now() / 1000) + 900 };
  members = [];
  records = []; // membership rows of any status; a new person has none
  env = { OAUTH_ISSUER: origin, WEB_APP_URL: "https://app.example.test", NEON_AUTH_URL: provider, OAUTH_HS256_SECRET: "local-fixture-cookie-signing-key",
    MCP_EXTERNAL_OAUTH_ENABLED: "true", OAUTH_STATE_KV: { get: async key => store.get(key) ?? null,
      put: async (key, value) => { store.set(key, value); }, delete: async key => { store.delete(key); } },
    DB: { prepare: vi.fn((sql: string) => ({ bind: vi.fn(() => ({ all: async () => ({ results: sql.includes("status = 'active'") ? members : records }) })) })) } as unknown as D1Database };
  fetcher = vi.fn(async (url: string) => {
    if (url.endsWith("/sign-in/email")) return new Response(JSON.stringify({ user: { emailVerified: true }, token: "opaque-provider-session" }), {
      headers: { "content-type": "application/json", "set-cookie": "neon_fixture=private; Path=/; HttpOnly" },
    });
    if (url.endsWith("/token")) return Response.json({ token: "fixture.signed.credential" });
    throw new Error("Unexpected provider endpoint");
  });
  vi.stubGlobal("fetch", fetcher); seed();
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.clearAllMocks(); });
async function open(txn = "txn-fixture", method = "") {
  const response = await handleOAuthLogin(new Request(`${origin}/oauth/login?txn=${txn}${method ? `&method=${method}` : ""}`), env);
  const html = await response.text();
  return { response, html, txn, nonce: html.match(/name="login_nonce" value="([^"]+)"/)?.[1] ?? "",
    cookie: response.headers.get("set-cookie")?.split(";")[0] ?? "" };
}
type Binding = Awaited<ReturnType<typeof open>>;
async function post(binding: Binding, fields: Record<string, string>) {
  return handleOAuthLogin(new Request(`${origin}/oauth/login`, { method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", origin, cookie: binding.cookie },
    body: new URLSearchParams({ txn: binding.txn, login_nonce: binding.nonce, ...fields }) }), env);
}

describe("OAuth host onboarding hand-off", () => {
  it("redirects a verified sign-in without membership to web onboarding and extends the transaction", async () => {
    const binding = await open("txn-fixture", "password");
    const response = await post(binding, { action: "password", email: "member@example.test", password: "fixture-password" });
    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toBe("https://app.example.test/login?next=%2Fauth%2Fhost%3Ftxn%3Dtxn-fixture");
    expect(response.headers.get("cache-control")).toBe("no-store");
    const stored = JSON.parse(store.get("oauth_txn:txn-fixture")!);
    expect(typeof stored.handoff_until).toBe("number");
    expect(stored.handoff_until).toBeGreaterThan(Math.floor(Date.now() / 1000));
  });

  it.each([
    ["revoked", [{ present: 1 }]],
    ["inactive under a shared email", [{ present: 1 }]],
  ])("keeps the guidance page for a %s person, so the hand-off cannot loop", async (_case, existing) => {
    records = existing;
    const binding = await open("txn-fixture", "password");
    const response = await post(binding, { action: "password", email: "member@example.test", password: "fixture-password" });
    expect(response.status).toBe(403);
    expect(response.headers.get("location")).toBeNull();
    expect(await response.text()).toContain("No active workspace membership");
  });

  it("points the sign-in page's sign-up link at the web onboarding hand-off", async () => {
    const view = await open();
    expect(view.response.status).toBe(200);
    expect(view.html).toContain("/signup?next=%2Fauth%2Fhost%3Ftxn%3Dtxn-fixture");
  });

  it("keeps the 403 onboarding guidance when WEB_APP_URL is not configured", async () => {
    env.WEB_APP_URL = undefined;
    const binding = await open("txn-fixture", "password");
    const response = await post(binding, { action: "password", email: "member@example.test", password: "fixture-password" });
    expect(response.status).toBe(403);
    expect(response.headers.get("location")).toBeNull();
    expect(await response.text()).toContain("No active workspace membership");
  });

  it("accepts a transaction past the base TTL while its handoff window is open", async () => {
    const created = Math.floor(time / 1000);
    seed("txn-handoff", { handoff_until: created + 3600 });
    vi.setSystemTime(time + 601000);
    const view = await open("txn-handoff");
    expect(view.response.status).toBe(200);
    expect(view.html).toContain("Sign in to connect your AI app");
  });
});
