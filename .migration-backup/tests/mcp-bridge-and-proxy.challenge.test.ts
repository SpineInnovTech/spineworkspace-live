/**
 * Empirical Challenge: Spine Network MCP Bridge & Web MCP Proxy
 *
 * Stress-tests and verifies:
 * 1. scripts/spineworkspace-mcp-bridge.mjs
 *    - Environment validation edge cases (missing, partial, whitespace, static token bypass)
 *    - URL normalization (default, ports, trailing slashes, explicit /mcp paths, invalid URLs)
 *    - Scoped headers construction (with and without account ID, whitespace handling)
 *    - Token exchange body construction (OAuth client_credentials, scopes, account ID)
 *    - Child process execution & stdio JSON-RPC protocol handling
 *    - Live OAuth exchange and tool dispatch against mock HTTP server
 * 2. apps/web/app/api/mcp/route.ts
 *    - Degraded GET error handling and spinenetworkMCP metadata
 *    - Live GET with upstream response & non-JSON fallback
 *    - Header forwarding on GET and POST (x-tenant-id, x-organization-id, x-client-id, x-account-id, x-work-id)
 *    - POST error boundary (502 JSON-RPC -32603)
 *    - OPTIONS CORS preflight headers
 * 3. apps/web/app/api/mcp/openapi.json/route.ts
 *    - OpenAPI 3.0 specification servers and parameter definitions
 *    - OPTIONS CORS preflight headers
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import http from "node:http";
import { spawn } from "node:child_process";
import { join } from "node:path";
import {
  validateConfig,
  normalizeEndpoints,
  getScopedHeaders,
  buildTokenExchangeBody,
} from "../scripts/spineworkspace-mcp-bridge.mjs";

import { GET as webGet, POST as webPost, OPTIONS as webOptions } from "../apps/web/app/api/mcp/route";
import { GET as openapiGet, OPTIONS as openapiOptions } from "../apps/web/app/api/mcp/openapi.json/route";

const bridgeScriptPath = join(process.cwd(), "scripts/spineworkspace-mcp-bridge.mjs");

describe("Empirical Challenge: Spine Network MCP Bridge (scripts/spineworkspace-mcp-bridge.mjs)", () => {
  describe("validateConfig Edge Cases & Boundary Conditions", () => {
    it("reports all 3 required variables when env is empty", () => {
      const res = validateConfig({});
      expect(res.valid).toBe(false);
      expect(res.missing).toEqual([
        "SPINEWORKSPACE_TENANT_ID",
        "SPINEWORKSPACE_ORGANIZATION_ID",
        "SPINEWORKSPACE_CLIENT_ID",
      ]);
    });

    it("treats whitespace-only values as missing", () => {
      const res = validateConfig({
        SPINEWORKSPACE_TENANT_ID: "   ",
        SPINEWORKSPACE_ORGANIZATION_ID: "\t\n",
        SPINEWORKSPACE_CLIENT_ID: "   ",
      });
      expect(res.valid).toBe(false);
      expect(res.missing).toEqual([
        "SPINEWORKSPACE_TENANT_ID",
        "SPINEWORKSPACE_ORGANIZATION_ID",
        "SPINEWORKSPACE_CLIENT_ID",
      ]);
    });

    it("reports exact missing variables when 1 or 2 are provided", () => {
      const res1 = validateConfig({ SPINEWORKSPACE_TENANT_ID: "tenant-1" });
      expect(res1.valid).toBe(false);
      expect(res1.missing).toEqual([
        "SPINEWORKSPACE_ORGANIZATION_ID",
        "SPINEWORKSPACE_CLIENT_ID",
      ]);

      const res2 = validateConfig({
        SPINEWORKSPACE_TENANT_ID: "tenant-1",
        SPINEWORKSPACE_ORGANIZATION_ID: "org-1",
      });
      expect(res2.valid).toBe(false);
      expect(res2.missing).toEqual(["SPINEWORKSPACE_CLIENT_ID"]);
    });

    it("succeeds when all 3 required variables are present", () => {
      const res = validateConfig({
        SPINEWORKSPACE_TENANT_ID: "tenant-1",
        SPINEWORKSPACE_ORGANIZATION_ID: "org-1",
        SPINEWORKSPACE_CLIENT_ID: "client-1",
      });
      expect(res.valid).toBe(true);
      expect(res.missing).toEqual([]);
    });

    it("bypasses missing checks when SPINEWORKSPACE_MCP_TOKEN is provided", () => {
      const res = validateConfig({
        SPINEWORKSPACE_MCP_TOKEN: "valid-bearer-token",
      });
      expect(res.valid).toBe(true);
      expect(res.missing).toEqual([]);
    });

    it("does NOT bypass missing checks when SPINEWORKSPACE_MCP_TOKEN is whitespace only", () => {
      const res = validateConfig({
        SPINEWORKSPACE_MCP_TOKEN: "   ",
      });
      expect(res.valid).toBe(false);
      expect(res.missing.length).toBe(3);
    });

    it("treats optional SPINEWORKSPACE_ACCOUNT_ID as non-blocking", () => {
      const res = validateConfig({
        SPINEWORKSPACE_TENANT_ID: "tenant-1",
        SPINEWORKSPACE_ORGANIZATION_ID: "org-1",
        SPINEWORKSPACE_CLIENT_ID: "client-1",
        SPINEWORKSPACE_ACCOUNT_ID: "acc-123",
      });
      expect(res.valid).toBe(true);
    });
  });

  describe("normalizeEndpoints URL Normalization", () => {
    it("normalizes default base URL without path", () => {
      const ep = normalizeEndpoints("https://mcp.spineworkspace.com");
      expect(ep.origin).toBe("https://mcp.spineworkspace.com");
      expect(ep.mcpEndpoint).toBe("https://mcp.spineworkspace.com/mcp");
      expect(ep.tokenEndpoint).toBe("https://mcp.spineworkspace.com/oauth/token");
    });

    it("normalizes URL with trailing slash cleanly", () => {
      const ep = normalizeEndpoints("https://mcp.spineworkspace.com/");
      expect(ep.origin).toBe("https://mcp.spineworkspace.com");
      expect(ep.mcpEndpoint).toBe("https://mcp.spineworkspace.com/mcp");
      expect(ep.tokenEndpoint).toBe("https://mcp.spineworkspace.com/oauth/token");
    });

    it("handles explicit /mcp without duplicating /mcp", () => {
      const ep = normalizeEndpoints("https://mcp.spineworkspace.com/mcp");
      expect(ep.origin).toBe("https://mcp.spineworkspace.com");
      expect(ep.mcpEndpoint).toBe("https://mcp.spineworkspace.com/mcp");
      expect(ep.tokenEndpoint).toBe("https://mcp.spineworkspace.com/oauth/token");
    });

    it("handles explicit /mcp/ with trailing slash cleanly", () => {
      const ep = normalizeEndpoints("https://mcp.spineworkspace.com/mcp/");
      expect(ep.origin).toBe("https://mcp.spineworkspace.com");
      expect(ep.mcpEndpoint).toBe("https://mcp.spineworkspace.com/mcp");
      expect(ep.tokenEndpoint).toBe("https://mcp.spineworkspace.com/oauth/token");
    });

    it("normalizes local URL with port", () => {
      const ep = normalizeEndpoints("http://localhost:8787");
      expect(ep.origin).toBe("http://localhost:8787");
      expect(ep.mcpEndpoint).toBe("http://localhost:8787/mcp");
      expect(ep.tokenEndpoint).toBe("http://localhost:8787/oauth/token");
    });

    it("normalizes custom subpath endpoint while keeping tokenEndpoint on base origin", () => {
      const ep = normalizeEndpoints("https://custom.spineworkspace.com/api/v1/mcp");
      expect(ep.origin).toBe("https://custom.spineworkspace.com");
      expect(ep.mcpEndpoint).toBe("https://custom.spineworkspace.com/api/v1/mcp");
      expect(ep.tokenEndpoint).toBe("https://custom.spineworkspace.com/oauth/token");
    });

    it("handles invalid URL strings without throwing uncaught error", () => {
      const ep = normalizeEndpoints("invalid_url_str");
      expect(ep.origin).toBe("invalid_url_str");
      expect(ep.mcpEndpoint).toBe("invalid_url_str/mcp");
      expect(ep.tokenEndpoint).toBe("invalid_url_str/oauth/token");
    });
  });

  describe("getScopedHeaders Scoped Header Construction", () => {
    it("generates all 4 headers when account ID is present", () => {
      const headers = getScopedHeaders({
        SPINEWORKSPACE_TENANT_ID: "tenant-alpha",
        SPINEWORKSPACE_ORGANIZATION_ID: "org-beta",
        SPINEWORKSPACE_CLIENT_ID: "client-gamma",
        SPINEWORKSPACE_ACCOUNT_ID: "acc-delta",
      });
      expect(headers).toEqual({
        "x-tenant-id": "tenant-alpha",
        "x-organization-id": "org-beta",
        "x-client-id": "client-gamma",
        "x-account-id": "acc-delta",
      });
    });

    it("omits x-account-id when account is empty or whitespace", () => {
      const headers1 = getScopedHeaders({
        SPINEWORKSPACE_TENANT_ID: "tenant-alpha",
        SPINEWORKSPACE_ORGANIZATION_ID: "org-beta",
        SPINEWORKSPACE_CLIENT_ID: "client-gamma",
      });
      expect("x-account-id" in headers1).toBe(false);

      const headers2 = getScopedHeaders({
        SPINEWORKSPACE_TENANT_ID: "tenant-alpha",
        SPINEWORKSPACE_ORGANIZATION_ID: "org-beta",
        SPINEWORKSPACE_CLIENT_ID: "client-gamma",
        SPINEWORKSPACE_ACCOUNT_ID: "   ",
      });
      expect("x-account-id" in headers2).toBe(false);
    });

    it("preserves extra custom headers without dropping them", () => {
      const headers = getScopedHeaders(
        {
          SPINEWORKSPACE_TENANT_ID: "tenant-alpha",
          SPINEWORKSPACE_ORGANIZATION_ID: "org-beta",
          SPINEWORKSPACE_CLIENT_ID: "client-gamma",
        },
        { Authorization: "Bearer xyz", "Content-Type": "application/json" }
      );
      expect(headers).toEqual({
        Authorization: "Bearer xyz",
        "Content-Type": "application/json",
        "x-tenant-id": "tenant-alpha",
        "x-organization-id": "org-beta",
        "x-client-id": "client-gamma",
      });
    });

    it("trims surrounding whitespace from identifiers", () => {
      const headers = getScopedHeaders({
        SPINEWORKSPACE_TENANT_ID: "  tenant-alpha  ",
        SPINEWORKSPACE_ORGANIZATION_ID: "  org-beta  ",
        SPINEWORKSPACE_CLIENT_ID: "  client-gamma  ",
        SPINEWORKSPACE_ACCOUNT_ID: "  acc-delta  ",
      });
      expect(headers).toEqual({
        "x-tenant-id": "tenant-alpha",
        "x-organization-id": "org-beta",
        "x-client-id": "client-gamma",
        "x-account-id": "acc-delta",
      });
    });
  });

  describe("buildTokenExchangeBody Parameter Encoding", () => {
    it("encodes client_credentials, client_id, scope, tenant_id, organization_id, and account_id", () => {
      const body = buildTokenExchangeBody({
        SPINEWORKSPACE_TENANT_ID: "tenant-1",
        SPINEWORKSPACE_ORGANIZATION_ID: "org-1",
        SPINEWORKSPACE_CLIENT_ID: "client-1",
        SPINEWORKSPACE_ACCOUNT_ID: "acc-1",
        SPINEWORKSPACE_SCOPE: "mcp:tools memory:read",
      });
      const params = new URLSearchParams(body);
      expect(params.get("grant_type")).toBe("client_credentials");
      expect(params.get("client_id")).toBe("client-1");
      expect(params.get("tenant_id")).toBe("tenant-1");
      expect(params.get("organization_id")).toBe("org-1");
      expect(params.get("account_id")).toBe("acc-1");
      expect(params.get("scope")).toBe("mcp:tools memory:read");
    });

    it("omits account_id when empty or not supplied", () => {
      const body = buildTokenExchangeBody({
        SPINEWORKSPACE_TENANT_ID: "tenant-1",
        SPINEWORKSPACE_ORGANIZATION_ID: "org-1",
        SPINEWORKSPACE_CLIENT_ID: "client-1",
      });
      const params = new URLSearchParams(body);
      expect(params.has("account_id")).toBe(false);
      expect(params.get("scope")).toBe(
        "mcp:tools mcp:resources memory:read memory:write tenant:read"
      );
    });
  });

  describe("CLI Execution & Mock Server E2E Flow", () => {
    it("exits with status 1 and clear diagnostic when required env vars are missing", async () => {
      const child = spawn(process.execPath, [bridgeScriptPath], {
        env: { PATH: process.env.PATH },
        stdio: ["pipe", "pipe", "pipe"],
      });

      let stderr = "";
      child.stderr.on("data", (chunk) => {
        stderr += chunk.toString();
      });

      const exitCode = await new Promise((resolve) => child.on("close", resolve));
      expect(exitCode).toBe(1);
      expect(stderr).toContain("Missing required environment variable(s)");
      expect(stderr).toContain("SPINEWORKSPACE_TENANT_ID");
      expect(stderr).toContain("SPINEWORKSPACE_ORGANIZATION_ID");
      expect(stderr).toContain("SPINEWORKSPACE_CLIENT_ID");
    });

    it("completes full OAuth exchange and tool call over stdio with mock server", async () => {
      let tokenReq: { headers: http.IncomingHttpHeaders; body: URLSearchParams } | null = null;
      let mcpReq: { headers: http.IncomingHttpHeaders; body: Record<string, unknown> } | null = null;

      const server = http.createServer(async (req, res) => {
        let raw = "";
        for await (const chunk of req) raw += chunk;

        if (req.url === "/oauth/token" && req.method === "POST") {
          tokenReq = {
            headers: req.headers,
            body: new URLSearchParams(raw),
          };
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(
            JSON.stringify({
              access_token: "mock-bearer-token-xyz",
              token_type: "Bearer",
              expires_in: 3600,
            })
          );
          return;
        }

        if (req.url === "/mcp" && req.method === "POST") {
          mcpReq = {
            headers: req.headers,
            body: JSON.parse(raw),
          };
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(
            JSON.stringify({
              jsonrpc: "2.0",
              id: (mcpReq.body as any).id,
              result: { tools: [{ name: "spine.get_business_context" }] },
            })
          );
          return;
        }

        res.writeHead(404);
        res.end();
      });

      await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
      const port = (server.address() as any).port;
      const serverUrl = `http://127.0.0.1:${port}`;

      const child = spawn(process.execPath, [bridgeScriptPath], {
        env: {
          PATH: process.env.PATH,
          SPINEWORKSPACE_MCP_URL: serverUrl,
          SPINEWORKSPACE_TENANT_ID: "tenant-alpha",
          SPINEWORKSPACE_ORGANIZATION_ID: "org-omega",
          SPINEWORKSPACE_CLIENT_ID: "client-devin",
          SPINEWORKSPACE_ACCOUNT_ID: "acc-customer-1",
        },
        stdio: ["pipe", "pipe", "pipe"],
      });

      let stdout = "";
      child.stdout.on("data", (chunk) => {
        stdout += chunk.toString();
      });

      // Send tools/list request
      const rpcReq = {
        jsonrpc: "2.0",
        id: "call-100",
        method: "tools/list",
        params: {},
      };
      child.stdin.write(JSON.stringify(rpcReq) + "\n");

      // Wait for response
      await new Promise((resolve) => setTimeout(resolve, 500));
      child.kill("SIGTERM");
      server.close();

      // Verify token request
      expect(tokenReq).not.toBeNull();
      expect(tokenReq!.headers["x-tenant-id"]).toBe("tenant-alpha");
      expect(tokenReq!.headers["x-organization-id"]).toBe("org-omega");
      expect(tokenReq!.headers["x-client-id"]).toBe("client-devin");
      expect(tokenReq!.headers["x-account-id"]).toBe("acc-customer-1");
      expect(tokenReq!.body.get("grant_type")).toBe("client_credentials");
      expect(tokenReq!.body.get("client_id")).toBe("client-devin");
      expect(tokenReq!.body.get("tenant_id")).toBe("tenant-alpha");
      expect(tokenReq!.body.get("organization_id")).toBe("org-omega");
      expect(tokenReq!.body.get("account_id")).toBe("acc-customer-1");

      // Verify MCP request
      expect(mcpReq).not.toBeNull();
      expect(mcpReq!.headers["authorization"]).toBe("Bearer mock-bearer-token-xyz");
      expect(mcpReq!.headers["x-tenant-id"]).toBe("tenant-alpha");
      expect(mcpReq!.headers["x-organization-id"]).toBe("org-omega");
      expect(mcpReq!.headers["x-client-id"]).toBe("client-devin");
      expect(mcpReq!.headers["x-account-id"]).toBe("acc-customer-1");

      // Verify stdout
      const lines = stdout.trim().split("\n").filter(Boolean);
      const parsed = JSON.parse(lines[lines.length - 1]);
      expect(parsed.id).toBe("call-100");
      expect(parsed.result.tools).toEqual([{ name: "spine.get_business_context" }]);
    });
  });
});

describe("Empirical Challenge: Web MCP Proxy (apps/web/app/api/mcp/route.ts)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("GET /api/mcp", () => {
    it("returns 502 with degraded owner mcp.spineworkspace.com and scope headers on network error", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockRejectedValue(new Error("Network connection refused"))
      );

      const res = await webGet();
      expect(res.status).toBe(502);
      const body = await res.json();
      expect(body).toEqual({
        error: {
          message:
            "Governed MCP Gateway currently unreachable. Check https://mcp.spineworkspace.com",
          data: {
            state: "degraded",
            owner: "mcp.spineworkspace.com",
            requiredScopeHeaders: ["x-tenant-id", "x-organization-id", "x-client-id"],
            optionalScopeHeaders: ["x-account-id", "x-work-id"],
          },
        },
      });
    });

    it("forwards scoped headers when calling upstream GET", async () => {
      let forwardedHeaders: Record<string, string> | undefined;
      vi.stubGlobal(
        "fetch",
        vi.fn().mockImplementation(async (_url, init) => {
          forwardedHeaders = init?.headers;
          return new Response(JSON.stringify({ status: "healthy" }), { status: 200 });
        })
      );

      const req = new Request("https://spineworkspace.com/api/mcp", {
        method: "GET",
        headers: {
          authorization: "Bearer test-jwt",
          "x-tenant-id": "t-1",
          "x-organization-id": "o-1",
          "x-client-id": "c-1",
          "x-account-id": "a-1",
          "x-work-id": "w-1",
          "mcp-protocol-version": "2025-03-26",
        },
      });

      const res = await webGet(req);
      expect(res.status).toBe(200);
      expect(forwardedHeaders).toMatchObject({
        authorization: "Bearer test-jwt",
        "x-tenant-id": "t-1",
        "x-organization-id": "o-1",
        "x-client-id": "c-1",
        "x-account-id": "a-1",
        "x-work-id": "w-1",
        "mcp-protocol-version": "2025-03-26",
      });
    });

    it("falls back to spinenetworkMCP metadata when upstream returns non-JSON body", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue(new Response("Non-JSON body", { status: 200, statusText: "OK" }))
      );

      const res = await webGet();
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body).toMatchObject({
        status: "OK",
        spinenetworkMCP: {
          endpoint: "https://mcp.spineworkspace.com/mcp",
          requiredScopeHeaders: ["x-tenant-id", "x-organization-id", "x-client-id"],
          optionalScopeHeaders: ["x-account-id", "x-work-id"],
        },
      });
    });
  });

  describe("POST /api/mcp", () => {
    it("returns 502 with JSON-RPC error -32603 when upstream gateway is unreachable", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockRejectedValue(new Error("Connection reset by peer"))
      );

      const req = new Request("https://spineworkspace.com/api/mcp", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list", params: {} }),
      });

      const res = await webPost(req);
      expect(res.status).toBe(502);
      const body = await res.json();
      expect(body).toEqual({
        jsonrpc: "2.0",
        id: null,
        error: {
          code: -32603,
          message: "Governed MCP Gateway unreachable at https://mcp.spineworkspace.com/mcp",
        },
      });
    });

    it("forwards body and all 5 scoped headers to upstream MCP gateway", async () => {
      let forwardedHeaders: Record<string, string> | undefined;
      let forwardedBody: string | undefined;

      vi.stubGlobal(
        "fetch",
        vi.fn().mockImplementation(async (_url, init) => {
          forwardedHeaders = init?.headers;
          forwardedBody = init?.body;
          return new Response(
            JSON.stringify({ jsonrpc: "2.0", id: 42, result: { output: "success" } }),
            { status: 200 }
          );
        })
      );

      const payload = {
        jsonrpc: "2.0",
        id: 42,
        method: "tools/call",
        params: { name: "spine.get_business_context", arguments: {} },
      };

      const req = new Request("https://spineworkspace.com/api/mcp", {
        method: "POST",
        headers: {
          authorization: "Bearer user-token",
          "content-type": "application/json",
          "x-tenant-id": "tenant-custom",
          "x-organization-id": "org-custom",
          "x-client-id": "client-custom",
          "x-account-id": "acc-custom",
          "x-work-id": "work-custom",
        },
        body: JSON.stringify(payload),
      });

      const res = await webPost(req);
      expect(res.status).toBe(200);
      const resBody = await res.json();
      expect(resBody.result.output).toBe("success");

      expect(forwardedHeaders).toMatchObject({
        "content-type": "application/json",
        authorization: "Bearer user-token",
        "x-tenant-id": "tenant-custom",
        "x-organization-id": "org-custom",
        "x-client-id": "client-custom",
        "x-account-id": "acc-custom",
        "x-work-id": "work-custom",
      });
      expect(forwardedBody).toBe(JSON.stringify(payload));
    });
  });

  describe("OPTIONS /api/mcp CORS Preflight", () => {
    it("returns 204 with CORS allow-headers containing all 5 scoped headers", async () => {
      const res = await webOptions();
      expect(res.status).toBe(204);
      expect(res.headers.get("Access-Control-Allow-Origin")).toBe("*");
      expect(res.headers.get("Access-Control-Allow-Methods")).toContain("GET, POST, OPTIONS");

      const allowHeaders = res.headers.get("Access-Control-Allow-Headers") || "";
      expect(allowHeaders).toContain("Authorization");
      expect(allowHeaders).toContain("Content-Type");
      expect(allowHeaders).toContain("x-tenant-id");
      expect(allowHeaders).toContain("x-organization-id");
      expect(allowHeaders).toContain("x-client-id");
      expect(allowHeaders).toContain("x-account-id");
      expect(allowHeaders).toContain("x-work-id");
    });
  });
});

describe("Empirical Challenge: OpenAPI Specification (apps/web/app/api/mcp/openapi.json/route.ts)", () => {
  it("GET returns OpenAPI 3.0 spec advertising https://mcp.spineworkspace.com and all 5 scoped parameters", async () => {
    const req = new Request("https://spineworkspace.com/api/mcp/openapi.json");
    const res = await openapiGet(req);
    expect(res.status).toBe(200);

    const spec = await res.json();
    expect(spec.openapi).toBe("3.0.0");
    expect(spec.servers).toContainEqual({ url: "https://mcp.spineworkspace.com" });

    const params = spec.paths["/api/mcp"].parameters;
    const paramNames = params.map((p: any) => p.name);
    expect(paramNames).toContain("x-tenant-id");
    expect(paramNames).toContain("x-organization-id");
    expect(paramNames).toContain("x-client-id");
    expect(paramNames).toContain("x-account-id");
    expect(paramNames).toContain("x-work-id");

    const tenantParam = params.find((p: any) => p.name === "x-tenant-id");
    expect(tenantParam.required).toBe(true);

    const accountParam = params.find((p: any) => p.name === "x-account-id");
    expect(accountParam.required).toBe(false);
  });

  it("OPTIONS returns 204 with CORS preflight allowing all 5 scoped headers", async () => {
    const res = await openapiOptions();
    expect(res.status).toBe(204);
    const allowHeaders = res.headers.get("Access-Control-Allow-Headers") || "";
    expect(allowHeaders).toContain("x-tenant-id");
    expect(allowHeaders).toContain("x-organization-id");
    expect(allowHeaders).toContain("x-client-id");
    expect(allowHeaders).toContain("x-account-id");
    expect(allowHeaders).toContain("x-work-id");
  });
});
