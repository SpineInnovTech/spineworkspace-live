import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import {
  validateConfig,
  normalizeEndpoints,
  resolveBridgeUrl,
  resolveBridgeEndpoints,
  getScopedHeaders,
  buildTokenExchangeBody,
  localHostManifests,
} from "./spineworkspace-mcp-bridge.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const bridgeScriptPath = join(__dirname, "spineworkspace-mcp-bridge.mjs");

describe("spineworkspace-mcp-bridge unit tests", () => {
  describe("validateConfig", () => {
    it("reports missing variables when required env vars are absent", () => {
      const res = validateConfig({});
      assert.equal(res.valid, false);
      assert.deepEqual(res.missing, [
        "SPINEWORKSPACE_TENANT_ID",
        "SPINEWORKSPACE_ORGANIZATION_ID",
        "SPINEWORKSPACE_CLIENT_ID",
      ]);
    });

    it("reports missing variables when only some env vars are provided", () => {
      const res = validateConfig({
        SPINEWORKSPACE_TENANT_ID: "tenant-1",
      });
      assert.equal(res.valid, false);
      assert.deepEqual(res.missing, [
        "SPINEWORKSPACE_ORGANIZATION_ID",
        "SPINEWORKSPACE_CLIENT_ID",
      ]);
    });

    it("succeeds when all three required variables are present", () => {
      const res = validateConfig({
        SPINEWORKSPACE_TENANT_ID: "tenant-1",
        SPINEWORKSPACE_ORGANIZATION_ID: "org-1",
        SPINEWORKSPACE_CLIENT_ID: "client-1",
      });
      assert.equal(res.valid, true);
      assert.deepEqual(res.missing, []);
    });

    it("bypasses missing checks when static token is provided", () => {
      const res = validateConfig({
        SPINEWORKSPACE_MCP_TOKEN: "static-token-xyz",
      });
      assert.equal(res.valid, true);
      assert.deepEqual(res.missing, []);
    });

    it("accepts the One Auth session alias without tenant client credentials", () => {
      const res = validateConfig({
        SPINE_AUTH_TOKEN: "session-token",
        SPINE_GATEWAY_URL: "https://gateway.spineworkspace.com",
      });
      assert.equal(res.valid, true);
      assert.deepEqual(res.missing, []);
    });
  });

  describe("normalizeEndpoints", () => {
    it("normalizes default base URL without path to /mcp", () => {
      const res = normalizeEndpoints("https://mcp.spineworkspace.com");
      assert.equal(res.origin, "https://mcp.spineworkspace.com");
      assert.equal(res.mcpEndpoint, "https://mcp.spineworkspace.com/mcp");
      assert.equal(res.tokenEndpoint, "https://mcp.spineworkspace.com/oauth/token");
    });

    it("handles URL with trailing slash cleanly", () => {
      const res = normalizeEndpoints("https://mcp.spineworkspace.com/");
      assert.equal(res.origin, "https://mcp.spineworkspace.com");
      assert.equal(res.mcpEndpoint, "https://mcp.spineworkspace.com/mcp");
      assert.equal(res.tokenEndpoint, "https://mcp.spineworkspace.com/oauth/token");
    });

    it("handles explicit /mcp path without duplicating /mcp", () => {
      const res = normalizeEndpoints("https://mcp.spineworkspace.com/mcp");
      assert.equal(res.origin, "https://mcp.spineworkspace.com");
      assert.equal(res.mcpEndpoint, "https://mcp.spineworkspace.com/mcp");
      assert.equal(res.tokenEndpoint, "https://mcp.spineworkspace.com/oauth/token");
    });

    it("normalizes custom local URL", () => {
      const res = normalizeEndpoints("http://localhost:8787");
      assert.equal(res.origin, "http://localhost:8787");
      assert.equal(res.mcpEndpoint, "http://localhost:8787/mcp");
      assert.equal(res.tokenEndpoint, "http://localhost:8787/oauth/token");
    });

    it("sends a bare gateway origin to the workbench MCP API", () => {
      const res = resolveBridgeEndpoints({
        SPINE_GATEWAY_URL: "https://gateway.spineworkspace.com/",
      });
      assert.equal(res.origin, "https://gateway.spineworkspace.com");
      assert.equal(res.mcpEndpoint, "https://gateway.spineworkspace.com/api/v1/mcp");
    });

    it("keeps the public MCP host when the gateway alias is absent", () => {
      assert.equal(resolveBridgeUrl({}), "https://mcp.spineworkspace.com");
      const res = resolveBridgeEndpoints({});
      assert.equal(res.mcpEndpoint, "https://mcp.spineworkspace.com/mcp");
    });

    it("prefers the gateway alias over the legacy MCP url", () => {
      const res = resolveBridgeEndpoints({
        SPINE_GATEWAY_URL: "https://gateway.spineworkspace.com",
        SPINEWORKSPACE_MCP_URL: "https://mcp.spineworkspace.com",
      });
      assert.equal(res.mcpEndpoint, "https://gateway.spineworkspace.com/api/v1/mcp");
    });
  });

  describe("local host manifests", () => {
    it("points Claude, Cursor, and Zed at the gateway without embedding a token", () => {
      const manifests = localHostManifests();
      const serialized = JSON.stringify(manifests);
      assert.equal(manifests.cursor.mcpServers["spine-network"].url, "https://gateway.spineworkspace.com/api/v1/mcp/sse");
      assert.equal(
        manifests.cursor.mcpServers["spine-network"].headers.Authorization,
        "Bearer ${env:SPINE_AUTH_TOKEN}",
      );
      assert.equal(manifests.claudeDesktop.mcpServers["spine-network"].env.SPINE_GATEWAY_URL, "https://gateway.spineworkspace.com");
      assert.equal(manifests.claudeDesktop.mcpServers["spine-network"].env.SPINE_AUTH_TOKEN, undefined);
      assert.equal(manifests.zed.context_servers["spine-network"].settings.gateway_url, "https://gateway.spineworkspace.com");
      assert.equal(manifests.zed.context_servers["spine-network"].env.SPINE_AUTH_TOKEN, undefined);
      assert.equal(manifests.claudeDesktop.mcpServers["spine-network"].args[1], "@spineworkspace/mcp-bridge");
      assert.doesNotMatch(serialized, /eyJ|Bearer [A-Za-z0-9_-]{20,}/);
      assert.doesNotMatch(serialized, /\$\{SPINE_AUTH_TOKEN\}/);
    });
  });

  describe("getScopedHeaders", () => {
    it("generates scoped headers for tenant, org, client, and account", () => {
      const env = {
        SPINEWORKSPACE_TENANT_ID: "tenant-acme",
        SPINEWORKSPACE_ORGANIZATION_ID: "org-acme",
        SPINEWORKSPACE_CLIENT_ID: "client-cursor",
        SPINEWORKSPACE_ACCOUNT_ID: "acc-123",
      };
      const headers = getScopedHeaders(env, { "x-custom": "preserved" });
      assert.deepEqual(headers, {
        "x-custom": "preserved",
        "x-tenant-id": "tenant-acme",
        "x-organization-id": "org-acme",
        "x-client-id": "client-cursor",
        "x-account-id": "acc-123",
      });
    });

    it("omits x-account-id when account is empty or absent", () => {
      const env = {
        SPINEWORKSPACE_TENANT_ID: "tenant-acme",
        SPINEWORKSPACE_ORGANIZATION_ID: "org-acme",
        SPINEWORKSPACE_CLIENT_ID: "client-cursor",
        SPINEWORKSPACE_ACCOUNT_ID: "   ",
      };
      const headers = getScopedHeaders(env);
      assert.equal(headers["x-tenant-id"], "tenant-acme");
      assert.equal(headers["x-organization-id"], "org-acme");
      assert.equal(headers["x-client-id"], "client-cursor");
      assert.equal("x-account-id" in headers, false);
    });
  });

  describe("buildTokenExchangeBody", () => {
    it("builds correct URLSearchParams with tenant, org, client, and optional account", () => {
      const env = {
        SPINEWORKSPACE_TENANT_ID: "tenant-acme",
        SPINEWORKSPACE_ORGANIZATION_ID: "org-acme",
        SPINEWORKSPACE_CLIENT_ID: "client-cursor",
        SPINEWORKSPACE_ACCOUNT_ID: "acc-123",
        SPINEWORKSPACE_SCOPE: "mcp:tools tenant:read",
      };
      const body = buildTokenExchangeBody(env);
      const params = new URLSearchParams(body);
      assert.equal(params.get("grant_type"), "client_credentials");
      assert.equal(params.get("client_id"), "client-cursor");
      assert.equal(params.get("scope"), "mcp:tools tenant:read");
      assert.equal(params.get("tenant_id"), "tenant-acme");
      assert.equal(params.get("organization_id"), "org-acme");
      assert.equal(params.get("account_id"), "acc-123");
    });
  });

  describe("CLI Execution & Child Process", () => {
    it("fails with non-zero exit code when required environment variables are missing", async () => {
      const child = spawn(process.execPath, [bridgeScriptPath], {
        env: {
          PATH: process.env.PATH,
          // Omitting required variables
        },
      });

      let stderr = "";
      child.stderr.on("data", (chunk) => {
        stderr += chunk.toString();
      });

      const exitCode = await new Promise((resolve) => {
        child.on("close", resolve);
      });

      assert.notEqual(exitCode, 0);
      assert.match(stderr, /Missing required environment variable/);
      assert.match(stderr, /SPINEWORKSPACE_TENANT_ID/);
    });

    it("starts from the One Auth alias and answers initialize", async () => {
      const child = spawn(process.execPath, [bridgeScriptPath], {
        env: {
          PATH: process.env.PATH,
          SPINE_GATEWAY_URL: "https://gateway.spineworkspace.com",
          SPINE_AUTH_TOKEN: "session-token",
        },
      });

      let stdout = "";
      let stderr = "";
      child.stdout.on("data", (chunk) => {
        stdout += chunk.toString();
      });
      child.stderr.on("data", (chunk) => {
        stderr += chunk.toString();
      });

      child.stdin.write(JSON.stringify({
        jsonrpc: "2.0",
        id: "alias-init",
        method: "initialize",
        params: {},
      }) + "\n");

      await new Promise((resolve) => setTimeout(resolve, 300));
      child.kill("SIGTERM");

      assert.match(stdout, /"id":"alias-init"/);
      assert.match(stderr, /https:\/\/gateway\.spineworkspace\.com\/api\/v1\/mcp/);
      assert.doesNotMatch(stderr, /session-token/);
    });

    it("starts the workspace package bin and answers initialize", async () => {
      const binPath = join(__dirname, "../packages/mcp-bridge/bin/spineworkspace-mcp-bridge.mjs");
      const child = spawn(process.execPath, [binPath], {
        env: {
          PATH: process.env.PATH,
          SPINE_AUTH_TOKEN: "session-token",
        },
      });
      let stdout = "";
      child.stdout.on("data", (chunk) => {
        stdout += chunk.toString();
      });
      child.stdin.write(JSON.stringify({
        jsonrpc: "2.0",
        id: "bin-init",
        method: "initialize",
      }) + "\n");
      await new Promise((resolve) => setTimeout(resolve, 300));
      child.kill("SIGTERM");
      assert.match(stdout, /"id":"bin-init"/);
    });

    it("starts and responds to initialize JSON-RPC when configured with static token", async () => {
      const child = spawn(process.execPath, [bridgeScriptPath], {
        env: {
          PATH: process.env.PATH,
          SPINEWORKSPACE_MCP_TOKEN: "mock-static-token",
        },
      });

      let stdout = "";
      child.stdout.on("data", (chunk) => {
        stdout += chunk.toString();
      });

      const initMessage = JSON.stringify({
        jsonrpc: "2.0",
        id: "test-init-1",
        method: "initialize",
        params: { protocolVersion: "2025-03-26" },
      });

      child.stdin.write(initMessage + "\n");

      // Wait a moment for response
      await new Promise((resolve) => setTimeout(resolve, 300));
      child.kill("SIGTERM");

      assert.match(stdout, /"serverInfo":\{"name":"spinenetworkMCP","version":"2.0.0"\}/);
      assert.match(stdout, /"protocolVersion":"2025-03-26"/);
    });
  });
});
