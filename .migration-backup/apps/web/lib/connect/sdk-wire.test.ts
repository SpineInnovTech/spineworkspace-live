import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { startAuthorization, getTokenResponse, revokeToken, deleteTokenCacheEntry } from "@vercel/connect";
import { getVercelOidcTokenSync } from "@vercel/oidc";
import { configuredConnectProvider, connectTokenParams } from "./registry";

// Exercise the installed SDK's real root APIs over a local HTTP fixture. No
// provider request, Vercel token request or external network call is performed.
const actor = { bearer: "Bearer web-session", actorId: "person", tenantId: "tenant", workspaceId: "workspace" };
const connector = "notion/customer-connections";
let requests: Array<{ url: string; method: string; headers: Headers; body: unknown }>;
beforeEach(() => {
  vi.stubEnv("SPINE_CONNECT_NOTION_UID", connector);
  vi.stubEnv("SPINE_CONNECT_NOTION_SCOPES_JSON", '["default"]');
  vi.stubEnv("NEON_AUTH_URL", "https://auth.example.test/neondb/auth");
  requests = [];
  vi.stubGlobal("fetch", vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input);
    requests.push({ url, method: init?.method ?? "GET", headers: new Headers(init?.headers), body: JSON.parse(String(init?.body)) });
    if (url.includes("/authorize/")) return Response.json({ url: "https://vercel.com/connect/authorize?request=fixture", request: "sdk-request", verifier: "sdk-verifier" });
    if (init?.method === "DELETE") return new Response(null, { status: 204 });
    return Response.json({ token: "provider-token", expiresAt: Date.now() + 60_000, connector: { id: "scl_fixture", uid: connector, type: "oauth" } });
  }));
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

describe("installed Connect 2.7 root API wire contract", () => {
  it("requires project OIDC without falling back to an operator token or network refresh", () => {
    vi.stubEnv("VERCEL_OIDC_TOKEN", "");
    vi.stubEnv("VERCEL_TOKEN", "operator-token-not-authority-for-users");
    expect(() => getVercelOidcTokenSync()).toThrow();
    expect(requests).toEqual([]);
  });
  it("sends the same scoped user subject for consent, fresh verification and revocation", async () => {
    const provider = configuredConnectProvider("notion")!;
    const params = connectTokenParams(actor, "production", provider)!;
    const callbackUrl = "https://app.spineworkspace.com/api/connect/callback?flowId=flow";
    const authorization = await startAuthorization(connector, params, { vercelToken: "project-oidc", callbackUrl });
    expect(authorization.verifier).toBe("sdk-verifier");
    const token = await getTokenResponse(connector, params, { vercelToken: "project-oidc", forceRefresh: true });
    expect(token.token).toBe("provider-token");
    deleteTokenCacheEntry(connector, params);
    await revokeToken(connector, { subject: params.subject }, { vercelToken: "project-oidc" });
    expect(requests).toHaveLength(3);
    expect(requests.map(({ url }) => new URL(url).hostname)).toEqual(["api.vercel.com", "api.vercel.com", "api.vercel.com"]);
    expect(requests[0].url).toContain("/v1/connect/authorize/notion%2Fcustomer-connections");
    expect(requests[1].url).toContain("/v1/connect/token/notion%2Fcustomer-connections");
    expect(requests[2].url).toContain("/v1/connect/connectors/notion%2Fcustomer-connections/tokens");
    for (const req of requests) {
      expect(req.headers.get("authorization")).toBe("Bearer project-oidc");
      expect(req.body).toMatchObject({ subject: params.subject });
      expect(JSON.stringify(req.body)).not.toMatch(/web-session|provider-token|sdk-verifier/);
    }
    expect(requests[0].body).toMatchObject({ returnUrl: callbackUrl, scopes: ["default"], resources: ["https://mcp.notion.com/mcp"] });
    expect(requests[1].body).toMatchObject({ scopes: ["default"], resources: ["https://mcp.notion.com/mcp"] });
    expect(requests[2].method).toBe("DELETE");
  });
});
