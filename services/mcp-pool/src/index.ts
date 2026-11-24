/**
 * MCP Pool — Worker Entry Point.
 *
 * Runtime control plane for capability routing and MCP lifecycle.
 *
 * ── Routes ──
 *   POST /register        — Register an MCP service
 *   POST /unregister      — Unregister an MCP service
 *   GET  /capabilities    — List all registered capabilities
 *   GET  /health          — Pool health summary
 *   POST /invoke          — Invoke a capability
 *   POST /health/check    — Trigger health checks on all registered MCPs
 *   GET  /                 — Pool info
 */

import { Hono } from "hono";
import type { Context, MiddlewareHandler } from "hono";
import { Pool } from "./pool";
import { registerPreWired } from "./registrations";
import type { InvocationRequest, PoolApiResponse } from "./types";
import { localLlmChatTool, localLlmHealthTool } from "./local";
import { checkApiKey } from "./auth";
import { evaluateEffectiveSet } from "./effective-auth";
import type { EffectiveMcpToolInputs, VerifiedMcpCaller } from "@spineworkspace/contracts";

// ── Bindings ─────────────────────────────────────────────────────────────────

export interface Bindings {
  /** Pre-wired service bindings (registered MCPs). */
  PROVIDER_MANAGEMENT?: Fetcher;
  INTEGRATION_MANAGEMENT?: Fetcher;
  TASK_MANAGEMENT?: Fetcher;
  SPINE?: Fetcher;
  /** Continuity Bridge worker (canonical 20-tool surface, D-2026-06-06-008). */
  CONTINUITY?: Fetcher;
  /** Governed Deployment MCP (services/deployment-mcp). */
  DEPLOYMENT?: Fetcher;
  /** Spine Dev MCP (services/dev-mcp); bound once it is deployed. */
  DEV_MCP?: Fetcher;
  /** Env vars. */
  ENVIRONMENT?: string;
  /**
   * Bearer secret required in test/production (fails closed with 503 if unset).
   * In local/development, stays optional when unset.
   */
  MCP_POOL_API_KEY?: string;
  SERVICE_SECRET?: string;
  /** Allow additional bindings to be resolved dynamically. */
  [key: string]: unknown;
}

// ── Initialize Registry ──────────────────────────────────────────────────────

const pool = new Pool();
const attemptedEnvBindings = new Set<string>();

function ensureRegistered(env: Record<string, unknown>): void {
  const presentKeys = Object.keys(env).filter((k) => Boolean(env[k]));
  const hasNewBinding = presentKeys.some((k) => !attemptedEnvBindings.has(k));
  if (!hasNewBinding && pool.registry.list().length > 0) return;
  for (const key of presentKeys) attemptedEnvBindings.add(key);
  registerPreWired(pool, env);
}

function extractCallerScope(c: { req: { header: (name: string) => string | undefined } }) {
  const tenantId = c.req.header("x-tenant-id")?.trim() || undefined;
  const workspaceId = c.req.header("x-workspace-id")?.trim() || undefined;
  const userId = c.req.header("x-user-id")?.trim() || undefined;
  const rawRoles = c.req.header("x-actor-roles")?.trim();
  const roles = rawRoles
    ? rawRoles
        .split(",")
        .map((r) => r.trim())
        .filter(Boolean)
    : undefined;
  return { tenantId, workspaceId, userId, roles };
}

/**
 * Fail-closed bearer guard for registry discovery & invocation routes in test/production.
 */
const requireApiKey: MiddlewareHandler<{ Bindings: Bindings }> = async (c, next) => {
  const result = checkApiKey(c.env, c.req.header("Authorization"));
  if (result === "disabled" || result === "ok") {
    return next();
  }
  if (result === "missing_config") {
    return c.json<PoolApiResponse>(
      {
        success: false,
        error: "mcp_pool_api_key_unconfigured",
      },
      503
    );
  }
  return c.json<PoolApiResponse>(
    {
      success: false,
      error: result === "missing_token" ? "unauthorized" : "forbidden",
    },
    result === "missing_token" ? 401 : 403
  );
};

// ── Worker ───────────────────────────────────────────────────────────────────

const app = new Hono<{ Bindings: Bindings }>();

// Auto-register pre-wired MCPs on first request
app.use("*", (c, next) => {
  ensureRegistered(c.env as unknown as Record<string, unknown>);
  return next();
});

// ── Health ───────────────────────────────────────────────────────────────────

app.get("/health", (c) => {
  const auth = checkApiKey(c.env, c.req.header("Authorization"));
  const authenticated = auth === "ok" || auth === "disabled";
  const scope = extractCallerScope(c);
  const summary = pool.healthSummary(false, scope, !authenticated);
  return c.json<PoolApiResponse>({
    success: true,
    data: summary,
  });
});

app.post("/health/check", requireApiKey, async (c) => {
  const bindingResolver = (name: string): Fetcher | undefined => {
    return c.env[name as keyof Bindings] as Fetcher | undefined;
  };

  await pool.checkAllHealth(bindingResolver);
  const scope = extractCallerScope(c);
  const summary = pool.healthSummary(false, scope, false);

  return c.json<PoolApiResponse>({
    success: true,
    data: { ...summary, healthyCount: summary.healthy },
  });
});

app.get("/ready", (c) => {
  const isProduction = c.env.ENVIRONMENT === "production";
  const requiredBindings = isProduction
    ? ["PROVIDER_MANAGEMENT", "INTEGRATION_MANAGEMENT", "SPINE"]
    : ["PROVIDER_MANAGEMENT", "INTEGRATION_MANAGEMENT", "TASK_MANAGEMENT", "SPINE"];
  const missing = requiredBindings.filter((b) => !c.env[b as keyof Bindings]);
  if (missing.length > 0) {
    return c.json(
      {
        success: false,
        error: "required_bindings_missing",
        data: { missing },
      },
      503
    );
  }
  return c.json({ success: true }, 200);
});

// ── Registration ─────────────────────────────────────────────────────────────

const rejectNonDevMutation: MiddlewareHandler<{ Bindings: Bindings }> = async (c, next) => {
  if (c.env.ENVIRONMENT === "test" || c.env.ENVIRONMENT === "production") {
    return c.json({ error: "Not found" }, 404);
  }
  return next();
};

app.post("/register", rejectNonDevMutation, requireApiKey, async (c) => {
  const body = await c.req.json<{
    manifest: unknown;
    binding: string;
    allowedTenants?: string[];
    allowedWorkspaces?: string[];
    allowedUsers?: string[];
    allowedRoles?: string[];
    plane?: "operational" | "cognitive" | "development";
  }>();

  if (!body.manifest) {
    return c.json<PoolApiResponse>(
      { success: false, error: "Missing 'manifest' in request body" },
      400
    );
  }
  if (!body.binding) {
    return c.json<PoolApiResponse>(
      { success: false, error: "Missing 'binding' in request body" },
      400
    );
  }

  const result = pool.register(
    body.manifest,
    body.binding,
    body.allowedTenants,
    body.allowedUsers,
    {
      allowedWorkspaces: body.allowedWorkspaces,
      allowedRoles: body.allowedRoles,
      plane: body.plane,
    }
  );
  if (!result.success) {
    return c.json<PoolApiResponse>({ success: false, error: result.error }, 400);
  }

  return c.json<PoolApiResponse>(
    {
      success: true,
      data: { serviceId: result.entry.manifest.id, registeredAt: result.entry.registeredAt },
    },
    201
  );
});

app.post("/unregister", rejectNonDevMutation, requireApiKey, async (c) => {
  const body = await c.req.json<{ serviceId: string }>();
  if (!body.serviceId) {
    return c.json<PoolApiResponse>({ success: false, error: "Missing 'serviceId'" }, 400);
  }

  const removed = pool.unregister(body.serviceId);
  if (!removed) {
    return c.json<PoolApiResponse>(
      { success: false, error: `Service "${body.serviceId}" not found` },
      404
    );
  }

  return c.json<PoolApiResponse>({ success: true });
});

app.post("/revoke", requireApiKey, async (c) => {
  if (c.env.ENVIRONMENT === "test" || c.env.ENVIRONMENT === "production") {
    const callerTenant = c.req.header("x-tenant-id")?.trim();
    if (callerTenant !== "iw-platform-operator") {
      return c.json<PoolApiResponse>({ success: false, error: "operator_scope_required" }, 403);
    }
  }
  const body = await c.req.json<{
    serviceId?: string;
    tenantId?: string;
    action?: "revoke" | "restore";
    reason?: string;
  }>();
  const action = body.action ?? "revoke";
  if (!body.serviceId && !body.tenantId) {
    return c.json<PoolApiResponse>(
      { success: false, error: "Missing 'serviceId' or 'tenantId'" },
      400
    );
  }
  if (body.serviceId) {
    const ok =
      action === "restore"
        ? pool.restoreService(body.serviceId)
        : pool.revokeService(body.serviceId, body.reason);
    if (!ok) {
      return c.json<PoolApiResponse>(
        { success: false, error: `Service "${body.serviceId}" not found` },
        404
      );
    }
  }
  if (body.tenantId) {
    if (action === "restore") {
      pool.restoreTenant(body.tenantId);
    } else {
      pool.revokeTenant(body.tenantId, body.reason);
    }
  }
  return c.json<PoolApiResponse>({
    success: true,
    data: {
      action,
      serviceId: body.serviceId ?? null,
      tenantId: body.tenantId ?? null,
    },
  });
});

// ── Discovery (MCP Registry) ─────────────────────────────────────────────────

app.get("/capabilities", requireApiKey, (c) => {
  const scope = extractCallerScope(c);
  const capabilities = pool.capabilities(scope);
  const manifests = pool.manifests(scope);
  const entries = pool.registryEntries(scope);

  return c.json<PoolApiResponse>({
    success: true,
    data: { capabilities, services: manifests, entries, controlPlane: "mcp-registry" },
  });
});

app.get("/registry", requireApiKey, (c) => {
  const scope = extractCallerScope(c);
  const entries = pool.registryEntries(scope);
  const capabilities = pool.capabilities(scope);
  const services = pool.manifests(scope);

  return c.json<PoolApiResponse>({
    success: true,
    data: {
      controlPlane: "mcp-registry",
      entries,
      capabilities,
      services,
    },
  });
});

app.get("/registry/entries", requireApiKey, (c) => {
  const scope = extractCallerScope(c);
  return c.json<PoolApiResponse>({
    success: true,
    data: {
      controlPlane: "mcp-registry",
      entries: pool.registryEntries(scope),
    },
  });
});

async function handleEffectiveToolsQuery(c: Context<{ Bindings: Bindings }>) {
  const scope = extractCallerScope(c);
  const body = (await c.req.json().catch(() => null)) as {
    inputs?: EffectiveMcpToolInputs;
    caller?: VerifiedMcpCaller;
  } | null;

  if (!body?.inputs || !body?.caller?.tenantId?.trim() || !body?.caller?.principalId?.trim()) {
    return c.json<PoolApiResponse>(
      { success: false, error: "Verified inputs and caller are required" },
      400
    );
  }
  if (scope.tenantId && scope.tenantId !== body.caller.tenantId) {
    return c.json<PoolApiResponse>({ success: false, error: "context_tenant_mismatch" }, 403);
  }
  if (scope.userId && scope.userId !== body.caller.principalId) {
    return c.json<PoolApiResponse>({ success: false, error: "context_user_mismatch" }, 403);
  }
  if (scope.workspaceId && scope.workspaceId !== body.caller.workspaceId) {
    return c.json<PoolApiResponse>({ success: false, error: "context_workspace_mismatch" }, 403);
  }

  const effective = evaluateEffectiveSet(body.inputs, body.caller);
  const authorizedCapabilities = new Set(
    pool.capabilities({
      tenantId: body.caller.tenantId,
      workspaceId: body.caller.workspaceId,
      userId: body.caller.principalId,
      roles: [body.caller.role],
    })
  );

  return c.json<PoolApiResponse>({
    success: true,
    data: {
      controlPlane: "mcp-registry",
      effective,
      authorizedInternalCapabilities: Array.from(authorizedCapabilities),
    },
  });
}

app.post("/registry/effective", requireApiKey, handleEffectiveToolsQuery);
app.post("/capabilities/effective", requireApiKey, handleEffectiveToolsQuery);

// ── Invocation ───────────────────────────────────────────────────────────────

app.post("/invoke", requireApiKey, async (c) => {
  const body = await c.req.json<InvocationRequest>();

  if (!body.capability) {
    return c.json<PoolApiResponse>({ success: false, error: "Missing 'capability'" }, 400);
  }
  if (!body.args) {
    return c.json<PoolApiResponse>({ success: false, error: "Missing 'args'" }, 400);
  }
  if (!body.context) {
    return c.json<PoolApiResponse>({ success: false, error: "Missing 'context'" }, 400);
  }
  if (!body.context.tenantId?.trim() || !body.context.userId?.trim()) {
    return c.json<PoolApiResponse>(
      { success: false, error: "Verified context.tenantId and context.userId are required" },
      400
    );
  }

  const headerTenantId = c.req.header("x-tenant-id")?.trim();
  const headerWorkspaceId = c.req.header("x-workspace-id")?.trim();
  const headerUserId = c.req.header("x-user-id")?.trim();

  if (headerTenantId && headerTenantId !== body.context.tenantId.trim()) {
    return c.json<PoolApiResponse>(
      { success: false, error: "context_tenant_mismatch" },
      403
    );
  }
  if (
    headerWorkspaceId &&
    body.context.workspaceId?.trim() &&
    headerWorkspaceId !== body.context.workspaceId.trim()
  ) {
    return c.json<PoolApiResponse>(
      { success: false, error: "context_workspace_mismatch" },
      403
    );
  }
  if (headerUserId && headerUserId !== body.context.userId.trim()) {
    return c.json<PoolApiResponse>(
      { success: false, error: "context_user_mismatch" },
      403
    );
  }

  if (headerWorkspaceId && !body.context.workspaceId) {
    body.context.workspaceId = headerWorkspaceId;
  }

  const bindingResolver = (name: string): Fetcher | undefined => {
    return c.env[name as keyof Bindings] as Fetcher | undefined;
  };

  const requireGovernedWrites =
    c.env.ENVIRONMENT === "production" || c.env.ENVIRONMENT === "test";
  const result = await pool.invoke(body, bindingResolver, {
    requireGovernedWrites,
    poolApiKey: c.env.MCP_POOL_API_KEY?.trim(),
    serviceSecret: c.env.SERVICE_SECRET?.trim(),
  });

  if (result.status === "error") {
    const status =
      result.code === "governance_denied"
        ? 403
        : result.code === "capability_not_found"
          ? 404
          : result.code === "binding_unavailable" || result.code === "downstream_timeout"
            ? 503
            : 502;
    return c.json<PoolApiResponse>(
      {
        success: false,
        error: result.error,
        data: { code: result.code, durationMs: result.durationMs },
      },
      status
    );
  }

  return c.json<PoolApiResponse>({
    success: true,
    data: result.data,
  });
});

// ── Local LLM Tools (Customer Zero only) ──────────────────────────────────

app.post("/tools/local_llm_chat", async (c) => {
  if (c.env.ENVIRONMENT === "test" || c.env.ENVIRONMENT === "production") {
    return c.json({ error: "Not found" }, 404);
  }
  const body = await c.req.json<{
    prompt: string;
    systemPrompt?: string;
    temperature?: number;
    maxTokens?: number;
  }>();

  if (!body.prompt) {
    return c.json<PoolApiResponse>({ success: false, error: "Missing 'prompt'" }, 400);
  }

  try {
    const result = await localLlmChatTool.handler(body);
    return c.json<PoolApiResponse>({ success: true, data: result });
  } catch (error) {
    return c.json<PoolApiResponse>(
      {
        success: false,
        error: error instanceof Error ? error.message : "Local LLM error",
      },
      502
    );
  }
});

app.get("/tools/local_llm_health", async (c) => {
  if (c.env.ENVIRONMENT === "test" || c.env.ENVIRONMENT === "production") {
    return c.json({ error: "Not found" }, 404);
  }
  try {
    const result = await localLlmHealthTool.handler();
    return c.json<PoolApiResponse>({ success: true, data: result });
  } catch (error) {
    return c.json<PoolApiResponse>(
      {
        success: false,
        error: error instanceof Error ? error.message : "Health check failed",
      },
      502
    );
  }
});

// ── Root ─────────────────────────────────────────────────────────────────────

app.get("/", (c) => {
  const visibleServices = pool.manifests();
  const visibleCapabilities = pool.capabilities();
  return c.json({
    name: "spineworkspace-mcp-pool",
    controlPlane: "mcp-registry",
    version: "1.0.0",
    registered: visibleServices.length,
    capabilities: visibleCapabilities.length,
  });
});

// ── Export ───────────────────────────────────────────────────────────────────

export default app;
