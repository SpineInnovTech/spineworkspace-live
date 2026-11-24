/**
 * Public Clerk MCP resource tests. Clerk verification is mocked only at its
 * network boundary; the actual Hono middleware, SDK transport, membership,
 * scope filtering and semantic tool dispatcher execute without bypasses.
 * Real sign-in smoke is in scripts/verify-clerk-mcp-live.mjs.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const authenticateRequest = vi.hoisted(() => vi.fn());
vi.mock("@clerk/backend", () => ({
  createClerkClient: () => ({ authenticateRequest }),
}));

import app from "./index";
import {
  clerkProtectedResourceMetadataUrl,
  mcpResourceForPath,
} from "./lib/clerk-mcp-auth";

const resource = "https://mcp.spineworkspace.com/mcp";
const issuer = "https://clerk.spineworkspace.com";
const scopes = ["mcp:tools", "mcp:resources", "continuity:read"];
const issuerMetadata = issuer + "/.well-known/oauth-authorization-server";

function token(claims: Record<string, unknown> = {}) {
  const json = (value: unknown) =>
    btoa(JSON.stringify(value)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return [
    json({ alg: "RS256", typ: "at+jwt" }),
    json({
      iss: issuer,
      aud: resource,
      exp: Math.floor(Date.now() / 1000) + 300,
      sub: "clerk-user",
      ...claims,
    }),
    "signature-fixture",
  ].join(".");
}

function environment() {
  const downstream = vi.fn(async () => Response.json({
    role: "ACCOUNT_SUCCESS",
    scopes: { org: [], team: [], role: [], personal: [] },
  }));
  const db = {
    prepare: (sql: string) => ({
      bind: (..._args: unknown[]) => ({
        all: async () => ({
          results: sql.includes("tenant_users")
            ? [{ user_id: "clerk-user", tenant_id: "tenant-one", role: "member" }]
            : sql.includes("FROM workspaces")
              ? [{ id: "workspace-one" }]
              : [],
        }),
        first: async () => null,
      }),
    }),
  };
  const env = {
    ENVIRONMENT: "test",
    MCP_OAUTH_REQUIRED: "true",
    MCP_RESOURCE_URL: resource,
    CLERK_OAUTH_ISSUER: issuer,
    CLERK_SECRET_KEY: "sk_test_server_only",
    CLERK_PUBLISHABLE_KEY: "pk_test_server_fixture",
    GATEWAY_CONNECTOR_AUTH_SECRET: "private-gateway-assertion",
    DB: db,
    CONTINUITY: { fetch: downstream },
    CONTINUITY_MEMORY: { fetch: downstream },
  };
  return { env, downstream };
}

function rpc(name: string, id: number) {
  return {
    jsonrpc: "2.0",
    id,
    method: "tools/call",
    params: { name, arguments: {} },
  };
}

function request(env: ReturnType<typeof environment>["env"], bearer: string | undefined, payload = rpc("get_my_continuity", 1), tenant = "tenant-one") {
  return app.request(
    resource,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        "x-tenant-id": tenant,
        ...(bearer ? { Authorization: "Bearer " + bearer } : {}),
      },
      body: JSON.stringify(payload),
    },
    env as any
  );
}

beforeEach(() => {
  authenticateRequest.mockReset();
  // Simulates a token which Clerk already authenticated and introspected;
  // negative JWT tests additionally exercise our post-verification checks.
  authenticateRequest.mockResolvedValue({
    isAuthenticated: true,
    toAuth: () => ({
      tokenType: "oauth_token",
      userId: "clerk-user",
      clientId: "clerk-client",
      scopes,
    }),
  });
});

describe("exact Clerk OAuth resource discovery", () => {
  it("derives RFC 9728 metadata and AS discovery URLs without losing /mcp", async () => {
    const { env } = environment();
    expect(mcpResourceForPath("/mcp", env)).toBe(resource);
    expect(clerkProtectedResourceMetadataUrl(resource)).toBe(
      "https://mcp.spineworkspace.com/.well-known/oauth-protected-resource/mcp"
    );
    expect(new URL("/.well-known/oauth-authorization-server", issuer).toString()).toBe(issuerMetadata);
    const res = await app.request(
      "/.well-known/oauth-protected-resource/mcp", { method: "GET" }, env as any
    );
    expect(res.status).toBe(200);
    const metadata = await res.json() as Record<string, unknown>;
    expect(metadata.resource).toBe(resource);
    expect(metadata.authorization_servers).toEqual([issuer]);
    expect(metadata.scopes_supported).toContain("continuity:read");
    expect(authenticateRequest).not.toHaveBeenCalled();
  });

  it("exposes public origin metadata as a different exact resource", async () => {
    const { env } = environment();
    const res = await app.request("/.well-known/oauth-protected-resource", {}, env as any);
    expect(res.status).toBe(200);
    expect((await res.json() as any).resource).toBe("https://mcp.spineworkspace.com");
    expect((await app.request("/health", {}, env as any)).status).toBe(200);
  });
});

describe("Clerk auth and existing governed MCP dispatch", () => {
  it("rejects a missing access token with the path-correct challenge", async () => {
    const { env } = environment();
    const response = await request(env, undefined);
    expect(response.status).toBe(401);
    expect(response.headers.get("WWW-Authenticate")).toContain(
      'resource_metadata="https://mcp.spineworkspace.com/.well-known/oauth-protected-resource/mcp"'
    );
    expect(authenticateRequest).not.toHaveBeenCalled();
  });

  it.each([
    ["expired", { exp: Math.floor(Date.now() / 1000) - 2 }],
    ["wrong audience", { aud: "https://mcp.spineworkspace.com" }],
    ["missing audience", { aud: undefined }],
    ["wrong issuer", { iss: "https://different-issuer.example" }],
  ])("rejects %s despite mocked Clerk authentication", async (_label, claims) => {
    const { env, downstream } = environment();
    const res = await request(env, token(claims));
    expect(res.status).toBe(401);
    expect(res.headers.get("WWW-Authenticate")).toContain('error="invalid_token"');
    expect(downstream).not.toHaveBeenCalled();
  });

  it("rejects Clerk session tokens even if the helper reports an authenticated identity", async () => {
    authenticateRequest.mockResolvedValue({
      isAuthenticated: true,
      toAuth: () => ({ tokenType: "session_token", userId: "clerk-user", scopes }),
    });
    const { env } = environment();
    expect((await request(env, "opaque-session-token")).status).toBe(401);
  });

  it("never admits the Gateway-only internal scope from a Clerk OAuth grant", async () => {
    authenticateRequest.mockResolvedValue({
      isAuthenticated: true,
      toAuth: () => ({
        tokenType: "oauth_token", userId: "clerk-user",
        clientId: "clerk-client", scopes: ["continuity:read", "internal"],
      }),
    });
    const { env } = environment();
    expect((await request(env, token())).status).toBe(401);
  });

  it("keeps ChatGPT's advertised MCP resource and issuer aligned", async () => {
    const { chatgptConnectorDescriptor } = await import("./chatgpt-connector");
    const { env } = environment();
    const descriptor = chatgptConnectorDescriptor({
      bindings: {
        MCP_RESOURCE_URL: env.MCP_RESOURCE_URL,
        CLERK_OAUTH_ISSUER: env.CLERK_OAUTH_ISSUER,
        MCP_GATEWAY_URL: "https://gateway.spineworkspace.com",
        AUTH_ORIGIN: "https://auth.spineworkspace.com",
      },
    });
    expect(descriptor.mcp_url).toBe(resource);
    expect(descriptor.authorization_server).toBe(issuer);
  });

  it("rejects opaque tokens that fail resource-aware Clerk introspection", async () => {
    authenticateRequest.mockResolvedValue({ isAuthenticated: false });
    const { env } = environment();
    expect((await request(env, "opaque-wrong-resource")).status).toBe(401);
    expect(authenticateRequest).toHaveBeenCalledWith(
      expect.objectContaining({ url: resource }),
      expect.objectContaining({ acceptsToken: "oauth_token", audience: resource })
    );
  });

  it("does not accept a public X-MCP-Key or forged private service-binding headers", async () => {
    const { env } = environment();
    const res = await app.request(resource, {
      method: "POST",
      headers: {
        "X-MCP-Key": "old-private-key",
        "cf-worker": "spineworkspace-gateway",
        "x-iw-gateway-auth": "incorrect-assertion",
      },
      body: JSON.stringify(rpc("get_my_continuity", 1)),
    }, env as any);
    expect(res.status).toBe(401);
  });

  it("takes a Clerk OAuth token through a real, tenant-scoped semantic tool call", async () => {
    const fixture = environment();
    const res = await request(fixture.env, token());
    expect(res.status).toBe(200);
    expect(await res.text()).toContain('"id":1');
    expect(fixture.downstream).toHaveBeenCalledOnce();
    expect(authenticateRequest).toHaveBeenCalledWith(
      expect.any(Request), { acceptsToken: "oauth_token", audience: resource }
    );
  });

  it("rejects a valid Clerk identity lacking active membership in the selected tenant", async () => {
    const { env } = environment();
    expect((await request(env, token(), rpc("get_my_continuity", 1), "foreign-tenant")).status).toBe(401);
  });

  it("isolates repeated and concurrent authenticated tool calls", async () => {
    const fixture = environment();
    const tokens = Array.from({ length: 12 }, () => token());
    const results = await Promise.all(tokens.map((accessToken, index) =>
      request(fixture.env, accessToken, rpc("get_my_continuity", index + 100))
    ));
    expect(results.every((res) => res.status === 200)).toBe(true);
    const texts = await Promise.all(results.map(res => res.text()));
    expect(new Set(texts.map((body) => (JSON.parse(body) as any).id)).size).toBe(12);
    expect(fixture.downstream).toHaveBeenCalledTimes(12);
  });
});
