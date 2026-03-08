/**
 * L2 Cognitive Layer — Backend (stub)
 *
 * Read/write service over the spine. Exposes:
 * - GET /api/v1/l2/insights — AI-derived signals for a view
 * - GET /api/v1/l2/recommendations — pending or decided recommendations
 * - POST /api/v1/l2/recommendations/:id/decision — record approve/reject
 * - POST /api/v1/l2/events — ingest Flow A/B/C and user actions
 *
 * Stub: returns empty arrays / 204 until spine + govern integration is wired.
 */

import { Hono } from "hono";
import { cors } from "hono/cors";

export interface Env {
  // Future: D1/KV for recommendations, decisions, events
}

const app = new Hono<{ Bindings: Env }>();

app.use("*", cors());
app.use("*", async (c, next) => {
  // Pass through auth; gateway already enforces JWT + tenant
  await next();
});

// GET /api/v1/l2/insights?domain=REVOPS&viewId=pending-review&userId=...
app.get("/api/v1/l2/insights", (c) => {
  return c.json([]);
});

// GET /api/v1/l2/recommendations?domain=...&viewId=...&userId=...&status=pending|approved|rejected
app.get("/api/v1/l2/recommendations", (c) => {
  return c.json([]);
});

// POST /api/v1/l2/recommendations/:id/decision
app.post("/api/v1/l2/recommendations/:id/decision", async (c) => {
  const id = c.req.param("id");
  const body = await c.req.json().catch(() => ({}));
  // Stub: no persistence yet
  return c.body(null, 204);
});

// POST /api/v1/l2/events
app.post("/api/v1/l2/events", async (c) => {
  await c.req.json().catch(() => ({}));
  return c.body(null, 204);
});

// Health for worker binding
app.get("/health", (c) => c.json({ status: "ok", service: "l2" }));

export default app;
