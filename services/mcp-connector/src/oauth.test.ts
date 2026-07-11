import { describe, it, expect, vi, beforeEach, beforeAll } from "vitest";
import app from "./index";
<<<<<<< HEAD
import { signJWT } from "../../gateway/src/lib/jwt";
=======
import { signJWT } from "./lib/oauth-jwt";
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688

function createOAuthEnv(overrides: Record<string, unknown> = {}) {
  const store = new Map<string, string>();
  return {
    ENVIRONMENT: "test",
    MCP_OAUTH_REQUIRED: "true",
    OAUTH_ISSUER: "https://auth.integratewise.ai",
    OAUTH_RESOURCE: "https://mcp.integratewise.ai",
    MCP_CONNECTOR_API_KEY: "test-mcp-key",
    OAUTH_PRIVATE_KEY: process.env.OAUTH_PRIVATE_KEY,
    MCP_IDEMPOTENCY: {
      get: vi.fn(async (key: string) => store.get(key) || null),
      put: vi.fn(async (key: string, value: string) => {
        store.set(key, value);
      }),
      delete: vi.fn(async (key: string) => {
        store.delete(key);
      }),
      _store: store,
    },
    KNOWLEDGE: { fetch: vi.fn() },
    ...overrides,
  } as any;
}

describe("MCP Connector - OAuth Resource Server", () => {
  beforeAll(() => {
    process.env.OAUTH_PRIVATE_KEY = JSON.stringify({
      kty: "RSA",
      n: "tHFqV3Q9zlkvFsjTXm0bhlwDoND4OJSbmyahtehe-x_kGgYfzmF9oHFAD7ptrIDQCEcepjccDRvm-LdSZBshsnFyAYFmwbWU9G8nE5iIQ0lsZIRsUnDNDi6mr82GQOPYlRnJ5wHFrMajD5ApsmfrPiZYDAddb7Dv84ptaCKq1oQ4iOJ1UsN4PtMg3CajOjpP7VftU_r5b86OQYUp7gajzcaNAjw09-78QO7XA5GO4zO-BSzpI7dV8LfJMDfnYPc1XzHqd3kqbzoBYp1X97nGXGPwKLlSab1IfXsl3crfmqc1CCd4EGCE4dDFstt3eBErdQfSRRjLeZhA5XwUyYQ3Hw",
      e: "AQAB",
      d: "EHGvi8XDpiz5fh2SKa5OzllPWVYB8QIWBjcokI_bLA6VdoutVV0MGlWHzYcjXI-mpcJ5eBNYopcy3uKyBv5z_TOafKmiyC94oigJCx-g92TXFHf--SpffZXhye60d_BrufbOMBe4wIyfqpjsO959kT3kU0BOkxGwZGTuoIlcQU1G7svU_avxc5ykeB-faI64b9dHmaaiWoElcApJBv9aBee49fWy2J18h-mEn7rubII-zPhR0rULGafaNf0o5JFX7tH2IXvFuwVdPOVhA6j6aK1KWvvIRAxG6kyEw8QEqU_s75AImNXWXK7DQnPdCMMR59OjLh4sNOG8nAXqHQvicQ",
      p: "8-ps3LbmucMMZH8Z49YmkNvPkyTYfjpURj2knnVOC4mOS5h0AiHqWlRT7fEoselAlDe4Zj2nNSQhuKTZ4LZ9DNYMGQywB7JVtMQzwaJ6lzxknln94QTL8ZTgkcspO3Rv4jFBT3EhnJt1E1oDse-ymVCK5AevJb8FXATG-np-zJE",
      q: "vWH32EgnRxt680f6h4hVdK1JtdmR4eGuJe5UL8Z1YnDZ5eoADrtXzVlTSNw_7BwPyFgRvfv-QzAzvgopdaD5DfmaiVLfSWjE06BhD7LAxxxo49oVxCuXDMYJnNN7XhjGWOI3WyRRLhOaV_X-xxIFFkBIbEoVxZLijjgEwg4gYK8",
      dp: "q3xZZSPCO0ACanVhwmlBW_7uhUkWXEiuD2QvZKicYkgnnsZkaUtm9HLtPxCZx9tx58L1Bgy6jgYFH0fnVrF2YZvrjYD6Ea8zyo9WxABzp_hx1VL3x0gUCpjc-iOXrZFDSAfRHwUu2GgDe8OBbYxUSK3zuDYe0a7nGbbSHjAZDcE",
      dq: "c6nTzxoyMvGLo-3ACuqvFnWHYTMiL8y_qZbnf847fwXhbtP9eQHeXCJEBWnO-Isi8H8pRtkSr0JPN6_JJnhL48cgJOKiUJlWLNH0tbu8lV66iP528LqWpEyHLmrTG-MRsNNob5e8pOGAEFzDYB2XUcGs-cY9ic9t4uI_ta0fBS0",
      qi: "ebfxD62OtmMD_8G8WzYG57NUdSIpOBtOyOa1gL1xpXVupOBQ-n8GHGISPqX__mIqMmoLgJ-sGxQY8Cx-uyfI2jFOa_4K32cKHG3BlQruKtGRIFSl7f4KwZ5u6ZjdhH_MQ-mJSynuFZ9KW9yJFEPVizYKy_zZ3ttdHwugrXtlVNQ",
      kid: "iw-oauth-key-1",
      alg: "RS256",
      use: "sig",
    });
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns protected resource metadata", async () => {
    const res = await app.request(
      "https://mcp.integratewise.ai/.well-known/oauth-protected-resource",
      { method: "GET" },
      createOAuthEnv()
    );

    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.resource).toBe("https://mcp.integratewise.ai");
    expect(body.authorization_servers[0]).toBe("https://auth.integratewise.ai");
    expect(body.scopes_supported).toContain("mcp:tools");
  });

  it("returns authorization server metadata", async () => {
    const res = await app.request(
      "https://auth.integratewise.ai/.well-known/oauth-authorization-server",
      { method: "GET" },
      createOAuthEnv()
    );

    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.issuer).toBe("https://auth.integratewise.ai");
    expect(body.token_endpoint).toBe("https://auth.integratewise.ai/oauth/token");
  });

  it("returns 401 with WWW-Authenticate when /tools has no token", async () => {
    const res = await app.request(
      "https://mcp.integratewise.ai/tools",
      { method: "GET" },
      createOAuthEnv()
    );

    expect(res.status).toBe(401);
    expect(res.headers.get("WWW-Authenticate")).toContain("resource_metadata=");
    expect(res.headers.get("WWW-Authenticate")).toContain("oauth-protected-resource");
  });

  it("allows /tools with a valid OAuth JWT", async () => {
    const token = await signJWT(
      {
        iss: "https://auth.integratewise.ai",
        aud: "https://mcp.integratewise.ai",
        sub: "cursor-mcp",
        tenant_id: "integratewise",
        role: "Member",
        scope: "mcp:tools",
        exp: Math.floor(Date.now() / 1000) + 3600,
      },
      process.env.OAUTH_PRIVATE_KEY
    );

    const res = await app.request(
      "https://mcp.integratewise.ai/tools",
      {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      },
      createOAuthEnv()
    );

    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.tools?.length).toBeGreaterThan(0);
  });

  it("exchanges authorization code for access token", async () => {
    const env = createOAuthEnv();
    const code = "code_test_oauth";
    await env.MCP_IDEMPOTENCY.put(
      `oauth_code:${code}`,
      JSON.stringify({
        tenant_id: "integratewise",
        scope: "mcp:tools",
        expires_at: Date.now() + 600000,
      })
    );

    const res = await app.request(
      "https://auth.integratewise.ai/oauth/token",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `grant_type=authorization_code&code=${code}&redirect_uri=http://127.0.0.1/callback`,
      },
      env
    );

    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.access_token).toBeDefined();
    expect(body.token_type).toBe("Bearer");
  });

  it("issues client_credentials tokens", async () => {
    const res = await app.request(
      "https://auth.integratewise.ai/oauth/token",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "x-tenant-id": "integratewise",
        },
        body: "grant_type=client_credentials&scope=mcp:tools",
      },
      createOAuthEnv()
    );

    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.access_token).toBeDefined();
  });
});
