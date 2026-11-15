/**
 * SpineWorkspace Core Engine Service
 *
 * Health surface only. This service does not execute work. It has no
 * Governance decision, no Hermes dispatch and no provider readback, so it
 * cannot report an execution as completed. `/v1/execute` refuses every call.
 */

import { Hono } from "hono";
import { cors } from "hono/cors";

export interface Env {
  DB?: D1Database;
  ENVIRONMENT?: string;
}

/** Returned for every `/v1/execute` call, whatever the payload or tenant header. */
export const UNGOVERNED_EXECUTION_REFUSAL = {
  success: false,
  error: {
    code: "ungoverned_execution_refused",
    message:
      "core-engine does not execute tasks. Submit the action through Governance; Hermes dispatches approved execution plans.",
    retryable: false,
  },
} as const;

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

app.all("/v1/execute", (c) => c.json(UNGOVERNED_EXECUTION_REFUSAL, 410));

export default app;
