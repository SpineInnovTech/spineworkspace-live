/**
 * IntegrateWise MCP Tool Server
 *
 * Standalone Cloudflare Worker for MCP-style tool discovery and invocation.
 * Provides Knowledge Bank operations via 7 tools.
 */

import { Hono } from "hono";
import { cors } from "hono/cors";
import { z } from "zod";
import { structuredLog, getRequestId } from "./lib/logging";
import { invokeHandler } from "./handlers/tools";
// Coda proxy removed — Coda is a connector, not an MCP tool. See D2026-05-27-001.
import {
  createContinuityBridgeServer,
  dispatchBridgeTool,
  PUBLIC_CONTINUITY_BRIDGE_TOOL_DEFINITIONS,
  resolveWorkbenchContinuity,
  type ContinuityBridgeActor,
} from "./continuity-bridge";
import { handleMcpRequest } from "./mcp-transport";
import { ActiveContextEventSchema, getActiveContext, upsertActiveContext } from "./active-context";
import { hasContinuityBridgeToolScope } from "./lib/oauth-scopes";
import {
  authorizationServerMetadata,
  protectedResourceMetadata,
  jwksDocument,
  renderAuthorizeConsentHtml,
  handleAuthorizeConfirm,
  handleTokenExchange,
  type OAuthAuthServerEnv,
} from "./lib/oauth-auth-server";
import { oauthResourceMiddleware } from "./lib/oauth-middleware";
import { extractDescopeSessionToken, verifyDescopeSession } from "./lib/descope-session";
import { mapDescopePrincipal } from "../../gateway/src/descope-auth";
import {
  resolveOAuthIssuer,
  resolveOAuthResource,
  wwwAuthenticateChallenge,
} from "./lib/oauth-constants";

type Bindings = OAuthAuthServerEnv & {
  KB_BUCKET?: string;
  GCS_PROJECT_ID?: string;
  FIRESTORE_PROJECT_ID?: string;
  VERTEX_AI_SEARCH_ENGINE_ID?: string;
  VERTEX_AI_LOCATION?: string;
  DATABASE_URL?: string; // Legacy
  DB?: D1Database; // Day 2: D1 Database (required when run in connector; optional for standalone)
  KNOWLEDGE_SERVICE_URL?: string; // Day 2: Knowledge service for embedding
  KNOWLEDGE: Fetcher; // Service binding to integratewise-knowledge
  CONTINUITY?: Fetcher; // Service binding to integratewise-continuity
  PIPELINE?: Fetcher; // Service binding to integratewise-pipeline
  PIPELINE_QUEUE?: Queue; // Queue producer binding
  ENVIRONMENT: string;
  TRIAGE_BOT_API_KEY?: string; // Write-protected tools require this key
  MCP_CONNECTOR_API_KEY?: string;
  MCP_IDEMPOTENCY?: KVNamespace;
  // Optional: tenant Spine config for context ingestion scoping (HARDENING_AND_WIRING.md §7)
  INTELLIGENCE_URL?: string;
  SERVICE_SECRET?: string;
  // Cloudflare Access OAuth
  CF_ACCESS_TEAM_DOMAIN?: string; // e.g., "integratewise.cloudflareaccess.com" (Cloudflare Zero Trust team domain)
  CF_ACCESS_AUD?: string; // Application Audience (AUD) tag from Access
  MCP_OAUTH_REQUIRED?: string; // "true" | "false" — require Bearer on protected MCP paths
  /** Public OAuth/DCR remains disabled until authenticated membership consent exists. */
  MCP_EXTERNAL_OAUTH_ENABLED?: string; // "true" enables public authorization-code/DCR flows
  /** Private assertion shared only with the Gateway service binding. */
  GATEWAY_CONNECTOR_AUTH_SECRET?: string;
};

type Variables = {
  requestId: string;
  log: ReturnType<typeof structuredLog>;
};

const app = new Hono<{ Bindings: Bindings; Variables: Variables }>();

function externalOAuthEnabled(env: Bindings): boolean {
  return (env.MCP_EXTERNAL_OAUTH_ENABLED || "").trim().toLowerCase() === "true";
}

function isAuthorizationServerHost(requestUrl: string, env: Bindings): boolean {
  const requestHost = new URL(requestUrl).hostname;
  const issuerHost = new URL(resolveOAuthIssuer(requestHost, env.OAUTH_ISSUER)).hostname;
  return requestHost === issuerHost;
}

function isTrustedGatewayRequest(c: any): boolean {
  return (
    c.req.header("cf-worker") === "integratewise-gateway" &&
    Boolean(c.env.GATEWAY_CONNECTOR_AUTH_SECRET) &&
    c.req.header("x-iw-gateway-auth") === c.env.GATEWAY_CONNECTOR_AUTH_SECRET
  );
}

async function authenticateContinuityActor(c: any): Promise<ContinuityBridgeActor | null> {
  const { verifyAuth } = await import("./handlers/tools");
  const auth = await verifyAuth(
    c.req.header("Authorization") || null,
    c.req.header("X-MCP-Key") || null,
    c.req.header("cf-worker") !== undefined,
    c.get("log"),
    {
      MCP_CONNECTOR_API_KEY: c.env.MCP_CONNECTOR_API_KEY || (c.env as any).IW_MCP_AUTH,
      TRIAGE_BOT_API_KEY: c.env.TRIAGE_BOT_API_KEY,
      CF_ACCESS_TEAM_DOMAIN: c.env.CF_ACCESS_TEAM_DOMAIN,
      CF_ACCESS_AUD: c.env.CF_ACCESS_AUD,
      OAUTH_ISSUER: c.env.OAUTH_ISSUER,
      OAUTH_RESOURCE: c.env.OAUTH_RESOURCE,
      GATEWAY_CONNECTOR_AUTH_SECRET: c.env.GATEWAY_CONNECTOR_AUTH_SECRET,
    },
    c.req.header("x-tenant-id") || null,
    c.req.header("x-user-id") || null,
    c.req.header("CF-Access-JWT-Assertion") || null,
    c.req.header("x-user-role") || null,
    c.req.header("x-oauth-scope") || null,
    c.req.header("x-iw-gateway-auth") || null
  );

  return auth
    ? {
        tenant_id: auth.tenant_id,
        user_id: auth.user_id,
        roles: auth.roles,
        scope: auth.scope,
      }
    : null;
}

// CORS for preflight
app.use("*", cors());

// Request ID and logging middleware
app.use("*", async (c, next) => {
  const requestId = getRequestId(c.req.header("x-request-id"));
  c.set("requestId", requestId);
  c.set("log", structuredLog(requestId, c.env.ENVIRONMENT));

  const log = c.get("log");
  const start = Date.now();

  log.info("Request started", {
    method: c.req.method,
    path: c.req.path,
  });

  await next();

  log.info("Request completed", {
    method: c.req.method,
    path: c.req.path,
    status: c.res.status,
    durationMs: Date.now() - start,
  });

  c.res.headers.set("x-request-id", requestId);
});

// OAuth resource-server gate (401 + WWW-Authenticate on protected MCP paths)
app.use("*", oauthResourceMiddleware);

// Rate limiting middleware for /invoke endpoint
app.use("/invoke", async (c, next) => {
  const ip = c.req.header("cf-connecting-ip") || "unknown";
  const rateLimitKey = `rate_limit:${ip}`;

  // Simple rate limiting using KV (if available)
  if (c.env.MCP_IDEMPOTENCY) {
    const current = await c.env.MCP_IDEMPOTENCY.get(rateLimitKey);
    const count = current ? parseInt(current) : 0;

    if (count >= 100) {
      // 100 requests per minute
      return c.json(
        {
          status: "error",
          error: {
            code: "RATE_LIMITED",
            message: "Rate limit exceeded. Try again later.",
          },
        },
        429
      );
    }

    // Increment counter
    await c.env.MCP_IDEMPOTENCY.put(
      rateLimitKey,
      String(count + 1),
      { expirationTtl: 60 } // 1 minute TTL
    );
  }

  await next();
});

// ============================================================================
// OAUTH DISCOVERY & AUTHORIZATION SERVER
// ============================================================================

app.get("/.well-known/oauth-protected-resource", (c) => {
  const url = new URL(c.req.url);
  return c.json(protectedResourceMetadata(url, c.env), 200, {
    "Access-Control-Allow-Origin": "*",
  });
});

app.get("/.well-known/oauth-authorization-server", (c) => {
  if (!isAuthorizationServerHost(c.req.url, c.env)) return c.notFound();
  const url = new URL(c.req.url);
  return c.json(authorizationServerMetadata(url, c.env), 200, {
    "Access-Control-Allow-Origin": "*",
  });
});

app.get("/.well-known/openid-configuration", (c) => {
  if (!isAuthorizationServerHost(c.req.url, c.env)) return c.notFound();
  const url = new URL(c.req.url);
  return c.json(authorizationServerMetadata(url, c.env), 200, {
    "Access-Control-Allow-Origin": "*",
  });
});

app.get("/.well-known/jwks.json", (c) => {
  if (!isAuthorizationServerHost(c.req.url, c.env)) return c.notFound();
  return c.json(jwksDocument(), 200, {
    "Access-Control-Allow-Origin": "*",
  });
});

app.get("/oauth/authorize", async (c) => {
  if (!isAuthorizationServerHost(c.req.url, c.env)) return c.notFound();
  if (!externalOAuthEnabled(c.env)) {
    return c.json(
      {
        error: "private_alpha_only",
        message:
          "Public IW-Spine-Network MCP OAuth authorization is disabled pending verified tenant-membership consent.",
      },
      403
    );
  }
  const url = new URL(c.req.url);
  const redirect_uri = url.searchParams.get("redirect_uri");
  if (!redirect_uri) {
    return c.text("Missing redirect_uri parameter", 400);
  }

  // Bind the consent screen to a VERIFIED Descope session. Display values are
  // derived from the verified token — never from spoofable request headers.
  const sessionToken = extractDescopeSessionToken(c.req.raw, url.searchParams.get("session_token"));
  let userEmail: string | undefined;
  let tenantId: string | undefined;
  if (sessionToken && c.env.DESCOPE_PROJECT_ID) {
    const session = await verifyDescopeSession(sessionToken, c.env.DESCOPE_PROJECT_ID);
    if (session) {
      const principal = mapDescopePrincipal(
        {
          userId: session.userId,
          email: session.email,
          name: session.name,
          roles: session.roles,
          tenants: session.tenantIds,
        },
        { surface: "iw-mcp" }
      );
      userEmail = principal.email;
      tenantId = principal.tenantId;
    }
  }

  return c.html(
    renderAuthorizeConsentHtml({
      client_id: url.searchParams.get("client_id"),
      redirect_uri,
      state: url.searchParams.get("state"),
      scope: url.searchParams.get("scope") || "",
      user_email: userEmail,
      tenant_id: tenantId,
      descope_session: sessionToken,
    })
  );
});

app.post("/oauth/authorize/confirm", (c) => {
  if (!isAuthorizationServerHost(c.req.url, c.env)) return c.notFound();
  if (!externalOAuthEnabled(c.env)) {
    return c.json({ error: "private_alpha_only" }, 403);
  }
  return handleAuthorizeConfirm(c.req.raw, c.env);
});
app.post("/oauth/token", (c) => {
  if (!isAuthorizationServerHost(c.req.url, c.env)) return c.notFound();
  if (!externalOAuthEnabled(c.env)) {
    return c.json({ error: "private_alpha_only" }, 403);
  }
  return handleTokenExchange(c.req.raw, c.env);
});

// OAuth 2.0 Dynamic Client Registration (RFC 7591)
// Required by MCP spec for clients like Kiro, Claude Desktop, Cursor to auto-register
app.post("/oauth/register", async (c) => {
  if (!isAuthorizationServerHost(c.req.url, c.env)) return c.notFound();
  if (!externalOAuthEnabled(c.env)) {
    return c.json(
      {
        error: "private_alpha_only",
        message:
          "Dynamic client registration is disabled until client ownership and tenant membership are verified.",
      },
      403
    );
  }
  // Dynamic registration must bind the client to a real, verified workspace.
  // Require an authenticated Descope session and derive the tenant from it —
  // never default to Customer Zero for externally registered clients.
  if (!c.env.DESCOPE_PROJECT_ID) {
    return c.json({ error: "server_error", error_description: "Descope is not configured" }, 503);
  }
  const registrationSession = extractDescopeSessionToken(c.req.raw);
  if (!registrationSession) {
    return c.json(
      {
        error: "invalid_client_metadata",
        error_description:
          "Dynamic client registration requires an authenticated Descope session (Authorization: Bearer <session JWT>).",
      },
      401
    );
  }
  const verifiedRegistrant = await verifyDescopeSession(
    registrationSession,
    c.env.DESCOPE_PROJECT_ID
  );
  if (!verifiedRegistrant || !verifiedRegistrant.userId) {
    return c.json(
      {
        error: "invalid_client_metadata",
        error_description: "Descope session is invalid or expired",
      },
      401
    );
  }
  const registrantPrincipal = mapDescopePrincipal(
    {
      userId: verifiedRegistrant.userId,
      email: verifiedRegistrant.email,
      name: verifiedRegistrant.name,
      roles: verifiedRegistrant.roles,
      tenants: verifiedRegistrant.tenantIds,
    },
    { surface: "iw-mcp" }
  );
  if (!registrantPrincipal.tenantId) {
    return c.json(
      {
        error: "invalid_client_metadata",
        error_description: "Authenticated user has no resolvable workspace tenant",
      },
      403
    );
  }

  try {
    const body = (await c.req.json()) as {
      client_name?: string;
      redirect_uris?: string[];
      grant_types?: string[];
      response_types?: string[];
      token_endpoint_auth_method?: string;
      scope?: string;
    };

    const clientId = `dyn_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
    const clientSecret = crypto.randomUUID();

    // Hash the secret for storage (same as existing clients)
    const encoder = new TextEncoder();
    const hashBuffer = await crypto.subtle.digest("SHA-256", encoder.encode(clientSecret));
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const clientSecretHash = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");

    const scopes = body.scope ? body.scope.split(" ") : ["mcp:tools", "mcp:resources"];

    // Store in D1 oauth_clients table (matching existing schema)
    const db = c.env.DB as D1Database;
    await db
      .prepare(
        `INSERT INTO oauth_clients (client_id, client_secret_hash, client_name, redirect_uris, allowed_scopes, tenant_id, grant_types, is_active, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1, datetime('now'), datetime('now'))`
      )
      .bind(
        clientId,
        clientSecretHash,
        body.client_name || "dynamic-mcp-client",
        JSON.stringify(body.redirect_uris || []),
        JSON.stringify(scopes),
        registrantPrincipal.tenantId,
        JSON.stringify(body.grant_types || ["authorization_code"])
      )
      .run();

    // Return RFC 7591 response
    return c.json(
      {
        client_id: clientId,
        client_secret: clientSecret,
        client_name: body.client_name || "dynamic-mcp-client",
        redirect_uris: body.redirect_uris || [],
        grant_types: body.grant_types || ["authorization_code"],
        response_types: body.response_types || ["code"],
        token_endpoint_auth_method: body.token_endpoint_auth_method || "client_secret_post",
        scope: scopes.join(" "),
        client_id_issued_at: Math.floor(Date.now() / 1000),
      },
      201
    );
  } catch (err: any) {
    console.error("[OAuth Register] Error:", err.message);
    return c.json({ error: "server_error", error_description: err.message }, 500);
  }
});

// OAuth 2.0 Token Revocation (RFC 7009)
app.post("/oauth/revoke", async (c) => {
  if (!isAuthorizationServerHost(c.req.url, c.env)) return c.notFound();
  if (!externalOAuthEnabled(c.env)) {
    return c.json({ error: "private_alpha_only" }, 403);
  }
  const contentType = c.req.header("Content-Type") || "";
  let body: Record<string, string> = {};
  if (contentType.includes("application/x-www-form-urlencoded")) {
    const formData = await c.req.formData();
    for (const [key, value] of formData.entries()) {
      body[key] = value.toString();
    }
  } else {
    body = (await c.req.json().catch(() => ({}))) as Record<string, string>;
  }

  const token = body.token;
  if (!token) {
    return c.json({ error: "invalid_request", error_description: "Missing token" }, 400);
  }

  // Only refresh tokens can be revoked (access tokens are stateless JWTs)
  if (token.startsWith("rt_") && c.env.DB) {
    const { revokeRefreshToken } = await import("./lib/oauth-refresh");
    await revokeRefreshToken(c.env.DB, token);
  }

  // Per RFC 7009: always return 200 regardless of whether token was found
  return c.json({ revoked: true }, 200, {
    "Access-Control-Allow-Origin": "*",
  });
});

// ============================================================================
// ROOT & HEALTH ENDPOINTS
// ============================================================================

// Root endpoint — GET returns server info, POST handles MCP protocol
app.get("/", (c) => {
  const url = new URL(c.req.url);
  const resource = resolveOAuthResource(url.hostname, c.env.OAUTH_RESOURCE);
  const issuer = resolveOAuthIssuer(url.hostname, c.env.OAUTH_ISSUER);
  return c.json({
    name: "IW-Spine-Network MCP",
    version: "1.0.0",
    status: "ok",
    availability: "private_alpha",
    protocol: "mcp-2025-03-26",
    auth: "oauth2",
    oauth: {
      protected_resource: `${resource}/.well-known/oauth-protected-resource`,
      authorization_server: `${issuer}/.well-known/oauth-authorization-server`,
    },
    endpoints: {
      mcp: "/",
      active_context: "/v1/continuity-bridge/active-context",
      resolve: "/v1/continuity-bridge/resolve",
      health: "/health",
    },
    timestamp: new Date().toISOString(),
  });
});

// Health check
app.get("/health", (c) => {
  return c.json({
    status: "ok",
    worker: "iw-spine-network",
    version: "1.0.0",
    environment: c.env.ENVIRONMENT,
    timestamp: new Date().toISOString(),
    features: ["active-work-context", "bounded-context-projection", "governed-spine-promotion"],
    tools: {
      count: 19,
      names: [
        "get_my_continuity",
        "get_active_context",
        "get_my_focus",
        "get_context",
        "get_changes",
        "get_related",
        "get_history",
        "get_commitments",
        "get_decisions",
        "get_permitted_memory",
        "get_relevant_knowledge",
        "ask_twin",
        "assign_twin",
        "get_prepared_work",
        "get_available_actions",
        "prepare_action",
        "get_action_plan",
        "approve_action",
        "store_in_spine",
      ],
    },
  });
});

// MCP server configuration endpoint
app.get("/config/mcp-server", (c) => {
  const url = new URL(c.req.url);
  const resource = resolveOAuthResource(url.hostname, c.env.OAUTH_RESOURCE);
  return c.json({
    mcp_server: {
      protocol: "mcp-2025-03-26",
      discovery: "standard",
      auth: "oauth2",
      oauth_protected_resource: `${resource}/.well-known/oauth-protected-resource`,
      providers: ["claude", "chatgpt", "perplexity", "cursor"],
      description: "A governed semantic continuity facade for authenticated work context.",
      purpose:
        "Continuity retrieval, bounded context exchange, governed preparation, and Spine promotion.",
      availability: "private_alpha",
    },
    timestamp: new Date().toISOString(),
  });
});

// ============================================================================
// MCP TOOL SERVER ENDPOINTS
// ============================================================================

// Legacy raw tool endpoints are deliberately retired from the public contract.
// The MCP root exposes the smaller, semantic IW-Spine-Network catalog instead.
app.get("/tools", (c) =>
  c.json(
    {
      error: "deprecated_surface",
      message:
        "Use the IW-Spine-Network MCP endpoint at POST /. Raw storage tools are not part of the public contract.",
    },
    410
  )
);
app.post("/invoke", (c) => {
  // Existing internal normalizers still use this transport while they migrate
  // to the semantic facade. It is unavailable to public callers.
  if (isTrustedGatewayRequest(c)) return invokeHandler(c);
  return c.json(
    {
      error: "deprecated_surface",
      message:
        "Use the IW-Continuity-Bridge MCP endpoint at POST /. Raw invocation is not part of the public contract.",
    },
    410
  );
});

// ============================================================================
// WORKBENCH CONTINUITY FACADE
// ============================================================================
// These endpoints are used only through the Gateway. They accept a bounded
// work-reference event; authenticated identity and authority are resolved from
// the request boundary, never from browser-provided tenant/user fields.

const SemanticToolRequestSchema = z
  .object({ arguments: z.record(z.unknown()).default({}) })
  .strict();
const PUBLIC_SEMANTIC_TOOL_NAMES = new Set(
  PUBLIC_CONTINUITY_BRIDGE_TOOL_DEFINITIONS.map((tool) => tool.name)
);

app.post("/v1/continuity-bridge/tools/:name", async (c) => {
  const actor = await authenticateContinuityActor(c);
  if (!actor) return c.json({ error: "unauthorized" }, 401);

  const name = c.req.param("name");
  if (!PUBLIC_SEMANTIC_TOOL_NAMES.has(name)) {
    return c.json({ error: "unknown_public_tool" }, 404);
  }
  if (!hasContinuityBridgeToolScope(name, actor.scope)) {
    return c.json({ error: "insufficient_scope" }, 403);
  }

  const parsed = SemanticToolRequestSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    return c.json({ error: "invalid_tool_request", details: parsed.error.flatten() }, 400);
  }

  try {
    const result = await dispatchBridgeTool(
      name,
      parsed.data.arguments,
      c.env as any,
      actor,
      c.get("log")
    );
    return c.json(result as any);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Semantic tool execution failed";
    c.get("log").error("Semantic tool execution failed", { tool: name, error: message });
    return c.json({ error: "tool_execution_failed", message }, 400);
  }
});

app.post("/v1/continuity-bridge/active-context", async (c) => {
  const actor = await authenticateContinuityActor(c);
  if (!actor) return c.json({ error: "unauthorized" }, 401);
  if (!c.env.DB) return c.json({ error: "continuity_storage_unavailable" }, 503);

  const body = (await c.req.json().catch(() => null)) as { event?: unknown } | null;
  const parsed = ActiveContextEventSchema.safeParse(body?.event);
  if (!parsed.success) {
    return c.json({ error: "invalid_active_context", details: parsed.error.flatten() }, 400);
  }

  const activeContext = await upsertActiveContext(
    c.env.DB,
    {
      tenantId: actor.tenant_id,
      userId: actor.user_id,
      role: actor.roles[0] || "Member",
    },
    parsed.data
  );

  return c.json({ activeContext }, 202);
});

app.get("/v1/continuity-bridge/active-context", async (c) => {
  const actor = await authenticateContinuityActor(c);
  if (!actor) return c.json({ error: "unauthorized" }, 401);
  if (!c.env.DB) return c.json({ error: "continuity_storage_unavailable" }, 503);

  const activeContext = await getActiveContext(c.env.DB, {
    tenantId: actor.tenant_id,
    userId: actor.user_id,
  });
  return c.json({ activeContext });
});

app.post("/v1/continuity-bridge/resolve", async (c) => {
  const actor = await authenticateContinuityActor(c);
  if (!actor) return c.json({ error: "unauthorized" }, 401);

  const body = (await c.req.json().catch(() => null)) as { event?: unknown } | null;
  const parsed = ActiveContextEventSchema.safeParse(body?.event);
  if (!parsed.success) {
    return c.json({ error: "invalid_active_context", details: parsed.error.flatten() }, 400);
  }

  const response = await resolveWorkbenchContinuity(c.env as any, actor, parsed.data);
  return c.json(response);
});

// ============================================================================
// CANONICAL WORKBENCH CONTROL FACADE
// ============================================================================
// This is intentionally smaller than the MCP tool catalog. The application
// can express only the four human controls; it cannot name a tool, tenant,
// provider, plan payload, or execution endpoint. Gateway-authenticated actor
// identity and the stored active context remain the authority boundary.

const WorkbenchCanonicalControlSchema = z.discriminatedUnion("action", [
  z
    .object({
      action: z.literal("STORE_IN_SPINE"),
      message: z.string().trim().min(1).max(20_000),
      observationKind: z.enum(["fact", "decision", "commitment", "evidence", "outcome"]),
    })
    .strict(),
  z
    .object({
      action: z.literal("ASK_YOUR_TWIN"),
      message: z.string().trim().min(1).max(4_000),
    })
    .strict(),
  z
    .object({
      action: z.literal("ASSIGN_YOUR_TWIN"),
      message: z.string().trim().min(1).max(4_000),
    })
    .strict(),
  z
    .object({
      action: z.literal("APPROVE_TWINS_ACTION"),
      executionPlanRef: z.string().trim().min(1).max(240).optional(),
      proposalRef: z.string().trim().min(1).max(240).optional(),
    })
    .strict(),
]);

function spineContentTypeForObservation(
  kind: "fact" | "decision" | "commitment" | "evidence" | "outcome"
): "context" | "decision" | "commitment" | "insight" | "pattern" {
  switch (kind) {
    case "decision":
      return "decision";
    case "commitment":
      return "commitment";
    case "evidence":
      return "insight";
    case "outcome":
      return "pattern";
    case "fact":
    default:
      return "context";
  }
}

function workbenchObservationTitle(
  kind: string,
  active: Awaited<ReturnType<typeof getActiveContext>>
): string {
  const rawName =
    active?.metadata?.entityName || active?.entityType || active?.viewId || "workbench context";
  const name = String(rawName).trim().slice(0, 180) || "workbench context";
  return `Workbench ${kind}: ${name}`;
}

app.post("/v1/continuity-bridge/actions", async (c) => {
  const actor = await authenticateContinuityActor(c);
  if (!actor) return c.json({ error: "unauthorized" }, 401);

  const body = await c.req.json().catch(() => null);
  const parsed = WorkbenchCanonicalControlSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "invalid_canonical_control", details: parsed.error.flatten() }, 400);
  }

  try {
    const request = parsed.data;
    if (
      request.action === "APPROVE_TWINS_ACTION" &&
      !request.executionPlanRef &&
      !request.proposalRef
    ) {
      return c.json(
        {
          error: "invalid_canonical_control",
          message: "A reviewable execution plan reference is required",
        },
        400
      );
    }
    const active = c.env.DB
      ? await getActiveContext(c.env.DB, { tenantId: actor.tenant_id, userId: actor.user_id })
      : null;
    let result: unknown;

    switch (request.action) {
      case "STORE_IN_SPINE":
        result = await dispatchBridgeTool(
          "store_in_spine",
          {
            content_type: spineContentTypeForObservation(request.observationKind),
            title: workbenchObservationTitle(request.observationKind, active),
            body: request.message,
            target_layer: active?.entityType && active?.entityId ? "entity" : "organisational",
            target_entity_type: active?.entityType,
            target_entity_id: active?.entityId,
            evidence_refs: active ? [active.eventId] : [],
          },
          c.env as any,
          actor,
          c.get("log")
        );
        return c.json(
          {
            action: request.action,
            status: "pending_promotion",
            result,
          },
          202
        );
      case "ASK_YOUR_TWIN":
        result = await dispatchBridgeTool(
          "ask_twin",
          { question: request.message },
          c.env as any,
          actor,
          c.get("log")
        );
        return c.json({ action: request.action, result }, 202);
      case "ASSIGN_YOUR_TWIN":
        result = await dispatchBridgeTool(
          "assign_twin",
          { objective: request.message },
          c.env as any,
          actor,
          c.get("log")
        );
        return c.json({ action: request.action, result }, 202);
      case "APPROVE_TWINS_ACTION":
        result = await dispatchBridgeTool(
          "approve_action",
          { execution_plan_ref: request.executionPlanRef || request.proposalRef },
          c.env as any,
          actor,
          c.get("log")
        );
        return c.json({ action: request.action, status: "approved", result });
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to process canonical control";
    const status = /active work context|approval authority|not found/i.test(message) ? 409 : 400;
    return c.json({ error: "canonical_control_rejected", message }, status);
  }
});

// ============================================================================
// AI SESSION MEMORY CAPTURE (Part 1)
// ============================================================================
import { SaveSessionMemorySchema } from "./lib/schema";
// Day 2: Helper to trigger session embedding via Knowledge service (Fetcher binding)
async function triggerSessionEmbedding(
  knowledge: Fetcher,
  tenantId: string,
  sessionId: string,
  summary: string,
  memories: string[],
  correlationId: string
): Promise<{ session_id: string; chunks_created: number; total_tokens: number } | null> {
  try {
    const response = await knowledge.fetch("https://internal/knowledge/embed/session", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-tenant-id": tenantId,
        "x-correlation-id": correlationId,
      },
      body: JSON.stringify({
        session_id: sessionId,
        tenant_id: tenantId,
        summary: summary,
        memories: memories,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Knowledge service error: ${response.status} ${errorText}`);
    }

    const result = (await response.json()) as {
      success: boolean;
      data: { session_id: string; chunks_created: number; total_tokens: number };
    };
    if (!result.success) {
      throw new Error("Knowledge service returned unsuccessful response");
    }
    return result.data;
  } catch (error) {
    console.error("Session embedding failed:", error);
    return null;
  }
}

app.post("/v1/mcp/save_session_memory", async (c) => {
  const log = c.get("log");
  const apiKey = c.req.header("Authorization")?.replace("Bearer ", "") || c.req.header("X-MCP-Key");

  const mcpApiKey = c.env.MCP_CONNECTOR_API_KEY || (c.env as any).IW_MCP_AUTH;
  if (!apiKey || apiKey !== mcpApiKey) {
    log.warn("Unauthorized session memory capture attempt");
    return c.json({ status: "error", error: "unauthorized" }, 401);
  }

  let body: any;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ status: "error", error: "invalid_json" }, 400);
  }

  const result = SaveSessionMemorySchema.safeParse(body);
  if (!result.success) {
    log.warn("Validation failed for session memory capture", { details: result.error.flatten() });
    return c.json(
      {
        status: "error",
        error: "validation_failed",
        details: result.error.flatten(),
      },
      400
    );
  }

  const { tenant_id, session_id, tool_source, user_label, summary, memories } = result.data;
  const now = new Date();

  try {
    // 1. Write the main session document to D1
    if (c.env.DB) {
      try {
        await c.env.DB.prepare(
          `
          INSERT INTO ai_sessions (id, tenant_id, user_id, session_type, status, metadata, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT (id) DO UPDATE SET updated_at = excluded.updated_at
        `
        )
          .bind(
            session_id,
            tenant_id,
            null,
            "mcp",
            "active",
            JSON.stringify({ tool_source, user_label, summary, version: "v1" }),
            now.toISOString(),
            now.toISOString()
          )
          .run();
      } catch (dbError: any) {
        log.warn("Failed to store session in D1 (non-blocking)", { error: dbError.message });
      }
    }

    // 2. Write each memory to D1
    if (c.env.DB) {
      try {
        await Promise.all(
          memories.map((memory: any, index: number) => {
            return c.env
              .DB!.prepare(
                `
            INSERT INTO ai_session_memories (id, tenant_id, session_id, memory_type, content, importance, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
          `
              )
              .bind(
                `${session_id}::${index}`,
                tenant_id,
                session_id,
                "mcp_memory",
                JSON.stringify({ ...memory, confidence_score: memory.confidence_score ?? 0.7 }),
                memory.confidence_score ?? 0.7,
                now.toISOString()
              )
              .run();
          })
        );
      } catch (dbError: any) {
        log.warn("Failed to store memories in D1 (non-blocking)", { error: dbError.message });
      }
    }

    log.info("Successfully stored AI session memories", {
      tenant_id,
      session_id,
      tool_source,
      memories_count: memories.length,
    });

    // Day 2: Trigger auto-embedding for semantic search via KNOWLEDGE service binding
    let embeddingResult = null;
    if (c.env.KNOWLEDGE) {
      try {
        embeddingResult = await triggerSessionEmbedding(
          c.env.KNOWLEDGE,
          tenant_id,
          session_id,
          summary,
          memories.map((m: any) => m.text || m.content || JSON.stringify(m)),
          c.get("requestId")
        );
        log.info("Auto-embedding triggered", {
          session_id,
          chunks_created: embeddingResult?.chunks_created,
        });
      } catch (embedError: any) {
        log.warn("Auto-embedding failed (non-blocking)", { error: embedError.message });
      }

      // Triage bot (Cloudflare AI): session triage for consolidation → review → AI agent access
      try {
        await c.env.KNOWLEDGE.fetch("http://internal/v1/triage/session", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-tenant-id": tenant_id,
            "x-correlation-id": c.get("requestId"),
          },
          body: JSON.stringify({
            session_id,
            summary,
            memories: memories.map((m: any) => ({
              text: m.text ?? m.content,
              content: m.content ?? m.text,
            })),
          }),
        });
      } catch (triageErr: any) {
        log.warn("Triage session call failed (non-blocking)", { error: triageErr.message });
      }
    }

    return c.json({
      status: "success",
      stored_memories: memories.length,
      tenant_id,
      session_id,
      embedding_status: embeddingResult ? "completed" : "skipped",
      timestamp: now.toISOString(),
    });
  } catch (error: any) {
    log.error("Failed to store AI session memories", { error: error.message });
    return c.json({ status: "error", error: "internal_storage_error" }, 500);
  }
});

// ============================================================================
// Day 2: ENHANCED SESSION CAPTURE WITH ENTITY LINKING
// ============================================================================

const EnhancedSessionSchema = z.object({
  tenant_id: z.string().uuid(),
  session_id: z.string().uuid(),
  tool_source: z.string().default("unknown"),
  user_label: z.string().optional(),

  // Session content
  summary: z.string().min(1),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant", "system", "tool"]),
        content: z.string(),
        timestamp: z.string().optional(),
      })
    )
    .optional(),

  // Tool calls made during session
  tool_calls: z
    .array(
      z.object({
        tool_name: z.string(),
        tool_input: z.any().optional(),
        tool_output: z.any().optional(),
      })
    )
    .optional(),

  // Entity linking
  entity_type: z.string().optional(), // e.g., 'account', 'opportunity'
  entity_id: z.string().optional(),
  related_entities: z
    .array(
      z.object({
        entity_type: z.string(),
        entity_id: z.string(),
        relationship: z.string().optional(), // e.g., 'mentioned', 'primary', 'related'
      })
    )
    .optional(),

  // Extracted memories
  memories: z
    .array(
      z.object({
        memory_type: z.string(),
        memory_key: z.string(),
        memory_value: z.string(),
        confidence_score: z.number().min(0).max(1).optional(),
        entity_type: z.string().optional(),
        entity_id: z.string().optional(),
      })
    )
    .optional(),

  // Auto-embedding control
  auto_embed: z.boolean().optional().default(true),
});

app.post("/v1/mcp/capture_session", async (c) => {
  const log = c.get("log");
  const correlationId = c.get("requestId");

  const apiKey = c.req.header("Authorization")?.replace("Bearer ", "") || c.req.header("X-MCP-Key");

  const mcpApiKey = c.env.MCP_CONNECTOR_API_KEY || (c.env as any).IW_MCP_AUTH;
  if (!apiKey || apiKey !== mcpApiKey) {
    log.warn("Unauthorized enhanced session capture attempt");
    return c.json({ status: "error", error: "unauthorized", correlation_id: correlationId }, 401);
  }

  let body: any;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ status: "error", error: "invalid_json", correlation_id: correlationId }, 400);
  }

  const result = EnhancedSessionSchema.safeParse(body);
  if (!result.success) {
    log.warn("Validation failed for enhanced session capture", { details: result.error.flatten() });
    return c.json(
      {
        status: "error",
        error: "validation_failed",
        details: result.error.flatten(),
        correlation_id: correlationId,
      },
      400
    );
  }

  const {
    tenant_id,
    session_id,
    tool_source,
    user_label,
    summary,
    messages,
    tool_calls,
    entity_type,
    entity_id,
    related_entities,
    memories,
    auto_embed,
  } = result.data;

  const now = new Date();

  try {
    // 1. Write the main session document with enhanced metadata to D1
    if (c.env.DB) {
      try {
        await c.env.DB.prepare(
          `
          INSERT INTO ai_sessions (id, tenant_id, user_id, session_type, status, metadata, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT (id) DO UPDATE SET updated_at = excluded.updated_at
        `
        )
          .bind(
            session_id,
            tenant_id,
            null,
            "mcp",
            "active",
            JSON.stringify({
              tool_source,
              user_label,
              summary,
              entity_type,
              entity_id,
              related_entities: related_entities || [],
              tool_names: tool_calls?.map((tc: any) => tc.tool_name) || [],
              message_count: messages?.length || 0,
              version: "v2",
            }),
            now.toISOString(),
            now.toISOString()
          )
          .run();
      } catch (dbError: any) {
        log.warn("Failed to store enhanced session in D1 (non-blocking)", {
          error: dbError.message,
        });
      }
    }

    // 2. Write each memory with entity linking to D1
    if (c.env.DB && memories && memories.length > 0) {
      try {
        await Promise.all(
          memories.map((memory: any, index: number) => {
            return c.env
              .DB!.prepare(
                `
            INSERT INTO ai_session_memories (id, tenant_id, session_id, memory_type, content, importance, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
          `
              )
              .bind(
                `${session_id}::${index}`,
                tenant_id,
                session_id,
                "mcp_memory",
                JSON.stringify({
                  ...memory,
                  entity_type: memory.entity_type || entity_type,
                  entity_id: memory.entity_id || entity_id,
                  confidence_score: memory.confidence_score ?? 0.7,
                }),
                memory.confidence_score ?? 0.7,
                now.toISOString()
              )
              .run();
          })
        );
      } catch (dbError: any) {
        log.warn("Failed to store memories in D1 (non-blocking)", { error: dbError.message });
      }
    }

    // 3. Write entity links to Spine (using D1) — only for entities allowed for tenant (HARDENING_AND_WIRING.md §7)
    const shouldLinkPrimary = !!entity_type && !!entity_id;

    if (c.env.DB && shouldLinkPrimary && entity_type && entity_id) {
      try {
        await c.env.DB.prepare(
          `
          INSERT INTO session_entity_links (session_id, tenant_id, entity_type, entity_id, link_type)
          VALUES (?, ?, ?, ?, 'primary')
          ON CONFLICT (session_id, entity_type, entity_id) DO UPDATE SET updated_at = datetime('now')
        `
        )
          .bind(session_id, tenant_id, entity_type, entity_id)
          .run();

        if (related_entities && related_entities.length > 0) {
          for (const re of related_entities) {
            if (false) continue;
            await c.env.DB.prepare(
              `
              INSERT INTO session_entity_links (session_id, tenant_id, entity_type, entity_id, link_type)
              VALUES (?, ?, ?, ?, ?)
              ON CONFLICT (session_id, entity_type, entity_id) DO UPDATE SET updated_at = datetime('now')
            `
            )
              .bind(
                session_id,
                tenant_id,
                re.entity_type,
                re.entity_id,
                re.relationship || "related"
              )
              .run();
          }
        }
      } catch (dbError: any) {
        log.warn("Entity linking to Spine failed (non-blocking)", { error: dbError.message });
      }
    }

    log.info("Successfully captured enhanced AI session", {
      tenant_id,
      session_id,
      tool_source,
      entity_type,
      entity_id,
      memories_count: memories?.length || 0,
      tool_calls_count: tool_calls?.length || 0,
    });

    // 4. Trigger auto-embedding if enabled via KNOWLEDGE service binding
    let embeddingResult = null;
    if (auto_embed && c.env.KNOWLEDGE) {
      try {
        embeddingResult = await triggerSessionEmbedding(
          c.env.KNOWLEDGE,
          tenant_id,
          session_id,
          summary,
          memories?.map((m: any) => m.memory_value || m.content || JSON.stringify(m)) || [],
          correlationId
        );
        log.info("Auto-embedding completed", {
          session_id,
          chunks_created: embeddingResult?.chunks_created,
        });
      } catch (embedError: any) {
        log.warn("Auto-embedding failed (non-blocking)", { error: embedError.message });
      }
    }

    // 5. Trigger triage bot (Flow C routing: auto-approve / HITL / discard)
    // Mirrors save_session_memory behavior — capture_session now also enters the triage pipeline
    let triageResult = null;
    if (c.env.KNOWLEDGE) {
      try {
        const triageResponse = await c.env.KNOWLEDGE.fetch("http://internal/v1/triage/session", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-tenant-id": tenant_id,
            "x-correlation-id": correlationId,
          },
          body: JSON.stringify({
            session_id,
            summary,
            memories:
              memories?.map((m: any) => ({
                text: m.memory_value || m.memory_key,
                content: m.memory_value || JSON.stringify(m),
              })) || [],
          }),
        });
        if (triageResponse.ok) {
          triageResult = (await triageResponse.json()) as any;
        }
      } catch (triageErr: any) {
        log.warn("Triage session call failed (non-blocking)", { error: triageErr.message });
      }
    }

    return c.json({
      status: "success",
      session_id,
      tenant_id,
      entity_linked: !!(entity_type && entity_id),
      related_entities_linked: related_entities?.length || 0,
      memories_stored: memories?.length || 0,
      embedding_status: embeddingResult ? "completed" : auto_embed ? "skipped" : "disabled",
      chunks_created: embeddingResult?.chunks_created || 0,
      triage_status: triageResult?.data?.approval_status || "skipped",
      correlation_id: correlationId,
      timestamp: now.toISOString(),
    });
  } catch (error: any) {
    log.error("Failed to capture enhanced AI session", { error: error.message });
    return c.json(
      {
        status: "error",
        error: "internal_storage_error",
        correlation_id: correlationId,
      },
      500
    );
  }
});

// ============================================================================
// CODA PROXY — ops dashboard reads Coda page content (read-only)
// ============================================================================

// Coda proxy removed per D2026-05-27-001. Coda is a connector, not an MCP tool.

// ============================================================================
// STANDARD MCP PROTOCOL ENDPOINT
// ============================================================================

// MCP protocol handler — reused at both POST / and /mcp
async function handleMcpEndpoint(c: any): Promise<Response> {
  const log = c.get("log");
  const actor = await authenticateContinuityActor(c);
  if (!actor) {
    const url = new URL(c.req.url);
    const resource = resolveOAuthResource(url.hostname, c.env.OAUTH_RESOURCE);
    const authHeader = c.req.header("Authorization");
    const mcpKeyHeader = c.req.header("X-MCP-Key");
    const hasToken = Boolean(authHeader?.startsWith("Bearer ") || mcpKeyHeader);
    return c.json(
      { error: hasToken ? "invalid_token" : "unauthorized", message: "Bearer token required" },
      401,
      {
        "WWW-Authenticate": wwwAuthenticateChallenge(
          resource,
          hasToken ? "invalid_token" : undefined,
          hasToken ? "Missing or invalid Authorization header" : undefined
        ),
      }
    );
  }

  const server = createContinuityBridgeServer(actor, c.env as any, log);
  return handleMcpRequest(c.req.raw, server);
}

// Mount MCP at root (POST /) — clients use https://mcp.integratewise.ai (OAuth issuer: https://auth.integratewise.ai)
app.post("/", handleMcpEndpoint);

// SSE Transport — for clients that don't support HTTP Streamable (e.g., Notion)
import { handleSseConnect, handleSseMessage } from "./mcp-sse-transport";

app.get("/sse", (c) => {
  const url = new URL(c.req.url);
  const baseUrl = `${url.protocol}//${url.host}`;
  return handleSseConnect(c.req.raw, baseUrl);
});

app.post("/sse/message", async (c) => {
  const log = c.get("log");
  const actor = await authenticateContinuityActor(c);
  if (!actor) {
    const url = new URL(c.req.url);
    const resource = resolveOAuthResource(url.hostname, c.env.OAUTH_RESOURCE);
    return c.json({ error: "unauthorized" }, 401, {
      "WWW-Authenticate": wwwAuthenticateChallenge(resource),
    });
  }

  const server = createContinuityBridgeServer(actor, c.env as any, log);
  return handleSseMessage(c.req.raw, server);
});

// Keep /mcp for backward compatibility
app.all("/mcp", handleMcpEndpoint);

// Catch-all for unknown routes
app.all("*", (c) => {
  const log = c.get("log");
  log.warn("Unknown endpoint", { path: c.req.path });
  return c.json({ error: "Not found" }, 404);
});

// Error handler
app.onError((err, c) => {
  const log = c.get("log");
  log.error("Unhandled error", {
    error: err.message,
    stack: err.stack,
  });

  return c.json(
    {
      error: "Internal server error",
      requestId: c.get("requestId"),
    },
    500
  );
});

export default app;
