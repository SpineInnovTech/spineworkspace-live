#!/usr/bin/env node
/**
 * SpineWorkspace MCP stdio bridge — translates MCP JSON-RPC (stdio) to the
 * cloud MCP server at https://mcp.spineworkspace.com via native MCP protocol.
 *
 * Canonical spinenetworkMCP Contract:
 *   SPINE_GATEWAY_URL               Local-host alias. Bare gateway origin uses /api/v1/mcp.
 *   SPINE_AUTH_TOKEN                One Auth session bearer. Alias of SPINEWORKSPACE_MCP_TOKEN.
 *   SPINEWORKSPACE_MCP_URL          Base URL (default: https://mcp.spineworkspace.com)
 *   SPINEWORKSPACE_TENANT_ID        Tenant ID (required in standard mode)
 *   SPINEWORKSPACE_ORGANIZATION_ID  Organization ID (required in standard mode)
 *   SPINEWORKSPACE_CLIENT_ID        OAuth client_id (required in standard mode)
 *   SPINEWORKSPACE_ACCOUNT_ID       Optional customer account anchor
 *   SPINEWORKSPACE_MCP_TOKEN        Static Bearer token (optional, skips OAuth if set)
 *   SPINEWORKSPACE_SCOPE            OAuth scope (default: mcp:tools mcp:resources memory:read memory:write tenant:read)
 */

export function staticBridgeToken(env = process.env) {
  return (env.SPINE_AUTH_TOKEN || env.SPINEWORKSPACE_MCP_TOKEN || "").trim();
}

export function resolveBridgeUrl(env = process.env) {
  return (env.SPINE_GATEWAY_URL || env.SPINEWORKSPACE_MCP_URL || "https://mcp.spineworkspace.com").trim();
}

export function resolveBridgeEndpoints(env = process.env) {
  return normalizeEndpoints(resolveBridgeUrl(env));
}

function usesGatewayMcpApi(hostname) {
  return hostname === "gateway.spineworkspace.com"
    || hostname.startsWith("gateway.test.spineworkspace.")
    || hostname.startsWith("gateway.spineworkspace.");
}

import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";

// ─── URL Normalization ────────────────────────────────────────────────────────
export function normalizeEndpoints(rawUrl = "https://mcp.spineworkspace.com") {
  const defaultBase = "https://mcp.spineworkspace.com";
  let origin = defaultBase;
  let mcpEndpoint = `${defaultBase}/mcp`;

  try {
    const parsed = new URL(rawUrl);
    origin = parsed.origin;
    const pathname = parsed.pathname.replace(/\/$/, "");
    const bare = !pathname || pathname === "";
    if (!bare) mcpEndpoint = `${origin}${pathname}`;
    else if (usesGatewayMcpApi(parsed.hostname)) mcpEndpoint = `${origin}/api/v1/mcp`;
    else mcpEndpoint = `${origin}/mcp`;
  } catch {
    origin = String(rawUrl).replace(/\/$/, "");
    mcpEndpoint = `${origin}/mcp`;
  }

  return {
    origin,
    tokenEndpoint: `${origin}/oauth/token`,
    mcpEndpoint,
  };
}

// ─── Configuration Validation ────────────────────────────────────────────────
export function validateConfig(env = process.env) {
  const staticToken = staticBridgeToken(env);
  if (staticToken) {
    return { valid: true, missing: [] };
  }

  const tenantId = (env.SPINEWORKSPACE_TENANT_ID || "").trim();
  const orgId = (env.SPINEWORKSPACE_ORGANIZATION_ID || "").trim();
  const clientId = (env.SPINEWORKSPACE_CLIENT_ID || "").trim();

  const missing = [];
  if (!tenantId) missing.push("SPINEWORKSPACE_TENANT_ID");
  if (!orgId) missing.push("SPINEWORKSPACE_ORGANIZATION_ID");
  if (!clientId) missing.push("SPINEWORKSPACE_CLIENT_ID");

  if (missing.length > 0) {
    return { valid: false, missing };
  }
  return { valid: true, missing: [] };
}

// ─── Scoped Header Construction ──────────────────────────────────────────────
export function getScopedHeaders(env = process.env, extra = {}) {
  const headers = { ...extra };
  const tenantId = (env.SPINEWORKSPACE_TENANT_ID || "").trim();
  const orgId = (env.SPINEWORKSPACE_ORGANIZATION_ID || "").trim();
  const clientId = (env.SPINEWORKSPACE_CLIENT_ID || "").trim();
  const accountId = (env.SPINEWORKSPACE_ACCOUNT_ID || "").trim();

  if (tenantId) headers["x-tenant-id"] = tenantId;
  if (orgId) headers["x-organization-id"] = orgId;
  if (clientId) headers["x-client-id"] = clientId;
  if (accountId) headers["x-account-id"] = accountId;

  return headers;
}

// ─── Token Exchange Body Construction ────────────────────────────────────────
export function buildTokenExchangeBody(env = process.env) {
  const tenantId = (env.SPINEWORKSPACE_TENANT_ID || "").trim();
  const orgId = (env.SPINEWORKSPACE_ORGANIZATION_ID || "").trim();
  const clientId = (env.SPINEWORKSPACE_CLIENT_ID || "").trim();
  const accountId = (env.SPINEWORKSPACE_ACCOUNT_ID || "").trim();
  const scope = (
    env.SPINEWORKSPACE_SCOPE || "mcp:tools mcp:resources memory:read memory:write tenant:read"
  ).trim();

  const params = new URLSearchParams({
    grant_type: "client_credentials",
    client_id: clientId,
    scope,
  });
  if (tenantId) params.set("tenant_id", tenantId);
  if (orgId) params.set("organization_id", orgId);
  if (accountId) params.set("account_id", accountId);

  return params.toString();
}

let cachedToken = staticBridgeToken();
let tokenExpiresAt = cachedToken ? Infinity : 0;

function log(...args) {
  process.stderr.write(["[spinenetworkMCP]", ...args].join(" ") + "\n");
}

function send(obj) {
  process.stdout.write(JSON.stringify(obj) + "\n");
}

/**
 * Get a valid Bearer token. Uses static token if configured,
 * otherwise acquires via client_credentials and caches.
 */
async function getToken(endpoints) {
  const now = Math.floor(Date.now() / 1000);
  const staticToken = staticBridgeToken();

  if (staticToken) {
    cachedToken = staticToken;
    tokenExpiresAt = Infinity;
    return cachedToken;
  }

  // Refresh 60s before expiry
  if (cachedToken && now < tokenExpiresAt - 60) {
    return cachedToken;
  }

  log("Acquiring OAuth token via client_credentials...");
  const body = buildTokenExchangeBody(process.env);
  const headers = getScopedHeaders(process.env, {
    "Content-Type": "application/x-www-form-urlencoded",
  });

  const res = await fetch(endpoints.tokenEndpoint, {
    method: "POST",
    headers,
    body,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Token exchange failed: ${res.status} ${text}`);
  }

  const data = await res.json();
  cachedToken = data.access_token;
  tokenExpiresAt = now + (data.expires_in || 3600);
  log(`Token acquired, expires in ${data.expires_in}s`);
  return cachedToken;
}

/**
 * Forward a JSON-RPC request to the cloud MCP server.
 */
async function forwardToCloud(msg, endpoints) {
  const token = await getToken(endpoints);
  const headers = getScopedHeaders(process.env, {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  });

  const res = await fetch(endpoints.mcpEndpoint, {
    method: "POST",
    headers,
    body: JSON.stringify(msg),
  });

  if (!res.ok) {
    const text = await res.text();
    return {
      jsonrpc: "2.0",
      id: msg.id ?? null,
      error: { code: -32000, message: `Cloud MCP error: ${res.status} ${text}` },
    };
  }

  return await res.json();
}

/**
 * Handle initialize locally (client expects immediate response with server info).
 */
function handleInitialize(id) {
  send({
    jsonrpc: "2.0",
    id,
    result: {
      protocolVersion: "2025-03-26",
      capabilities: { tools: {} },
      serverInfo: {
        name: "spinenetworkMCP",
        version: "2.0.0",
      },
    },
  });
}

/**
 * Process incoming JSON-RPC message from stdio.
 */
async function handleMessage(msg, endpoints) {
  const method = msg.method;
  const id = msg.id;

  // Notifications — no response needed
  if (method === "notifications/initialized" || method === "notifications/cancelled") {
    return;
  }

  // Initialize handled locally for speed
  if (method === "initialize") {
    handleInitialize(id);
    return;
  }

  // Everything else (tools/list, tools/call, etc.) forwards to cloud
  try {
    const response = await forwardToCloud(msg, endpoints);
    send(response);
  } catch (err) {
    log("Error forwarding to cloud:", err.message);
    send({
      jsonrpc: "2.0",
      id: id ?? null,
      error: { code: -32603, message: err.message },
    });
  }
}

export function localHostManifests(gatewayUrl = "https://gateway.spineworkspace.com") {
  const origin = String(gatewayUrl).replace(/\/$/, "");
  return {
    claudeDesktop: {
      mcpServers: {
        "spine-network": {
          command: "npx",
          args: ["-y", "@spineworkspace/mcp-bridge"],
          env: {
            SPINE_GATEWAY_URL: origin,
            SPINE_AUTH_TOKEN: "${SPINE_AUTH_TOKEN}",
          },
        },
      },
    },
    cursor: {
      mcpServers: {
        "spine-network": {
          url: `${origin}/api/v1/mcp/sse`,
          headers: {
            Authorization: "Bearer ${SPINE_AUTH_TOKEN}",
          },
        },
      },
    },
    zed: {
      context_servers: {
        "spine-network": {
          command: {
            path: "npx",
            args: ["-y", "@spineworkspace/mcp-bridge"],
          },
          settings: {
            gateway_url: origin,
          },
          env: {
            SPINE_GATEWAY_URL: origin,
            SPINE_AUTH_TOKEN: "${SPINE_AUTH_TOKEN}",
          },
        },
      },
    },
  };
}

export function main() {
  const endpoints = normalizeEndpoints(resolveBridgeUrl());
  const tenantId = (process.env.SPINEWORKSPACE_TENANT_ID || "").trim();
  const orgId = (process.env.SPINEWORKSPACE_ORGANIZATION_ID || "").trim();
  const clientId = (process.env.SPINEWORKSPACE_CLIENT_ID || "").trim();

  log(`Bridge started → ${endpoints.mcpEndpoint}`);
  log(`Client: ${clientId || "static-token"}, Org: ${orgId || "n/a"}, Tenant: ${tenantId || "n/a"}`);

  const rl = createInterface({ input: process.stdin, terminal: false });
  rl.on("line", (line) => {
    let msg;
    try {
      msg = JSON.parse(line);
    } catch {
      return;
    }
    if (msg?.jsonrpc === "2.0" && msg.method !== undefined) {
      handleMessage(msg, endpoints);
    }
  });
}

export function startBridge() {
  const check = validateConfig();
  if (!check.valid) {
    process.stderr.write(
      `[spinenetworkMCP] Error: Missing required environment variable(s): ${check.missing.join(", ")}\n` +
      `[spinenetworkMCP] Provide these in your MCP configuration env block, or supply SPINE_AUTH_TOKEN or SPINEWORKSPACE_MCP_TOKEN.\n`
    );
    process.exit(1);
  }
  main();
}

const isDirectRun = Boolean(
  process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]
);

if (isDirectRun) startBridge();
