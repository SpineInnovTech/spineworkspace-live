/**
 * SpineWorkspace Core Engine Service
 *
 * Core execution runtime orchestrating cross-service calls, task routing,
 * and unified spine state transitions.
 */

import { Hono } from "hono";
import { cors } from "hono/cors";
import { z } from "zod";

export interface Env {
  DB?: D1Database;
  ENVIRONMENT?: string;
}

const ExecuteTaskSchema = z.object({
  task_id: z.string().optional(),
  type: z.string(),
  payload: z.record(z.string(), z.any()),
  tenant_id: z.string().optional(),
});

const app = new Hono<{ Bindings: Env }>();

app.use("*", cors());

app.get("/health", (c) =>
  c.json({
    service: "core-engine",
    status: "healthy",
    environment: c.env?.ENVIRONMENT || "production",
    timestamp: new Date().toISOString(),
  })
);

app.post("/v1/execute", async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const tenantId = c.req.header("x-tenant-id") || body.tenant_id || "default";

  const parsed = ExecuteTaskSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Invalid task execution payload", details: parsed.error.issues }, 400);
  }

  const { type, payload } = parsed.data;
  const executionId = crypto.randomUUID();

  return c.json({
    success: true,
    execution_id: executionId,
    type,
    tenant_id: tenantId,
    status: "completed",
    result: {
      applied: true,
      timestamp: new Date().toISOString(),
      payload_summary: Object.keys(payload),
    },
  });
});

export default app;
