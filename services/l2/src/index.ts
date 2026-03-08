/**
 * L2 Cognitive Layer — Backend
 *
 * Read/write service over the spine. Exposes:
 * - GET /api/v1/l2/insights — AI-derived signals for a view
 * - GET /api/v1/l2/recommendations — pending or decided recommendations
 * - POST /api/v1/l2/recommendations/:id/decision — record approve/reject
 * - POST /api/v1/l2/events — ingest Flow A/B/C and user actions
 *
 * Persistence: KV (L2_INSIGHTS) when bound; else returns seeded demo insights for personal-today.
 */

import { Hono } from "hono";
import { cors } from "hono/cors";

export interface Env {
  L2_INSIGHTS?: KVNamespace;
}

type L2Insight = {
  id: string;
  title: string;
  body: string;
  whyItMatters?: string;
  severity?: "low" | "medium" | "high";
  entities?: { type: string; id: string }[];
  createdAt: string;
};

const DEMO_INSIGHT_PERSONAL_TODAY: L2Insight = {
  id: "demo-personal-today-1",
  title: "3 high-priority items can be completed in the next 2 hours",
  body: "Pipeline review, CRM sync, and Cognitive Twin suggestions are blocking 5 downstream tasks for your team.",
  whyItMatters: "Completing these unlocks capacity for 3 team members and keeps your Spine synchronized.",
  severity: "medium",
  createdAt: new Date().toISOString(),
};

function kvKey(userId: string, viewId: string): string {
  return `insights:${userId}:${viewId}`;
}

const app = new Hono<{ Bindings: Env }>();

app.use("*", cors());
app.use("*", async (c, next) => {
  await next();
});

// GET /api/v1/l2/insights?domain=REVOPS&viewId=pending-review&userId=...
app.get("/api/v1/l2/insights", async (c) => {
  const domain = c.req.query("domain") || "";
  const viewId = c.req.query("viewId") || "";
  const userId = c.req.query("userId") || "";

  const kv = c.env.L2_INSIGHTS;
  if (kv && userId && viewId) {
    const raw = await kv.get(kvKey(userId, viewId));
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as L2Insight[];
        return c.json(parsed);
      } catch {
        /* fall through to demo */
      }
    }
  }

  // Demo: personal-today gets a real insight to demo the flow
  if (viewId === "personal-today" && userId) {
    return c.json([DEMO_INSIGHT_PERSONAL_TODAY]);
  }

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
  // Persistence: TODO wire to govern/audit
  return c.body(null, 204);
});

// POST /api/v1/l2/events — user actions (dismiss, approve), connector events, etc.
app.post("/api/v1/l2/events", async (c) => {
  const body = (await c.req.json().catch(() => ({}))) as {
    type?: string;
    source?: string;
    payload?: { action?: string; insightId?: string };
  };
  const kv = c.env.L2_INSIGHTS;
  if (kv && body.payload?.action === "dismiss" && body.payload?.insightId) {
    // On dismiss, we could remove from KV or mark dismissed — for now no-op
    // Future: store dismissed IDs per user to filter GET /insights
  }
  return c.body(null, 204);
});

// Health for worker binding
app.get("/health", (c) => c.json({ status: "ok", service: "l2" }));

export default app;
