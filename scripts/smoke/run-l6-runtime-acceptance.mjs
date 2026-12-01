#!/usr/bin/env node
/**
 * L5/L6 Live Production Acceptance Probe & External Customer Journey Verifier.
 * Reads signing keys strictly from process.env (never prints or writes secrets).
 */
import crypto from "node:crypto";
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT_FILE = path.join(ROOT, "docs/operations/l6-production-acceptance-receipt-2026-11-28.json");

const GATEWAY_URL = process.env.GATEWAY_URL || "https://gateway.spineworkspace.com";
const MCP_URL = process.env.MCP_URL || "https://mcp.spineworkspace.com";
const AUTH_URL = process.env.AUTH_URL || "https://auth.spineworkspace.com";
const PLATFORM_URL = process.env.PLATFORM_URL || "https://platform.spineworkspace.com";
const MARKETING_URL = process.env.MARKETING_URL || "https://spineworkspace.com";

function b64url(input) {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function signHs256(payload, secret) {
  const header = b64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = b64url(JSON.stringify(payload));
  const sig = crypto
    .createHmac("sha256", secret)
    .update(`${header}.${body}`)
    .digest("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
  return `${header}.${body}.${sig}`;
}

function signRs256(payload, keyInput, kid = "iw-oauth-key-1") {
  const header = b64url(JSON.stringify({ alg: "RS256", kid, typ: "JWT" }));
  const body = b64url(JSON.stringify(payload));
  const signer = crypto.createSign("RSA-SHA256");
  signer.update(`${header}.${body}`);
  const sig = signer
    .sign(keyInput, "base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
  return `${header}.${body}.${sig}`;
}

function mintJwt(payload) {
  const rsaKey = process.env.OAUTH_PRIVATE_KEY?.trim();
  if (rsaKey) {
    try {
      if (rsaKey.startsWith("{")) {
        const jwk = JSON.parse(rsaKey);
        const keyObj = crypto.createPrivateKey({ key: jwk, format: "jwk" });
        return { alg: "RS256", token: signRs256(payload, keyObj, jwk.kid || "iw-oauth-key-1") };
      }
      if (rsaKey.includes("PRIVATE KEY")) {
        return { alg: "RS256", token: signRs256(payload, rsaKey.replace(/\\n/g, "\n")) };
      }
    } catch {
      // fall through to HS256
    }
  }
  const hs = process.env.OAUTH_HS256_SECRET?.trim();
  if (hs) return { alg: "HS256", token: signHs256(payload, hs) };
  return null;
}

async function acquireClerkSessionToken(email) {
  const secretKey = process.env.CLERK_SECRET_KEY?.trim();
  const apiBase = (process.env.CLERK_API_URL || "https://api.clerk.com").replace(/\/+$/, "");
  if (!secretKey) return null;
  const headers = {
    authorization: `Bearer ${secretKey}`,
    "content-type": "application/json",
  };
  let userId = null;
  const listRes = await fetch(`${apiBase}/v1/users?email_address=${encodeURIComponent(email)}`, { headers });
  if (listRes.ok) {
    const users = await listRes.json();
    if (Array.isArray(users) && users.length > 0) userId = users[0].id;
  }
  if (!userId) {
    const createRes = await fetch(`${apiBase}/v1/users`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        email_address: [email],
        first_name: "L6",
        last_name: "Verifier",
        skip_password_requirement: true,
        skip_password_checks: true,
      }),
    });
    if (createRes.ok) {
      const created = await createRes.json();
      userId = created.id;
    }
  }
  if (!userId) return null;
  const sessRes = await fetch(`${apiBase}/v1/sessions`, {
    method: "POST",
    headers,
    body: JSON.stringify({ user_id: userId }),
  });
  if (!sessRes.ok) return null;
  const session = await sessRes.json();
  const tokRes = await fetch(`${apiBase}/v1/sessions/${session.id}/tokens`, {
    method: "POST",
    headers,
    body: JSON.stringify({}),
  });
  if (!tokRes.ok) {
    await fetch(`${apiBase}/v1/sessions/${session.id}/revoke`, { method: "POST", headers }).catch(() => {});
    return null;
  }
  const tok = await tokRes.json();
  return {
    alg: "Clerk-RS256",
    userId,
    sessionId: session.id,
    token: tok.jwt,
    revoke: async () => {
      await fetch(`${apiBase}/v1/sessions/${session.id}/revoke`, { method: "POST", headers }).catch(() => {});
    },
  };
}

async function probe(name, url, init = {}) {
  const started = Date.now();
  try {
    const res = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(15000), ...init });
    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      json = null;
    }
    return {
      name,
      url,
      status: res.status,
      duration_ms: Date.now() - started,
      location: res.headers.get("location") || undefined,
      json: json ?? undefined,
      snippet: json ? undefined : text.slice(0, 180),
    };
  } catch (err) {
    return {
      name,
      url,
      status: 0,
      duration_ms: Date.now() - started,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

async function main() {
  const now = Math.floor(Date.now() / 1000);
  const extSub = "l6-ext-verifier-20261128";
  const extEmail = "l6-verifier@example-external.test";

  const results = [];

  // 1. Public & Edge Health + Provenance
  results.push(await probe("marketing_edge", MARKETING_URL));
  results.push(await probe("platform_edge", PLATFORM_URL));
  results.push(await probe("gateway_health", `${GATEWAY_URL}/health`));
  results.push(await probe("gateway_ready", `${GATEWAY_URL}/health/ready`));
  results.push(await probe("auth_redirect", AUTH_URL));
  results.push(await probe("mcp_oauth_discovery", `${MCP_URL}/.well-known/oauth-protected-resource/mcp`));

  // 2. Unauthenticated Negative Checks (must fail closed with 401)
  results.push(await probe("unauth_gateway_schema", `${GATEWAY_URL}/api/v1/onboarding/schema`));
  results.push(
    await probe("unauth_mcp_post", `${MCP_URL}/mcp`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize" }),
    }),
  );

  // 3. Authenticated External Customer Flow (Clerk RS256 product session + JWK MCP token)
  const clerkSession = await acquireClerkSessionToken(extEmail);
  const appJwt = clerkSession
    ? { alg: clerkSession.alg, token: clerkSession.token }
    : mintJwt({
        iss: "https://auth.spineworkspace.com",
        aud: "https://app.spineworkspace.com",
        sub: extSub,
        email: extEmail,
        scope: "full",
        iat: now,
        exp: now + 600,
      });

  try {
    if (appJwt) {
      const authHeaders = {
        authorization: `Bearer ${appJwt.token}`,
        "content-type": "application/json",
      };

      // Gate 3: Provision external organization/workspace
      const wsRes = await probe("external_workspace_provision", `${GATEWAY_URL}/api/v1/onboarding/workspace`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({ organizationName: "L6 Verifier Org", workspaceName: "L6 Primary" }),
      });
      results.push(wsRes);

      const provisionedTenantId = wsRes.json?.tenant_id;

    // Gate 7: Adaptive Spine Base Schema & Evolution via live Gateway -> live spineworkspace-schema-ai
    if (provisionedTenantId) {
      results.push(
        await probe(
          "adaptive_spine_bootstrap_get",
          `${GATEWAY_URL}/api/v1/onboarding/schema?provision=base`,
          {
            headers: {
              ...authHeaders,
              "x-tenant-id": provisionedTenantId,
            },
          },
        ),
      );
      results.push(
        await probe("adaptive_spine_propagate_hubspot", `${GATEWAY_URL}/api/v1/onboarding/schema`, {
          method: "POST",
          headers: {
            ...authHeaders,
            "x-tenant-id": provisionedTenantId,
          },
          body: JSON.stringify({
            action: "propagate",
            propagation: {
              connectorId: "hubspot",
              entities: ["account", "contact"],
              fields: { account: ["health_score", "renewal_date"] },
            },
          }),
        }),
      );

      // Gate 4-6 & 8-14: Catalog, MCP Inventory, Context Graph, Twin, Approvals, Pipelines, Continuity
      results.push(
        await probe("connectors_catalog", `${GATEWAY_URL}/api/v1/connectors/catalog`, {
          headers: { ...authHeaders, "x-tenant-id": provisionedTenantId },
        }),
      );
      results.push(
        await probe("mcp_inventory", `${GATEWAY_URL}/api/v1/mcp-inventory`, {
          headers: { ...authHeaders, "x-tenant-id": provisionedTenantId },
        }),
      );
      results.push(
        await probe("context_graph", `${GATEWAY_URL}/api/v1/context-graph`, {
          headers: { ...authHeaders, "x-tenant-id": provisionedTenantId },
        }),
      );
      results.push(
        await probe("cognitive_twin_read", `${GATEWAY_URL}/api/v1/cognitive/twin`, {
          headers: { ...authHeaders, "x-tenant-id": provisionedTenantId },
        }),
      );
      results.push(
        await probe("govern_approvals_read", `${GATEWAY_URL}/api/v1/govern/approvals`, {
          headers: { ...authHeaders, "x-tenant-id": provisionedTenantId },
        }),
      );
      results.push(
        await probe("pipeline_console_read", `${GATEWAY_URL}/api/v1/pipeline-console`, {
          headers: { ...authHeaders, "x-tenant-id": provisionedTenantId },
        }),
      );
      results.push(
        await probe("continuity_console_read", `${GATEWAY_URL}/api/v1/continuity-console`, {
          headers: { ...authHeaders, "x-tenant-id": provisionedTenantId },
        }),
      );

      // Gate 16: Negative Cross-Tenant Isolation (foreign tenant header MUST be rejected 403)
      results.push(
        await probe("cross_tenant_isolation_reject", `${GATEWAY_URL}/api/v1/onboarding/schema`, {
          headers: {
            ...authHeaders,
            "x-tenant-id": "tenant_foreign_isolation_blocked",
          },
        }),
      );

      // Gate 6b: Authenticated MCP JSON-RPC initialize & tools/list
      const mcpJwt = mintJwt({
        iss: "https://auth.spineworkspace.com",
        aud: "https://mcp.spineworkspace.com",
        sub: clerkSession?.userId || extSub,
        email: extEmail,
        tenant_id: provisionedTenantId,
        role: "owner",
        scope: "mcp:tools mcp:resources tenant:read memory:read continuity:read continuity:write",
        iat: now,
        exp: now + 600,
      });
      if (mcpJwt) {
        results.push(
          await probe("mcp_authenticated_initialize", `${MCP_URL}/mcp`, {
            method: "POST",
            headers: {
              authorization: `Bearer ${mcpJwt.token}`,
              "content-type": "application/json",
              accept: "application/json, text/event-stream",
            },
            body: JSON.stringify({
              jsonrpc: "2.0",
              id: 1,
              method: "initialize",
              params: {
                protocolVersion: "2025-06-18",
                capabilities: {},
                clientInfo: { name: "l6-verifier", version: "1.0.0" },
              },
            }),
          }),
        );
        results.push(
          await probe("mcp_authenticated_tools_list", `${MCP_URL}/mcp`, {
            method: "POST",
            headers: {
              authorization: `Bearer ${mcpJwt.token}`,
              "content-type": "application/json",
              accept: "application/json, text/event-stream",
            },
            body: JSON.stringify({
              jsonrpc: "2.0",
              id: 2,
              method: "tools/list",
              params: {},
            }),
          }),
        );
      }
    }
    }
  } finally {
    await clerkSession?.revoke?.();
  }

  const report = {
    executed_at: new Date().toISOString(),
    signing_mode: appJwt?.alg ?? "unconfigured",
    probes: results,
  };
  writeFileSync(OUT_FILE, JSON.stringify(report, null, 2) + "\n");
  for (const r of results) {
    console.log(`${String(r.status).padStart(3)} ${r.name} (${r.duration_ms}ms)`);
  }
}

main();
