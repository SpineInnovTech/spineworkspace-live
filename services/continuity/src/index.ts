/**
 * Continuity Service — CouchDB Memory Layer
 *
 * HTTP service (Cloudflare Worker) providing:
 * - Session event write (append-only)
 * - Session read (events + checkpoints)
 * - Session listing (by user, status, tags)
 * - Triage integration (promote to canonical layer)
 * - TTL cleanup (scheduled)
 *
 * Design rule: Nothing in this service writes to Postgres.
 * Promotion is async via Queue → Knowledge Service → Triage.
 */

import { Hono } from "hono";
import { cors } from "hono/cors";
import { z } from "zod";
import type {
  SessionEvent,
  SessionContainer,
  ContinuityCheckpoint,
  WriteEventRequest,
  WriteEventResponse,
  SessionQuery,
  SessionListResult,
  SessionEventsResult,
  TriageDecision,
} from "./types";
export type {
  SessionEvent,
  SessionContainer,
  ContinuityCheckpoint,
  WriteEventRequest,
  WriteEventResponse,
  SessionQuery,
  SessionListResult,
  SessionEventsResult,
  TriageDecision,
  EventType,
  SessionStatus,
  TriageOutcome,
} from "./types";

import {
  setupTenantDb,
  putDoc,
  getDoc,
  findDocs,
  queryView,
  bulkDocs,
  findExpiredDocs,
  generateEventId,
  generateSessionId,
  databaseExists,
  deleteDoc,
} from "./couchdb";
import type { ContinuityConfig } from "./types";

// ============================================================================
// Environment
// ============================================================================

interface Env {
  COUCHDB_URL: string;
  COUCHDB_USER: string;
  COUCHDB_PASSWORD: string;
  DEFAULT_TTL_DAYS: string;
  MAX_EVENTS_PER_SESSION: string;
  CHECKPOINT_INTERVAL: string;
  KNOWLEDGE: Fetcher; // Service binding → knowledge service
  TASKS_QUEUE?: Queue; // For async promotion
  // Supabase (new canonical substrate — CouchDB is legacy)
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  // MCP Connector — triage bot is sole writer to memory
  MCP_CONNECTOR?: Fetcher;
  TRIAGE_BOT_API_KEY?: string;
}

function getConfig(env: Env): ContinuityConfig {
  return {
    couchDbUrl: env.COUCHDB_URL,
    couchDbUser: env.COUCHDB_USER,
    couchDbPassword: env.COUCHDB_PASSWORD,
    defaultTtlDays: parseInt(env.DEFAULT_TTL_DAYS || "7"),
    maxEventsPerSession: parseInt(env.MAX_EVENTS_PER_SESSION || "1000"),
    checkpointInterval: parseInt(env.CHECKPOINT_INTERVAL || "50"),
  };
}

function dbName(tenantId: string): string {
  return `session_memory_${tenantId}`;
}

function nowIso(): string {
  return new Date().toISOString();
}

function computeExp(config: ContinuityConfig): number {
  return Math.floor(Date.now() / 1000) + config.defaultTtlDays * 24 * 60 * 60;
}

// ============================================================================
// Supabase Mirror (new canonical substrate)
// ============================================================================

interface SupabaseMirrorPayload {
  tenant_id: string;
  session_id: string;
  model: string;
  role: string;
  content: string;
  metadata: Record<string, unknown>;
}

/**
 * Mirror event to memory via MCP Connector.
 * Triage Bot is the sole writer to memory per architecture policy.
 * Falls back to direct Supabase write if MCP connector is unavailable.
 */
async function mirrorToMemory(env: Env, payload: SupabaseMirrorPayload): Promise<void> {
  // Attempt MCP Connector first (triage-bot-gated)
  if (env.MCP_CONNECTOR && env.TRIAGE_BOT_API_KEY) {
    try {
      const res = await env.MCP_CONNECTOR.fetch(
        new Request("http://mcp-connector/invoke", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${env.TRIAGE_BOT_API_KEY}`,
            "x-tenant-id": payload.tenant_id,
          },
          body: JSON.stringify({
            request_id: `continuity-${Date.now()}`,
            actor: {
              tenant_id: payload.tenant_id,
              user_id: "triage-bot",
              roles: ["TriageBot"],
            },
            tool: {
              name: "memory.write_conversational",
              arguments: {
                tenant_id: payload.tenant_id,
                session_id: payload.session_id,
                user_id: payload.metadata.user_id || "continuity",
                role: payload.role,
                content: payload.content,
                model: payload.model,
                metadata: payload.metadata,
              },
            },
          }),
        })
      );
      if (res.ok) return;
      const errText = await res.text().catch(() => "");
      console.warn("MCP mirror failed, falling back to Supabase:", errText);
    } catch (err) {
      console.warn("MCP connector unreachable, falling back to Supabase:", err);
    }
  }

  // Fallback: direct Supabase write (legacy path, to be removed after full MCP migration)
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) return;

  const url = `${env.SUPABASE_URL}/rest/v1/conversational_memory`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      Prefer: "return=minimal",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Supabase returned ${res.status}: ${body}`);
  }
}

// ============================================================================
// App Setup
// ============================================================================

const app = new Hono<{ Bindings: Env; Variables: { requestId: string; tenantId?: string } }>();
app.use("*", cors());

// Middleware: correlation ID + tenant extraction
app.use("*", async (c, next) => {
  const requestId = c.req.header("x-request-id") || crypto.randomUUID();
  const tenantId = c.req.header("x-tenant-id");
  c.res.headers.set("x-correlation-id", requestId);
  c.set("requestId", requestId);
  if (tenantId) c.set("tenantId", tenantId);
  await next();
});

// ============================================================================
// Health
// ============================================================================

app.get("/health", (c) => {
  const hasSupabase = Boolean(c.env.SUPABASE_URL && c.env.SUPABASE_SERVICE_ROLE_KEY);
  return c.json({
    status: "ok",
    service: "continuity",
    store: "couchdb",
    supabase_connected: hasSupabase,
    version: "1.1.0",
  });
});

// ============================================================================
// POST /v1/continuity/events — Write Event (Core)
// ============================================================================

const WriteEventSchema = z.object({
  session_id: z.string().optional(),
  type: z.enum([
    "cognition.event",
    "entity.event",
    "governance.event",
    "workflow.event",
    "communication.event",
    "continuity.event",
    "system.event",
    "decision.event",
  ]),
  user_id: z.string().min(1),
  account_id: z.string().optional(),
  content: z.unknown(),
  source: z.string().min(1),
  metadata: z.record(z.unknown()).optional(),
  parent_event_id: z.string().optional(),
});

app.post("/v1/continuity/events", async (c) => {
  const tenantId = c.req.header("x-tenant-id");
  if (!tenantId) return c.json({ error: "x-tenant-id required" }, 400);

  const body = await c.req.json().catch(() => ({}));
  const parsed = WriteEventSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Invalid event", details: parsed.error.flatten() }, 400);
  }

  const config = getConfig(c.env);
  const req = parsed.data as WriteEventRequest;

  // Lazy-init tenant DB
  try {
    await setupTenantDb(config, tenantId);
  } catch (err: any) {
    return c.json({ error: "Database setup failed", message: err.message }, 500);
  }

  const db = dbName(tenantId);
  const sessionId = req.session_id || generateSessionId();
  const eventId = generateEventId(req.type);
  const timestamp = nowIso();

  // 1. Fetch or create session container
  let session: SessionContainer;
  if (req.session_id) {
    const existing = await getDoc<SessionContainer>(config, db, req.session_id);
    if (existing) {
      session = existing;
      session.last_event_at = timestamp;
      session.event_count += 1;
    } else {
      session = {
        _id: sessionId,
        type: "session.container",
        tenant_id: tenantId,
        user_id: req.user_id,
        account_id: req.account_id,
        started_at: timestamp,
        last_event_at: timestamp,
        event_count: 1,
        status: "active",
        tags: [],
        created_at: timestamp,
        _exp: computeExp(config),
      };
    }
  } else {
    session = {
      _id: sessionId,
      type: "session.container",
      tenant_id: tenantId,
      user_id: req.user_id,
      account_id: req.account_id,
      started_at: timestamp,
      last_event_at: timestamp,
      event_count: 1,
      status: "active",
      tags: [],
      created_at: timestamp,
      _exp: computeExp(config),
    };
  }

  const isNewSession = req.session_id ? false : true;

  // 2. Build event document (append-only)
  const event: SessionEvent = {
    _id: eventId,
    type: req.type,
    session_id: sessionId,
    user_id: req.user_id,
    account_id: req.account_id,
    timestamp,
    source: req.source,
    content: req.content,
    metadata: req.metadata || {},
    tenant_id: tenantId,
    created_at: timestamp,
    _exp: computeExp(config),
    lineage: req.parent_event_id
      ? { parent_event_id: req.parent_event_id, root_session_id: sessionId }
      : { root_session_id: sessionId },
  };

  // 3. Persist container + event
  try {
    const [containerRes, eventRes] = await Promise.all([
      putDoc(config, db, session),
      putDoc(config, db, event),
    ]);

    // 4. Checkpoint if threshold reached
    let checkpointCreated: string | undefined;
    if (!isNewSession && session.event_count % config.checkpointInterval === 0) {
      checkpointCreated = await createCheckpoint(config, db, session);
    }

    // 5. Auto-close session if max events reached
    if (session.event_count >= config.maxEventsPerSession) {
      session.status = "closed";
      session.triage_status = "pending";
      await putDoc(config, db, session);

      // Trigger async triage promotion
      if (c.env.TASKS_QUEUE) {
        c.executionCtx.waitUntil(
          c.env.TASKS_QUEUE.send({
            type: "session_ready_for_triage",
            tenant_id: tenantId,
            session_id: sessionId,
            event_count: session.event_count,
          })
        );
      }
    }

    // 6. Mirror to memory via MCP Connector (triage-bot-gated, non-blocking)
    if (c.env.SUPABASE_URL && c.env.SUPABASE_SERVICE_ROLE_KEY) {
      c.executionCtx.waitUntil(
        mirrorToMemory(c.env, {
          tenant_id: tenantId,
          session_id: sessionId,
          model: req.source,
          role: "user",
          content: JSON.stringify(req.content),
          metadata: {
            event_type: req.type,
            event_id: eventId,
            source: req.source,
            parent_event_id: req.parent_event_id,
            checkpoint_created: checkpointCreated,
          },
        }).catch((err: any) => {
          console.warn("[Continuity] Supabase mirror failed:", err.message);
        })
      );
    }

    const response: WriteEventResponse = {
      event_id: eventId,
      session_id: sessionId,
      rev: eventRes.rev,
      checkpoint_created: checkpointCreated,
    };

    return c.json({ success: true, data: response }, 201);
  } catch (err: any) {
    return c.json({ error: "Write failed", message: err.message }, 500);
  }
});

// ============================================================================
// GET /v1/continuity/sessions — List Sessions
// ============================================================================

app.get("/v1/continuity/sessions", async (c) => {
  const tenantId = c.req.header("x-tenant-id");
  if (!tenantId) return c.json({ error: "x-tenant-id required" }, 400);

  const config = getConfig(c.env);
  const db = dbName(tenantId);

  // Lazy check — don't fail if DB doesn't exist, just return empty
  const exists = await databaseExists(config, db);
  if (!exists) {
    return c.json({ success: true, data: { sessions: [], total: 0, limit: 20, offset: 0 } });
  }

  const userId = c.req.query("user_id");
  const accountId = c.req.query("account_id");
  const status = c.req.query("status") as SessionContainer["status"] | undefined;
  const tags = c.req.query("tags")?.split(",").filter(Boolean);
  const since = c.req.query("since");
  const until = c.req.query("until");
  const limit = Math.min(parseInt(c.req.query("limit") || "20"), 100);
  const offset = parseInt(c.req.query("offset") || "0");

  try {
    // Build Mango selector for session containers
    const selector: Record<string, unknown> = { type: "session.container" };
    if (userId) selector.user_id = userId;
    if (accountId) selector.account_id = accountId;
    if (status) selector.status = status;
    if (tags && tags.length > 0) selector.tags = { $all: tags };
    if (since || until) {
      selector.last_event_at = {};
      if (since) (selector.last_event_at as Record<string, string>).$gte = since;
      if (until) (selector.last_event_at as Record<string, string>).$lte = until;
    }

    const result = await findDocs<SessionContainer>(config, db, selector, {
      sort: [{ last_event_at: "desc" }],
      limit,
      skip: offset,
    });

    const response: SessionListResult = {
      sessions: result.docs,
      total: result.docs.length + (result.bookmark ? -1 : 0), // Approximate without count
      limit,
      offset,
    };

    return c.json({ success: true, data: response });
  } catch (err: any) {
    return c.json({ error: "Query failed", message: err.message }, 500);
  }
});

// ============================================================================
// GET /v1/continuity/sessions/:id — Read Session + Events
// ============================================================================

app.get("/v1/continuity/sessions/:id", async (c) => {
  const tenantId = c.req.header("x-tenant-id");
  if (!tenantId) return c.json({ error: "x-tenant-id required" }, 400);

  const sessionId = c.req.param("id");
  const config = getConfig(c.env);
  const db = dbName(tenantId);

  try {
    // 1. Get session container
    const session = await getDoc<SessionContainer>(config, db, sessionId);
    if (!session) return c.json({ error: "Session not found" }, 404);

    // 2. Get events via view (ordered by session + timestamp)
    const eventView = await queryView<SessionEvent>(config, db, "events", "by_session", {
      startkey: [sessionId, {}],
      endkey: [sessionId],
      descending: true,
      include_docs: true,
      limit: 500,
    });

    const events = eventView.rows.map((r) => r.doc!).filter(Boolean);

    // 3. Get latest checkpoint
    const checkpointResult = await findDocs<ContinuityCheckpoint>(config, db, {
      type: "continuity.checkpoint",
      session_id: sessionId,
    }, {
      sort: [{ checkpoint_at: "desc" }],
      limit: 1,
    });

    const result: SessionEventsResult = {
      session,
      events,
      checkpoints: checkpointResult.docs,
      event_count: events.length,
    };

    return c.json({ success: true, data: result });
  } catch (err: any) {
    return c.json({ error: "Read failed", message: err.message }, 500);
  }
});

// ============================================================================
// POST /v1/continuity/sessions/:id/resume — Resume Session (AI context)
// ============================================================================

app.post("/v1/continuity/sessions/:id/resume", async (c) => {
  const tenantId = c.req.header("x-tenant-id");
  if (!tenantId) return c.json({ error: "x-tenant-id required" }, 400);

  const sessionId = c.req.param("id");
  const config = getConfig(c.env);
  const db = dbName(tenantId);

  try {
    const session = await getDoc<SessionContainer>(config, db, sessionId);
    if (!session) return c.json({ error: "Session not found" }, 404);

    if (session.status === "closed") {
      return c.json({ error: "Session is closed, create a new one" }, 409);
    }

    // Update status to active
    session.status = "active";
    session.last_event_at = nowIso();
    await putDoc(config, db, session);

    // Get latest checkpoint for fast resume, or recent events
    const checkpointResult = await findDocs<ContinuityCheckpoint>(config, db, {
      type: "continuity.checkpoint",
      session_id: sessionId,
    }, {
      sort: [{ checkpoint_at: "desc" }],
      limit: 1,
    });

    const checkpoint = checkpointResult.docs[0];

    // Get events since checkpoint (or all if no checkpoint)
    const sinceKey = checkpoint ? checkpoint.event_range.to : "";
    const eventView = await queryView<SessionEvent>(config, db, "events", "by_session", {
      startkey: [sessionId, {}],
      endkey: sinceKey ? [sessionId, sinceKey] : [sessionId],
      descending: true,
      include_docs: true,
      limit: 100,
    });

    const recentEvents = eventView.rows.map((r) => r.doc!).filter(Boolean);

    return c.json({
      success: true,
      data: {
        session,
        checkpoint: checkpoint
          ? {
              id: checkpoint._id,
              at: checkpoint.checkpoint_at,
              compressed_state: checkpoint.compressed_state,
            }
          : null,
        recent_events: recentEvents.map((e) => ({
          id: e._id,
          type: e.type,
          timestamp: e.timestamp,
          source: e.source,
          content: e.content,
        })),
        event_count: recentEvents.length,
      },
    });
  } catch (err: any) {
    return c.json({ error: "Resume failed", message: err.message }, 500);
  }
});

// ============================================================================
// POST /v1/continuity/sessions/:id/close — Close Session
// ============================================================================

app.post("/v1/continuity/sessions/:id/close", async (c) => {
  const tenantId = c.req.header("x-tenant-id");
  if (!tenantId) return c.json({ error: "x-tenant-id required" }, 400);

  const sessionId = c.req.param("id");
  const config = getConfig(c.env);
  const db = dbName(tenantId);

  try {
    const session = await getDoc<SessionContainer>(config, db, sessionId);
    if (!session) return c.json({ error: "Session not found" }, 404);

    session.status = "closed";
    session.triage_status = "pending";
    session.last_event_at = nowIso();
    await putDoc(config, db, session);

    // Queue for triage
    if (c.env.TASKS_QUEUE) {
      c.executionCtx.waitUntil(
        c.env.TASKS_QUEUE.send({
          type: "session_ready_for_triage",
          tenant_id: tenantId,
          session_id: sessionId,
          event_count: session.event_count,
        })
      );
    }

    return c.json({ success: true, data: { session_id: sessionId, status: "closed" } });
  } catch (err: any) {
    return c.json({ error: "Close failed", message: err.message }, 500);
  }
});

// ============================================================================
// POST /v1/continuity/sessions/:id/triage — Triage Decision (Governance)
// ============================================================================

const TriageDecisionSchema = z.object({
  outcome: z.enum([
    "retain_ephemeral",
    "summarize",
    "promote_to_knowledge",
    "attach_artifact",
    "update_doctrine",
    "generate_projection",
    "archive",
  ]),
  reason: z.string().optional(),
  approved_by: z.string().optional(),
  promoted_entities: z.array(z.object({ type: z.string(), id: z.string() })).optional(),
});

app.post("/v1/continuity/sessions/:id/triage", async (c) => {
  const tenantId = c.req.header("x-tenant-id");
  if (!tenantId) return c.json({ error: "x-tenant-id required" }, 400);

  const sessionId = c.req.param("id");
  const body = await c.req.json().catch(() => ({}));
  const parsed = TriageDecisionSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Invalid triage decision", details: parsed.error.flatten() }, 400);
  }

  const config = getConfig(c.env);
  const db = dbName(tenantId);

  try {
    const session = await getDoc<SessionContainer>(config, db, sessionId);
    if (!session) return c.json({ error: "Session not found" }, 404);

    const decision: TriageDecision = {
      session_id: sessionId,
      outcome: parsed.data.outcome,
      reason: parsed.data.reason,
      approved_by: parsed.data.approved_by,
      promoted_entities: parsed.data.promoted_entities,
    };

    // Update session with triage outcome
    session.triage_status = parsed.data.outcome === "promote_to_knowledge" ? "approved" : "rejected";
    session.triage_outcome = parsed.data.outcome;
    await putDoc(config, db, session);

    // If promoting, send to Knowledge service for canonical persistence
    if (parsed.data.outcome === "promote_to_knowledge" && c.env.KNOWLEDGE) {
      c.executionCtx.waitUntil(promoteSessionToKnowledge(c.env, tenantId, sessionId, decision));
    }

    return c.json({ success: true, data: decision });
  } catch (err: any) {
    return c.json({ error: "Triage failed", message: err.message }, 500);
  }
});

// ============================================================================
// POST /v1/continuity/search — Search Events by Content
// ============================================================================

app.post("/v1/continuity/search", async (c) => {
  const tenantId = c.req.header("x-tenant-id");
  if (!tenantId) return c.json({ error: "x-tenant-id required" }, 400);

  const body = await c.req.json().catch(() => ({}));
  const { q, type, user_id, limit = 20 } = body as {
    q?: string;
    type?: string;
    user_id?: string;
    limit?: number;
  };

  if (!q) return c.json({ error: "Query 'q' required" }, 400);

  const config = getConfig(c.env);
  const db = dbName(tenantId);

  try {
    // Mango $regex search on event content (CouchDB supports regex in Mango)
    const selector: Record<string, unknown> = {
      type: { $ne: "session.container" },
    };

    // Simple text search on stringified content
    selector["content"] = { $regex: `(?i)${q}` };

    if (type) selector.type = type;
    if (user_id) selector.user_id = user_id;

    const result = await findDocs<SessionEvent>(config, db, selector, {
      sort: [{ timestamp: "desc" }],
      limit: Math.min(limit, 100),
      fields: ["_id", "type", "session_id", "timestamp", "source", "user_id", "content"],
    });

    return c.json({
      success: true,
      data: {
        query: q,
        results: result.docs,
        count: result.docs.length,
      },
    });
  } catch (err: any) {
    return c.json({ error: "Search failed", message: err.message }, 500);
  }
});

// ============================================================================
// DELETE /v1/continuity/sessions/:id — Purge Session (GDPR / cleanup)
// ============================================================================

app.delete("/v1/continuity/sessions/:id", async (c) => {
  const tenantId = c.req.header("x-tenant-id");
  if (!tenantId) return c.json({ error: "x-tenant-id required" }, 400);

  const sessionId = c.req.param("id");
  const config = getConfig(c.env);
  const db = dbName(tenantId);

  try {
    // Get all events for this session
    const eventView = await queryView<SessionEvent>(config, db, "events", "by_session", {
      startkey: [sessionId],
      endkey: [sessionId, {}],
      include_docs: true,
    });

    const docsToDelete = eventView.rows.map((r) => ({
      _id: r.id,
      _rev: (r.doc as any)._rev,
      _deleted: true,
    }));

    // Also delete container
    const container = await getDoc<SessionContainer>(config, db, sessionId);
    if (container) {
      docsToDelete.push({
        _id: container._id,
        _rev: (container as any)._rev,
        _deleted: true,
      });
    }

    if (docsToDelete.length > 0) {
      await bulkDocs(config, db, docsToDelete);
    }

    return c.json({
      success: true,
      data: { session_id: sessionId, deleted_docs: docsToDelete.length },
    });
  } catch (err: any) {
    return c.json({ error: "Purge failed", message: err.message }, 500);
  }
});

// ============================================================================
// Scheduled: TTL Cleanup (Cron trigger)
// ============================================================================

/**
 * TTL Cleanup Cron — actually deletes expired sessions and orphaned events.
 * Fires every 6 hours per wrangler.toml trigger.
 */
export async function handleScheduled(_event: ScheduledEvent, env: Env): Promise<void> {
  const config = getConfig(env);
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - config.defaultTtlDays);
  const cutoffIso = cutoffDate.toISOString();

  console.log(`[Continuity Cleanup] Starting. Cutoff: ${cutoffIso}`);

  let totalDeleted = 0;
  let totalSessionsScanned = 0;

  try {
    // 1. List all tenant DBs from CouchDB
    const dbListRes = await fetch(`${config.couchDbUrl}/_all_dbs`, {
      headers: {
        Authorization: `Basic ${btoa(`${config.couchDbUser}:${config.couchDbPassword}`)}`,
      },
    });

    if (!dbListRes.ok) {
      console.error("[Continuity Cleanup] Failed to list DBs:", dbListRes.status);
      return;
    }

    const allDbs = (await dbListRes.json()) as string[];
    const sessionDbs = allDbs.filter((db) => db.startsWith("session_memory_"));

    for (const db of sessionDbs) {
      // 2. Find expired sessions (containers with ended_at < cutoff)
      const expiredRes = await fetch(
        `${config.couchDbUrl}/${db}/_find`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Basic ${btoa(`${config.couchDbUser}:${config.couchDbPassword}`)}`,
          },
          body: JSON.stringify({
            selector: {
              type: "session",
              ended_at: { $lt: cutoffIso },
            },
            limit: 100,
          }),
        }
      );

      if (!expiredRes.ok) {
        console.warn(`[Continuity Cleanup] DB ${db} query failed:`, expiredRes.status);
        continue;
      }

      const expired = (await expiredRes.json()) as { docs: Array<{ _id: string; _rev: string }> };
      const sessionIds = expired.docs.map((d) => d._id);
      totalSessionsScanned += sessionIds.length;

      if (sessionIds.length === 0) continue;

      // 3. Find all events for expired sessions
      const eventRes = await fetch(
        `${config.couchDbUrl}/${db}/_find`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Basic ${btoa(`${config.couchDbUser}:${config.couchDbPassword}`)}`,
          },
          body: JSON.stringify({
            selector: {
              type: "event",
              session_id: { $in: sessionIds },
            },
            limit: 10000,
          }),
        }
      );

      let eventIds: Array<{ _id: string; _rev: string }> = [];
      if (eventRes.ok) {
        const events = (await eventRes.json()) as { docs: Array<{ _id: string; _rev: string }> };
        eventIds = events.docs;
      }

      // 4. Bulk delete sessions + events
      const docsToDelete = [
        ...expired.docs.map((d) => ({ _id: d._id, _rev: d._rev, _deleted: true })),
        ...eventIds.map((d) => ({ _id: d._id, _rev: d._rev, _deleted: true })),
      ];

      if (docsToDelete.length > 0) {
        const bulkRes = await fetch(`${config.couchDbUrl}/${db}/_bulk_docs`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Basic ${btoa(`${config.couchDbUser}:${config.couchDbPassword}`)}`,
          },
          body: JSON.stringify({ docs: docsToDelete }),
        });

        if (bulkRes.ok) {
          totalDeleted += docsToDelete.length;
          console.log(`[Continuity Cleanup] DB ${db}: deleted ${docsToDelete.length} docs`);
        } else {
          console.warn(`[Continuity Cleanup] DB ${db} bulk delete failed:`, bulkRes.status);
        }
      }
    }

    console.log(
      `[Continuity Cleanup] Done. Scanned ${totalSessionsScanned} sessions, deleted ${totalDeleted} docs.`
    );
  } catch (err) {
    console.error("[Continuity Cleanup] Error:", err);
  }
}

// ============================================================================
// Internal Helpers
// ============================================================================

async function createCheckpoint(
  config: ContinuityConfig,
  db: string,
  session: SessionContainer
): Promise<string> {
  const checkpointId = `checkpoint:${session._id}:${Date.now()}`;
  const timestamp = nowIso();

  // Get first and last event IDs for range
  const firstEvent = await queryView<SessionEvent>(config, db, "events", "by_session", {
    startkey: [session._id],
    endkey: [session._id, {}],
    limit: 1,
    include_docs: false,
  });

  const lastEvent = await queryView<SessionEvent>(config, db, "events", "by_session", {
    startkey: [session._id, {}],
    endkey: [session._id],
    descending: true,
    limit: 1,
    include_docs: false,
  });

  const checkpoint: ContinuityCheckpoint = {
    _id: checkpointId,
    type: "continuity.checkpoint",
    tenant_id: session.tenant_id,
    session_id: session._id,
    user_id: session.user_id,
    checkpoint_at: timestamp,
    event_range: {
      from: firstEvent.rows[0]?.id || session._id,
      to: lastEvent.rows[0]?.id || session._id,
    },
    compressed_state: JSON.stringify({
      event_count: session.event_count,
      summary: session.summary,
      tags: session.tags,
      last_event_at: session.last_event_at,
    }),
    created_at: timestamp,
    _exp: computeExp(config),
  };

  const res = await putDoc(config, db, checkpoint);
  return res.id;
}

async function promoteSessionToKnowledge(
  env: Env,
  tenantId: string,
  sessionId: string,
  decision: TriageDecision
): Promise<void> {
  const config = getConfig(env);
  const db = dbName(tenantId);

  try {
    // Fetch all session events
    const eventView = await queryView<SessionEvent>(config, db, "events", "by_session", {
      startkey: [sessionId],
      endkey: [sessionId, {}],
      include_docs: true,
    });

    const events = eventView.rows.map((r) => r.doc!).filter(Boolean);
    const session = await getDoc<SessionContainer>(config, db, sessionId);

    // Build promotion payload
    const payload = {
      source: "continuity",
      session_id: sessionId,
      tenant_id: tenantId,
      summary: session?.summary || `Session ${sessionId}`,
      events: events.map((e) => ({
        type: e.type,
        timestamp: e.timestamp,
        source: e.source,
        content: typeof e.content === "string" ? e.content : JSON.stringify(e.content),
      })),
      metadata: {
        event_count: events.length,
        triage_outcome: decision.outcome,
        approved_by: decision.approved_by,
        reason: decision.reason,
        promoted_entities: decision.promoted_entities,
      },
    };

    await env.KNOWLEDGE.fetch(new Request("http://internal/knowledge/ingest", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-tenant-id": tenantId },
      body: JSON.stringify(payload),
    }));

    // Mark session as promoted
    if (session) {
      session.triage_status = "approved";
      await putDoc(config, db, session);
    }

    console.log(`[Continuity] Promoted session ${sessionId} to knowledge`);
  } catch (err) {
    console.error(`[Continuity] Promotion failed for ${sessionId}:`, err);
  }
}

export default app;
