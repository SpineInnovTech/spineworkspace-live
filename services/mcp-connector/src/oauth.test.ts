import { describe, it, expect, vi, beforeEach, beforeAll } from "vitest";
import app from "./index";
import { signJWT } from "./lib/oauth-jwt";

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

function createOAuthClientDb() {
  const row = {
    client_id: "test",
    client_secret_hash: "unused-in-authorization-code-flow",
    client_name: "Test OAuth Client",
    redirect_uris: JSON.stringify(["https://client.example.com/callback"]),
    allowed_scopes: JSON.stringify(["mcp:tools"]),
    tenant_id: "tenant-a",
    grant_types: JSON.stringify(["authorization_code"]),
    is_active: 1,
  };

  return {
    prepare: vi.fn(() => ({
      bind: vi.fn(() => ({
        first: vi.fn(async () => row),
      })),
    })),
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

  it("does not expose a second authorization server on the MCP resource host", async () => {
    const metadata = await app.request(
      "https://mcp.integratewise.ai/.well-known/oauth-authorization-server",
      { method: "GET" },
      createOAuthEnv()
    );
    const token = await app.request(
      "https://mcp.integratewise.ai/oauth/token",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: "grant_type=client_credentials",
      },
      createOAuthEnv({ MCP_EXTERNAL_OAUTH_ENABLED: "true" })
    );

    expect(metadata.status).toBe(404);
    expect(token.status).toBe(404);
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

  it("retires the raw /tools catalog even with a valid OAuth JWT", async () => {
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

    expect(res.status).toBe(410);
    const body = (await res.json()) as any;
    expect(body.error).toBe("deprecated_surface");
  });

  it("keeps public authorization-code exchange disabled in private alpha", async () => {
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

    expect(res.status).toBe(403);
    const body = (await res.json()) as any;
    expect(body.error).toBe("private_alpha_only");
  });

  it("keeps public client credentials disabled in private alpha", async () => {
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

    expect(res.status).toBe(403);
    const body = (await res.json()) as any;
    expect(body.error).toBe("private_alpha_only");
  });
});

describe("MCP Connector - Public OAuth Flow (Release Validation)", () => {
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

  it("renders authorize consent page when public OAuth is enabled", async () => {
    const res = await app.request(
      "https://auth.integratewise.ai/oauth/authorize?response_type=code&client_id=test-client&redirect_uri=https://client.example.com/callback&scope=mcp:tools&state=abc",
      { method: "GET" },
      createOAuthEnv({ MCP_EXTERNAL_OAUTH_ENABLED: "true" })
    );

    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toContain("text/html");
    const html = await res.text();
    expect(html).toContain("Authorize MCP Connection");
  });

  it("validates redirect_uri parameter in consent form", async () => {
    const res = await app.request(
      "https://auth.integratewise.ai/oauth/authorize/confirm",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: "client_id=test&redirect_uri=not-a-url&state=xyz",
      },
      createOAuthEnv({ MCP_EXTERNAL_OAUTH_ENABLED: "true" })
    );

    expect(res.status).toBe(400);
    const text = await res.text();
    expect(text).toContain("Invalid request");
  });

  it("requires Descope configuration for public OAuth consent", async () => {
    const res = await app.request(
      "https://auth.integratewise.ai/oauth/authorize/confirm",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: "client_id=test&redirect_uri=https://client.example.com/callback&state=xyz",
      },
      createOAuthEnv({
        MCP_EXTERNAL_OAUTH_ENABLED: "true",
        DB: createOAuthClientDb(),
      })
    );

    expect(res.status).toBe(503);
    const text = await res.text();
    expect(text).toContain("Descope");
  });

  it("requires a verified Descope session for public OAuth consent", async () => {
    const res = await app.request(
      "https://auth.integratewise.ai/oauth/authorize/confirm",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: "client_id=test&redirect_uri=https://client.example.com/callback&state=xyz",
      },
      createOAuthEnv({
        MCP_EXTERNAL_OAUTH_ENABLED: "true",
        DESCOPE_PROJECT_ID: "Ptest123",
        DB: createOAuthClientDb(),
      })
    );

    expect(res.status).toBe(401);
    const text = await res.text();
    expect(text).toContain("authenticated Descope session");
  });

  it("ignores client-supplied tenant_id form fields (no spoofable tenant binding)", async () => {
    // Even when a caller supplies tenant_id/user_email form fields (the old
    // contract), consent must fail without a verified Descope session.
    const res = await app.request(
      "https://auth.integratewise.ai/oauth/authorize/confirm",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: "client_id=test&redirect_uri=https://client.example.com/callback&state=xyz&user_email=test@example.com&tenant_id=tenant-a",
      },
      createOAuthEnv({
        MCP_EXTERNAL_OAUTH_ENABLED: "true",
        DESCOPE_PROJECT_ID: "Ptest123",
        DB: createOAuthClientDb(),
      })
    );

    expect(res.status).toBe(401);
    const text = await res.text();
    expect(text).toContain("authenticated Descope session");
  });

  it("rejects tenant mismatch between verified user and client workspace", async () => {
    const privateJwk = JSON.parse(process.env.OAUTH_PRIVATE_KEY!);
    const publicJwk = {
      kty: privateJwk.kty,
      n: privateJwk.n,
      e: privateJwk.e,
      kid: privateJwk.kid,
      alg: privateJwk.alg,
      use: privateJwk.use,
    };
    const fetchMock = vi.fn(
      async () =>
        new Response(JSON.stringify({ keys: [publicJwk] }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
    );
    vi.stubGlobal("fetch", fetchMock);

    try {
      // Session verified against Descope JWKS, but the user belongs to a
      // different tenant than the client's bound workspace.
      const sessionJwt = await signJWT(
        {
          iss: "Ptest-mismatch",
          sub: "user-123",
          email: "user@othercorp.com",
          tenants: { "different-tenant": {} },
          exp: Math.floor(Date.now() / 1000) + 3600,
        },
        process.env.OAUTH_PRIVATE_KEY
      );

      const res = await app.request(
        "https://auth.integratewise.ai/oauth/authorize/confirm",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization: `Bearer ${sessionJwt}`,
          },
          body: "client_id=test&redirect_uri=https://client.example.com/callback&state=xyz",
        },
        createOAuthEnv({
          MCP_EXTERNAL_OAUTH_ENABLED: "true",
          DESCOPE_PROJECT_ID: "Ptest-mismatch",
          DB: createOAuthClientDb(),
        })
      );

      expect(res.status).toBe(403);
      const text = await res.text();
      expect(text).toContain("not authorized for this client");
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("issues an authorization code bound to the verified user's tenant", async () => {
    const privateJwk = JSON.parse(process.env.OAUTH_PRIVATE_KEY!);
    const publicJwk = {
      kty: privateJwk.kty,
      n: privateJwk.n,
      e: privateJwk.e,
      kid: privateJwk.kid,
      alg: privateJwk.alg,
      use: privateJwk.use,
    };
    const fetchMock = vi.fn(
      async () =>
        new Response(JSON.stringify({ keys: [publicJwk] }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
    );
    vi.stubGlobal("fetch", fetchMock);

    try {
      const env = createOAuthEnv({
        MCP_EXTERNAL_OAUTH_ENABLED: "true",
        DESCOPE_PROJECT_ID: "Ptest-match",
        DB: createOAuthClientDb(),
      });
      // Verified user is a member of tenant-a — the client's bound workspace.
      const sessionJwt = await signJWT(
        {
          iss: "Ptest-match",
          sub: "user-456",
          email: "user@tenant-a.com",
          tenants: { "tenant-a": {} },
          exp: Math.floor(Date.now() / 1000) + 3600,
        },
        process.env.OAUTH_PRIVATE_KEY
      );

      const res = await app.request(
        "https://auth.integratewise.ai/oauth/authorize/confirm",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization: `Bearer ${sessionJwt}`,
          },
          body: "client_id=test&redirect_uri=https://client.example.com/callback&state=xyz",
        },
        env
      );

      expect(res.status).toBe(302);
      const location = res.headers.get("Location") || "";
      expect(location).toContain("https://client.example.com/callback");
      expect(location).toContain("code=");
      expect(location).toContain("state=xyz");

      // The stored code must be bound to the verified tenant and user.
      const storedKeys = [...env.MCP_IDEMPOTENCY._store.keys()].filter((k: string) =>
        k.startsWith("oauth_code:")
      );
      expect(storedKeys.length).toBe(1);
      const stored = JSON.parse(env.MCP_IDEMPOTENCY._store.get(storedKeys[0])!);
      expect(stored.tenant_id).toBe("tenant-a");
      expect(stored.user_id).toBe("user-456");
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("availability metadata reports 'enabled' when public OAuth is active", async () => {
    const res = await app.request(
      "https://auth.integratewise.ai/.well-known/oauth-authorization-server",
      { method: "GET" },
      createOAuthEnv({ MCP_EXTERNAL_OAUTH_ENABLED: "true" })
    );

    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.integratewise_availability).toBe("enabled");
  });

  it("availability metadata reports 'private_alpha' when public OAuth is disabled", async () => {
    const res = await app.request(
      "https://auth.integratewise.ai/.well-known/oauth-authorization-server",
      { method: "GET" },
      createOAuthEnv({ MCP_EXTERNAL_OAUTH_ENABLED: "false" })
    );

    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.integratewise_availability).toBe("private_alpha");
  });
});
