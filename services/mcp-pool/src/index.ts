/**
 * MCP Pool — Worker Entry Point.
 *
 * Internal runtime control plane for capability routing and MCP lifecycle.
 *
 * Routes:
 *   GET  /health        — Pool health summary
 *   GET  /ready         — Required-binding readiness gate
 *   GET  /capabilities  — List registered internal capabilities
 *   POST /invoke        — Invoke a governed internal capability
 *   POST /health/check  — Trigger health checks on registered MCPs
 *   GET  /              — Pool information
 */

import { Hono } from "hono";
import { Pool } from "./pool";
import { registerPreWired } from "./registrations";
import { missingRequiredBindings } from "./required-bindings";
import type { InvocationRequest, PoolApiResponse } from "./types";

export interface Bindings {
  /** Required internal MCP service bindings. */
  PROVIDER_MANAGEMENT?: Fetcher;
  INTEGRATION_MANAGEMENT?: Fetcher;
  TASK_MANAGEMENT?: Fetcher;
  SPINE?: Fetcher;
  /** Environment label. */
  ENVIRONMENT?: string;
  /** Allow service bindings to be resolved by their registered names. */
  [key: string]: unknown;
}

const pool = new Pool();
let registered = false;

function ensureRegistered(env: Record<string, unknown>): void {
  if (registered) return;
  registerPreWired(pool, env);
  registered = true;
}

const app = new Hono<{ Bindings: Bindings }>();

app.use("*", (c, next) => {
  ensureRegistered(c.env as unknown as Record<string, unknown>);
  return next();
});

app.get("/health", (c) => {
  const summary = pool.healthSummary();
  return c.json<PoolApiResponse>({
    success: true,
    data: summary,
  });
});

app.get("/ready", (c) => {
  const missing = missingRequiredBindings(
    c.env as unknown as Record<string, unknown>
  );

  if (missing.length > 0) {
    return c.json<PoolApiResponse>(
      {
        success: false,
        error: "required_bindings_missing",
        data: { missing },
      },
      503
    );
  }

  return c.json<PoolApiResponse>({
    success: true,
    data: {
      registeredServices: pool.registry.list().length,
      capabilities: pool.capabilities().length,
    },
  });
});

app.post("/health/check", async (c) => {
  const bindingResolver = (name: string): Fetcher | undefined =>
    c.env[name as keyof Bindings] as Fetcher | undefined;

  const healthyCount = await pool.checkAllHealth(bindingResolver);
  const summary = pool.healthSummary();

  return c.json<PoolApiResponse>({
    success: true,
    data: { ...summary, healthyCount },
  });
});

app.get("/capabilities", (c) => {
  const capabilities = pool.capabilities();
  const manifests = pool.manifests();

  return c.json<PoolApiResponse>({
    success: true,
    data: { capabilities, services: manifests },
  });
});

app.post("/invoke", async (c) => {
  const body = await c.req.json<InvocationRequest>();

  if (!body.capability) {
    return c.json<PoolApiResponse>(
      { success: false, error: "Missing 'capability'" },
      400
    );
  }
  if (!body.args) {
    return c.json<PoolApiResponse>(
      { success: false, error: "Missing 'args'" },
      400
    );
  }
  if (!body.context) {
    return c.json<PoolApiResponse>(
      { success: false, error: "Missing 'context'" },
      400
    );
  }

  const bindingResolver = (name: string): Fetcher | undefined =>
    c.env[name as keyof Bindings] as Fetcher | undefined;

  const result = await pool.invoke(body, bindingResolver);

  if (result.status === "error") {
    return c.json<PoolApiResponse>(
      {
        success: false,
        error: result.error,
        data: {
          durationMs: result.durationMs,
          code: result.code,
          targetService: result.targetService,
          correlationId: result.correlationId,
        },
      },
      result.code === "governance_denied" ? 403 : 502
    );
  }

  return c.json<PoolApiResponse>({
    success: true,
    data: result.data,
  });
});

app.get("/", (c) =>
  c.json({
    name: "integratewise-mcp-pool",
    version: "1.0.0",
    exposure: "internal-service-binding-only",
    registered: pool.registry.list().length,
    capabilities: pool.capabilities().length,
  })
);

export default app;
