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
import type { MiddlewareHandler } from "hono";
import { Pool } from "./pool";
import { registerPreWired } from "./registrations";
import type { InvocationRequest, PoolApiResponse } from "./types";
import { localLlmChatTool, localLlmHealthTool } from "./local";
import { checkApiKey } from "./auth";

// ── Bindings ─────────────────────────────────────────────────────────────────

export interface Bindings {
  /** Pre-wired service bindings (registered MCPs). */
  PROVIDER_MANAGEMENT?: Fetcher;
  INTEGRATION_MANAGEMENT?: Fetcher;
  TASK_MANAGEMENT?: Fetcher;
  SPINE?: Fetcher;
  /** Continuity Bridge worker (canonical 20-tool surface, D-2026-06-06-008). */
  CONTINUITY?: Fetcher;
  /** Spine Dev MCP (services/dev-mcp); bound once it is deployed. */
  DEV_MCP?: Fetcher;
  /** Env vars. */
  ENVIRONMENT?: string;
  /**
   * Opt-in bearer secret. When set (via `wrangler secret put MCP_POOL_API_KEY`),
   * consequential routes require `Authorization: Bearer <key>`. When unset, the
   * guard is dormant and the internal service-binding path is unchanged.
   */
  MCP_POOL_API_KEY?: string;
  /** Allow additional bindings to be resolved dynamically. */
  [key: string]: unknown;
}

// ── Initialize Pool ──────────────────────────────────────────────────────────

const pool = new Pool();
let registered = false;

function ensureRegistered(env: Record<string, unknown>): void {
  if (registered) return;
  registerPreWired(pool, env);
  registered = true;
}

/**
 * Opt-in bearer guard for consequential routes. Dormant unless
 * MCP_POOL_API_KEY is provisioned, so the internal worker-to-worker path keeps
 * working until an operator deliberately enables the key on the Pool AND on
 * every caller. Read-only discovery/health routes are intentionally left open
 * so health probes and the deploy-time binding verifier keep functioning.
 */
const requireApiKey: MiddlewareHandler<{ Bindings: Bindings }> = async (c, next) => {
  const result = checkApiKey(c.env, c.req.header("Authorization"));
  if (result === "disabled" || result === "ok") {
    return next();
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
  const summary = pool.healthSummary();
  return c.json<PoolApiResponse>({
    success: true,
    data: summary,
  });
});

app.post("/health/check", requireApiKey, async (c) => {
  const bindingResolver = (name: string): Fetcher | undefined => {
    return c.env[name as keyof Bindings] as Fetcher | undefined;
  };

  const healthyCount = await pool.checkAllHealth(bindingResolver);
  const summary = pool.healthSummary();

  return c.json<PoolApiResponse>({
    success: true,
    data: { ...summary, healthyCount },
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

app.post("/register", requireApiKey, async (c) => {
  if (c.env.ENVIRONMENT === "test" || c.env.ENVIRONMENT === "production") {
    return c.json({ error: "Not found" }, 404);
  }
  const body = await c.req.json<{
    manifest: unknown;
    binding: string;
    allowedTenants?: string[];
    allowedUsers?: string[];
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

  const result = pool.register(body.manifest, body.binding, body.allowedTenants, body.allowedUsers);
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

app.post("/unregister", requireApiKey, async (c) => {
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

// ── Discovery ────────────────────────────────────────────────────────────────

app.get("/capabilities", (c) => {
  const capabilities = pool.capabilities();
  const manifests = pool.manifests();

  return c.json<PoolApiResponse>({
    success: true,
    data: { capabilities, services: manifests },
  });
});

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

  const bindingResolver = (name: string): Fetcher | undefined => {
    return c.env[name as keyof Bindings] as Fetcher | undefined;
  };

  const result = await pool.invoke(body, bindingResolver);

  if (result.status === "error") {
    return c.json<PoolApiResponse>(
      {
        success: false,
        error: result.error,
        data: { durationMs: result.durationMs },
      },
      502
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
  return c.json({
    name: "spineworkspace-mcp-pool",
    version: "1.0.0",
    registered: pool.registry.list().length,
    capabilities: pool.capabilities().length,
  });
});

// ── Export ───────────────────────────────────────────────────────────────────

export default app;
