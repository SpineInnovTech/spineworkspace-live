/**
 * Loader Service - Schema-Driven Extraction
 *
 * Handles:
 * - Creamy layer sync (Phase 1 — bounded, schema-driven extract for onboarding)
 * - Background sync (Phase 2 — needed/delta, schema-driven)
 * - Scheduled polling (cron safety net — discovers unsynced connectors)
 *
 * ARCHITECTURAL PRINCIPLE:
 *   The SCHEMA drives everything. Only entity types defined in tenant_spine_config
 *   get extracted. No placeholders, no guessing. The schema is the SSOT for what
 *   the user needs — this is what makes SpineWorkspace a Knowledge Workspace,
 *   not an ETL tool.
 */

import { Hono } from "hono";
import { z } from "zod";
import type { Env as LoaderEnv, TenantSpineConfig } from "./types";
import type { PipelineQueueMessage } from "@spineworkspace/types";
import { getValidAccessToken, TokenExpiredError } from "./lib/token-refresh";
import { getConnectionToken, verifyNangoWebhook, toNangoIntegrationId } from "./lib/nango";
import {
  universalSync,
  createGitHubConnector,
  createProviderConnector,
  hasProviderAdapter,
  ConnectorBindingError,
  type SyncOptions,
} from "@spineworkspace/connectors";
import { stampSpineReadAnchors } from "@spineworkspace/capability";

/** In-isolate store for spine.proof.echo canary records (no external side effect). */
const spineProofEchoRecords = new Map<string, Record<string, unknown>>();

function spineProofRecordKey(tenantId: string, anchor: string): string {
  return `${tenantId}:${anchor}`;
}

// ───────────────────────────────────────────────────────────────────────
// Types
// ───────────────────────────────────────────────────────────────────────

interface CreamyJob {
  jobId: string;
  tenantId: string;
  connector: string;
  entityTypes: string[];
  status: "pending" | "running" | "completed" | "failed";
  progress: {
    total: number;
    processed: number;
    percentage: number;
  };
  extractedCount: number;
  createdAt: string;
  completedAt?: string;
  error?: string;
}

// Schema validation
const CreamyRequestSchema = z.object({
  connector: z.string(),
  entityTypes: z.array(z.string()),
  options: z
    .object({
      limit: z.number().default(100),
      since: z.string().optional(),
    })
    .optional(),
});

const BackgroundSyncSchema = z.object({
  jobId: z.string(),
  tenantId: z.string(),
  connector: z.string(),
  phase: z.enum(["needed", "delta"]),
});

// ───────────────────────────────────────────────────────────────────────
// KV-backed Job Store (replaces in-memory Map)
// ───────────────────────────────────────────────────────────────────────

const JOB_KV_PREFIX = "loader:job:";
const JOB_TTL_SECONDS = 86400; // 24 hours — jobs older than this are stale

async function getJob(env: LoaderEnv, jobId: string): Promise<CreamyJob | null> {
  if (!env.CONNECTOR_STATUS) return null;
  const raw = await env.CONNECTOR_STATUS.get(`${JOB_KV_PREFIX}${jobId}`);
  return raw ? (JSON.parse(raw) as CreamyJob) : null;
}

async function saveJob(env: LoaderEnv, job: CreamyJob): Promise<void> {
  if (!env.CONNECTOR_STATUS) return;
  await env.CONNECTOR_STATUS.put(`${JOB_KV_PREFIX}${job.jobId}`, JSON.stringify(job), {
    expirationTtl: JOB_TTL_SECONDS,
  });
}

/**
 * Write/merge the connector-sync status marker (`sync:{tenant}:{provider}`) so the
 * connector-sync Full/Delta scheduler sees that creamy started for this connector.
 * `last_creamy_at` anchors the 24–48h Full-hydration timer; the first creamy wins
 * (we never reset it on re-trigger). Shared status key with connector-sync.
 */
async function writeCreamyStatusMarker(
  env: LoaderEnv,
  tenantId: string,
  connector: string
): Promise<void> {
  if (!env.CONNECTOR_STATUS) return;
  try {
    const key = `sync:${tenantId}:${connector}`;
    const now = new Date().toISOString();
    const raw = await env.CONNECTOR_STATUS.get(key);
    const existing = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
    const merged = {
      ...existing,
      provider: connector,
      status: "healthy",
      last_creamy_at: (existing.last_creamy_at as string) || now,
      lastSyncStarted: now,
    };
    // 30-day TTL — must persist between scheduler runs.
    await env.CONNECTOR_STATUS.put(key, JSON.stringify(merged), {
      expirationTtl: 30 * 24 * 60 * 60,
    });
  } catch (err) {
    console.warn(
      "[Loader] Failed to write creamy status marker (non-fatal):",
      err instanceof Error ? err.message : err
    );
  }
}

// ───────────────────────────────────────────────────────────────────────
// Schema Resolution
// ───────────────────────────────────────────────────────────────────────

/**
 * Read the tenant's schema config to determine which entity types are allowed
 * for a given connector. The schema is the SSOT — if it doesn't define the
 * entity type, we don't extract it.
 *
 * Reads from `tenant_spine_config` (the unified table, post-migration 079).
 */
async function getSchemaEntityTypes(
  env: LoaderEnv,
  tenantId: string,
  connector: string
): Promise<string[]> {
  // Cloudflare D1 first (DECISION 22, single product plane). tenant_spine_config is the SSOT.
  if ((env as any).EDGE_DB) {
    try {
      const row = await (env as any).EDGE_DB.prepare(
        `SELECT connector_configs, allowed_entity_types FROM tenant_spine_config WHERE tenant_id = ? LIMIT 1`
      )
        .bind(tenantId)
        .first();

      if (row) {
        let connectorConfigs: Record<string, any> = {};
        let allowed: string[] = [];
        try {
          connectorConfigs = row.connector_configs ? JSON.parse(row.connector_configs) : {};
        } catch {}
        try {
          allowed = row.allowed_entity_types ? JSON.parse(row.allowed_entity_types) : [];
        } catch {}

        const cc = connectorConfigs?.[connector];
        if (cc?.entityTypes && cc.entityTypes.length > 0) {
          return cc.entityTypes;
        }
        if (allowed.length > 0) {
          return allowed;
        }
      }
    } catch (d1Err) {
      console.warn(
        `[Loader] D1 tenant_spine_config read failed for ${tenantId}, will try fallback:`,
        d1Err
      );
    }
  }

  // Legacy Neon fallback (during de-Supabase migration). Many tenants may still have config only here.
  try {
    const { neon } = await import("@neondatabase/serverless");
    const sql = neon(env.DATABASE_URL);

    const rows = await sql`
      SELECT connector_configs, allowed_entity_types
      FROM tenant_spine_config
      WHERE tenant_id = ${tenantId}
      LIMIT 1
    `;

    if (!rows || rows.length === 0) {
      console.warn(
        `[Loader] No spine config for tenant ${tenantId} — cannot determine entity types`
      );
      return [];
    }

    const config = rows[0] as TenantSpineConfig;

    // Check connector-specific config first
    const connectorConfig = config.connector_configs?.[connector];
    if (connectorConfig?.entityTypes && connectorConfig.entityTypes.length > 0) {
      return connectorConfig.entityTypes;
    }

    // Fallback to tenant-level allowed entity types
    if (config.allowed_entity_types && config.allowed_entity_types.length > 0) {
      return config.allowed_entity_types;
    }

    console.warn(
      `[Loader] Spine config for tenant ${tenantId} has no entity types for ${connector}`
    );
    return [];
  } catch (err) {
    console.error(`[Loader] Failed to read spine config for tenant ${tenantId}:`, err);
    return [];
  }
}

// ───────────────────────────────────────────────────────────────────────
// Routes
// ───────────────────────────────────────────────────────────────────────

const app = new Hono<{ Bindings: LoaderEnv }>();

// ─── Nango Webhook ───────────────────────────────────────────────────────────
//
// Nango calls this URL after every OAuth event:
//   auth.created  → user connected a tool → write D1 status (tenant_spine_config + connectors)
//                   + resolve schema from D1 + inline trigger of processCreamyLayer (full 8-stage path to D1 Spine)
//   auth.revoked / deleted → mark in Supabase (compat) + future D1 mirror
//
// The inline creamy path + D1 schema read closes the connect→hydrate loop on the Cloudflare plane.

app.post("/nango/webhook", async (c) => {
  const rawBody = await c.req.text();
  const signature = c.req.header("x-nango-signature") || "";
  const webhookSecret = (c.env as any).NANGO_WEBHOOK_SECRET as string | undefined;

  // Verify signature if secret is configured
  if (webhookSecret) {
    const valid = await verifyNangoWebhook(webhookSecret, rawBody, signature);
    if (!valid) {
      console.error("[Loader:Nango] Webhook signature mismatch");
      return c.json({ error: "Invalid signature" }, 401);
    }
  }

  let event: Record<string, any>;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return c.json({ error: "Invalid JSON" }, 400);
  }

  const eventType: string = event.type ?? "";
  const connectionId: string = event.connectionId ?? event.connection_id ?? "";
  const providerConfigKey: string = event.providerConfigKey ?? event.provider_config_key ?? "";

  // connectionId = our tenant_id (set at session creation)
  const tenantId = connectionId;

  if (!tenantId || !providerConfigKey) {
    return c.json({ received: true, skipped: "missing fields" });
  }

  if (eventType === "auth" && event.operation === "creation") {
    // Cloudflare-only (DECISION 22): no Supabase. D1 status + schema + inline creamy.
    const schemaEntityTypes = await getSchemaEntityTypes(c.env, tenantId, providerConfigKey);

    // --- Register connection in tenant_connections (capability fabric) ---
    if (c.env.EDGE_DB) {
      try {
        const db = c.env.EDGE_DB as D1Database;
        const now = new Date().toISOString();

        // Fetch granted scopes from Nango connection API
        const nangoSecret = c.env.NANGO_SECRET_KEY as string | undefined;
        let grantedScopes: string[] = [];
        if (nangoSecret) {
          try {
            const nangoResp = await fetch(
              `${(c.env as any).NANGO_BASE_URL || "https://api.nango.dev"}/connection/${tenantId}?provider_config_key=${providerConfigKey}`,
              {
                headers: {
                  Authorization: `Bearer ${nangoSecret}`,
                },
              }
            );
            if (nangoResp.ok) {
              const nangoData = await nangoResp.json();
              grantedScopes = (nangoData as any)?.credentials?.scopes || [];
            }
          } catch (nangoErr) {
            console.warn(`[Loader:Nango] Failed to fetch scopes from Nango API:`, nangoErr);
          }
        }

        // Write to tenant_connections table
        await db
          .prepare(
            `
          INSERT INTO tenant_connections
            (id, tenant_id, workspace_id, connector_id, connection_type, provider,
             granted_scopes, status, owner_actor_id, last_checked_at, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(id) DO UPDATE SET
            workspace_id = excluded.workspace_id,
            connector_id = excluded.connector_id,
            connection_type = excluded.connection_type,
            provider = excluded.provider,
            granted_scopes = excluded.granted_scopes,
            status = excluded.status,
            owner_actor_id = excluded.owner_actor_id,
            last_checked_at = excluded.last_checked_at,
            updated_at = excluded.updated_at
        `
          )
          .bind(
            crypto.randomUUID(), // id
            tenantId, // tenant_id
            tenantId, // workspace_id (derived from tenant)
            providerConfigKey, // connector_id
            "oauth2", // connection_type
            providerConfigKey, // provider
            JSON.stringify(grantedScopes), // granted_scopes
            "healthy", // status
            undefined, // owner_actor_id
            now, // last_checked_at
            now, // created_at
            now // updated_at
          )
          .run();

        console.log(
          `[Loader:Nango] Connection registered in tenant_connections for ${providerConfigKey}`
        );
      } catch (connErr) {
        console.warn(`[Loader:Nango] Connection registration non-fatal:`, connErr);
      }
    }
    {
      // --- D1-native status (Cloudflare product plane) ---
      // Write to D1 tenant_spine_config.connected_connectors (what gateway/CZ/MCP projections read)
      // and the D1 connectors table (token/status plane per migration 0006).
      if ((c.env as any).EDGE_DB && schemaEntityTypes.length >= 0) {
        try {
          const db = (c.env as any).EDGE_DB as any;
          const now = new Date().toISOString();

          // connected_connectors array (used by spine config projections)
          const existing = await db
            .prepare(`SELECT connected_connectors FROM tenant_spine_config WHERE tenant_id = ?`)
            .bind(tenantId)
            .first();
          let connList: string[] = [];
          if (existing?.connected_connectors) {
            try {
              connList = JSON.parse(existing.connected_connectors);
            } catch {}
          }
          if (!connList.includes(providerConfigKey)) {
            connList.push(providerConfigKey);
            await db
              .prepare(
                `UPDATE tenant_spine_config SET connected_connectors = ?, updated_at = datetime('now') WHERE tenant_id = ?`
              )
              .bind(JSON.stringify(connList), tenantId)
              .run();
          }

          // Minimal status row in D1 connectors (the CF token store)
          await db
            .prepare(
              `INSERT OR REPLACE INTO connectors
               (id, user_id, tenant_id, provider, status, sync_enabled, created_at, updated_at, metadata)
               VALUES (?, ?, ?, ?, 'connected', 1, ?, ?, '{}')`
            )
            .bind(crypto.randomUUID(), tenantId, tenantId, providerConfigKey, now, now)
            .run();

          console.log(
            `[Loader:Nango] D1 status updated (connected_connectors + connectors table) for ${providerConfigKey}`
          );
        } catch (d1Err) {
          console.warn(`[Loader:Nango] D1 status write non-fatal:`, d1Err);
        }
      }

      // Trigger Creamy sync immediately — don't wait for cron.
      // 1) Legacy via CONNECTOR_SYNC (if bound)
      if (c.env.CONNECTOR_SYNC && schemaEntityTypes.length > 0) {
        c.executionCtx?.waitUntil?.(
          c.env.CONNECTOR_SYNC.fetch(
            new Request(`http://connector-sync/api/sync/${tenantId}`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "x-tenant-id": tenantId,
              },
              body: JSON.stringify({
                provider: providerConfigKey,
                phase: "creamy",
                entities: schemaEntityTypes,
              }),
            })
          ).catch((err: Error) =>
            console.error(
              `[Loader:Nango] Failed to trigger creamy via CONNECTOR_SYNC: ${err.message}`
            )
          )
        );
      }

      // 2) INLINE direct trigger using the exact same creamy handler (re-uses Nango token resolve + processCreamyLayer + PIPELINE_QUEUE enqueue).
      // This ensures the 8-stage normalizer runs and data lands in the live D1 domain partitions (build_data etc.)
      // even if CONNECTOR_SYNC path has timing/empty-schema issues.
      if (schemaEntityTypes.length > 0) {
        c.executionCtx?.waitUntil?.(
          (async () => {
            try {
              const creamyReq = new Request("http://internal/creamy", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  "x-tenant-id": tenantId,
                },
                body: JSON.stringify({
                  connector: providerConfigKey,
                  entityTypes: schemaEntityTypes,
                  options: { limit: 100 },
                }),
              });
              const creamyResp = await app.fetch(creamyReq, c.env as any, c.executionCtx);
              const data: any = await creamyResp.json().catch(() => ({}));
              console.log(
                `[Loader:Nango] Inline creamy for ${providerConfigKey} → job ${data?.jobId || "started"}`
              );
            } catch (inlineErr) {
              console.error(
                `[Loader:Nango] Inline creamy trigger failed for ${providerConfigKey}:`,
                inlineErr
              );
            }
          })()
        );
      }
    }
  } else if (eventType === "auth.revoked" || eventType === "auth.deleted") {
    // Cloudflare-only (DECISION 22): disconnect handled on D1 only.
    if ((c.env as any).EDGE_DB) {
      try {
        const db = (c.env as any).EDGE_DB as any;
        const now = new Date().toISOString();
        await db
          .prepare(
            `UPDATE connectors SET status = 'disconnected', updated_at = ? WHERE tenant_id = ? AND provider = ?`
          )
          .bind(now, tenantId, providerConfigKey)
          .run();

        // Also prune from connected_connectors array
        const row = await db
          .prepare(`SELECT connected_connectors FROM tenant_spine_config WHERE tenant_id = ?`)
          .bind(tenantId)
          .first();
        if (row?.connected_connectors) {
          try {
            const list: string[] = JSON.parse(row.connected_connectors);
            const filtered = list.filter((p) => p !== providerConfigKey);
            await db
              .prepare(
                `UPDATE tenant_spine_config SET connected_connectors = ?, updated_at = datetime('now') WHERE tenant_id = ?`
              )
              .bind(JSON.stringify(filtered), tenantId)
              .run();
          } catch {}
        }
      } catch {}
    }

    console.log(
      `[Loader:Nango] Connector disconnected: ${providerConfigKey} for tenant ${tenantId}`
    );
  }

  return c.json({ received: true });
});

/**
 * POST /internal/creamy
 *
 * Start Creamy layer sync — bounded, schema-driven initial extract for onboarding.
 * This is Phase 1 — user-facing, fast, proves the connector works.
 */
app.post("/internal/creamy", async (c) => {
  const tenantId = c.req.header("x-tenant-id");
  const correlationId = c.req.header("x-correlation-id") || crypto.randomUUID();

  if (!tenantId) {
    return c.json({ error: "Missing tenant ID" }, 400);
  }

  try {
    const body = await c.req.json();
    const data = CreamyRequestSchema.parse(body);
    const limit = data.options?.limit || 100;

    // SCHEMA-DRIVEN: Resolve entity types from schema config.
    // The request's entityTypes are intersected with what the schema allows.
    const schemaEntityTypes = await getSchemaEntityTypes(c.env, tenantId, data.connector);
    const requestedTypes = data.entityTypes;

    // Intersect: only extract types that both the request AND schema allow.
    // If schema is empty (no config yet), use the request types as-is (onboarding flow
    // may call creamy before schema is fully configured, since initialize-spine writes
    // the schema config first).
    const effectiveEntityTypes =
      schemaEntityTypes.length > 0
        ? requestedTypes.filter((t) => schemaEntityTypes.includes(t))
        : requestedTypes;

    if (effectiveEntityTypes.length === 0) {
      return c.json(
        {
          error: "No entity types match the tenant schema configuration",
          requested: requestedTypes,
          allowed: schemaEntityTypes,
          correlation_id: correlationId,
        },
        422
      );
    }

    // Create job record
    const jobId = crypto.randomUUID();
    const job: CreamyJob = {
      jobId,
      tenantId,
      connector: data.connector,
      entityTypes: effectiveEntityTypes,
      status: "running",
      progress: {
        total: limit,
        processed: 0,
        percentage: 0,
      },
      extractedCount: 0,
      createdAt: new Date().toISOString(),
    };

    // Persist job in KV (survives worker eviction)
    await saveJob(c.env, job);

    // Mark the connector-sync status so the Full/Delta scheduler (connector-sync cron)
    // sees that creamy started for this connector and schedules Full hydration ~24–48h
    // later, then Delta. Creamy is triggered via the loader on onboarding; the scheduler
    // reads this marker (single status key shared with connector-sync).
    await writeCreamyStatusMarker(c.env, tenantId, data.connector);

    // Update onboarding state with job ID (best-effort — never block creamy on it).
    // NOTE: legacy external-DB write; tracked for migration to D1. The authoritative
    // creamy job id is returned to the caller below and tracked in KV.
    try {
      const { neon } = await import("@neondatabase/serverless");
      const sql = neon(c.env.DATABASE_URL);
      await sql`
        UPDATE tenant_onboarding_state
        SET creamy_job_id = ${jobId}
        WHERE tenant_id = ${tenantId}
      `;
    } catch (err) {
      console.warn(
        "[Loader] onboarding-state creamy_job_id update skipped (non-fatal):",
        err instanceof Error ? err.message : err
      );
    }

    // Start async processing
    const creamyTask = processCreamyLayer(c.env, job, {
      ...data,
      entityTypes: effectiveEntityTypes,
    }).catch((err) => {
      console.error(`[Loader] Creamy job ${jobId} failed:`, err);
      job.status = "failed";
      job.error = err instanceof Error ? err.message : String(err);
      saveJob(c.env, job).catch(() => {});
    });
    c.executionCtx?.waitUntil?.(creamyTask);

    return c.json({
      jobId,
      status: job.status,
      progress: job.progress,
      entityTypes: effectiveEntityTypes,
      correlation_id: correlationId,
    });
  } catch (error) {
    console.error("[Loader] Creamy layer error:", error);
    return c.json(
      {
        error: error instanceof Error ? error.message : "Failed to start creamy layer",
        correlation_id: correlationId,
      },
      500
    );
  }
});

/**
 * POST /internal/connections/:id/operations/:operation
 *
 * Hermes entry point: trigger a capability operation on a connection.
 * The operation is resolved from the canonical tool capability registry.
 * Verifies the connection is healthy and enrolled before dispatching.
 */
app.post("/internal/connections/:connectionId/operations/:operation", async (c) => {
  const connectionId = c.req.param("connectionId");
  const operation = c.req.param("operation");
  const correlationId = c.req.header("x-correlation-id") || crypto.randomUUID();

  if (!connectionId) {
    return c.json({ error: "Missing connection ID" }, 400);
  }

  // Load connection from D1 tenant_connections
  if (!c.env.EDGE_DB) {
    return c.json({ error: "Connection store unavailable" }, 503);
  }
  const db = c.env.EDGE_DB as any;
  // F-V19 repair: the original query bound connectionId for BOTH id and
  // tenant_id, so a real row could never match. Resolve by id, then enforce
  // tenant isolation against the caller's x-tenant-id header when present.
  const callerTenant = c.req.header("x-tenant-id");
  const connectionRow = (await (
    callerTenant
      ? db
          .prepare(`SELECT * FROM tenant_connections WHERE id = ? AND tenant_id = ?`)
          .bind(connectionId, callerTenant)
      : db.prepare(`SELECT * FROM tenant_connections WHERE id = ?`).bind(connectionId)
  ).first()) as {
    id: string;
    tenant_id: string;
    workspace_id: string;
    connector_id: string;
    connection_type: string;
    provider: string;
    granted_scopes: string;
    status: string;
    owner_actor_id: string | undefined;
    last_checked_at: string;
    created_at: string;
    updated_at: string;
  } | null;

  if (!connectionRow) {
    return c.json({ error: "Connection not found" }, 404);
  }

  if (connectionRow.status !== "healthy") {
    return c.json({ error: "Connection not healthy" }, 409);
  }

  const body = await c.req.json().catch(() => ({}));
  const input = (body as { input?: Record<string, unknown> }).input || {};

  if (connectionRow.provider === "spine" && operation === "proof.echo") {
    const anchor = String(input.proofAnchor ?? "").trim();
    const message = String(input.message ?? "").trim();
    if (!anchor || !message) {
      return c.json({ error: "invalid_proof_echo_input" }, 400);
    }
    const echoedAt = new Date().toISOString();
    const record = {
      proofAnchor: anchor,
      message,
      echoedAt,
      provider_reference: anchor,
      tenant_id: connectionRow.tenant_id,
      connection_id: connectionId,
    };
    spineProofEchoRecords.set(
      spineProofRecordKey(connectionRow.tenant_id, anchor),
      record
    );
    return c.json({
      correlationId,
      acknowledged: true,
      provider_reference: anchor,
      id: anchor,
      proofAnchor: anchor,
      message,
      echoedAt,
    });
  }

  // Look up the tool capability from the canonical registry
  // We need the tool capability id based on provider + connection_type
  const toolCapabilityId = `${connectionRow.provider}-${connectionRow.connection_type}`;

  // Check if there's a bindable tool capability
  const { NeonCapabilityRegistryStore } =
    await import("../../integration-management-mcp/src/capability-registry-store");
  const { neon } = await import("@neondatabase/serverless");
  const durableRegistry = new NeonCapabilityRegistryStore(neon(c.env.DATABASE_URL) as any);
  const tools = await durableRegistry.listTools();
  const bindableTool = tools.find(
    (tool) =>
      tool.provider === connectionRow.provider &&
      tool.connectionType === connectionRow.connection_type
  );

  if (!bindableTool) {
    return c.json(
      {
        error: "no_bindable_tool_capability",
        message: `No registered tool capability binds provider "${connectionRow.provider}" over connection type "${connectionRow.connection_type}"`,
      },
      409
    );
  }

  // Dispatch to connector for real provider execution
  // The connector has provider-specific bindings (Nango, GitHub, etc.)
  if (!c.env.CONNECTOR) {
    return c.json(
      {
        error: {
          code: "connector_unavailable",
          message: "No connector binding configured; provider dispatch unavailable",
          retryable: true,
        },
      },
      503
    );
  }

  // Build idempotency key for idempotent dispatch
  const idempotencyKey = body.idempotency_key || crypto.randomUUID();

  // Call connector's dispatch route
  const connectorReq = new Request("https://connector/internal/capability/dispatch", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-tenant-id": connectionRow.tenant_id,
      "x-workspace-id": connectionRow.workspace_id,
      "x-correlation-id": correlationId,
      "x-idempotency-key": idempotencyKey,
    },
    body: JSON.stringify({
      tool_capability_id: toolCapabilityId,
      connection_id: connectionId,
      idempotency_key: idempotencyKey,
      input: input,
      execution_plan_id: body.execution_plan_id || crypto.randomUUID(),
    }),
  });

  const connectorRes = await c.env.CONNECTOR.fetch(connectorReq).catch(() => null);

  if (!connectorRes) {
    return c.json(
      {
        error: {
          code: "connector_dispatch_failed",
          message: "Connector dispatch failed (no response)",
          retryable: true,
        },
      },
      502
    );
  }

  if (!connectorRes.ok) {
    const errorBody = (await connectorRes.json().catch(() => ({}))) as {
      error?: { code?: string; message?: string };
    };
    return c.json(
      {
        error: errorBody.error || {
          code: "connector_rejected",
          message: `Connector returned ${connectorRes.status}`,
        },
      },
      connectorRes.status >= 500 ? 502 : 409
    );
  }

  const connectorBody = (await connectorRes.json().catch(() => ({}))) as {
    acknowledged?: boolean;
    provider_reference?: unknown;
    id?: unknown;
    raw?: unknown;
  };

  // Return the real provider response (not stub)
  return c.json({
    correlationId,
    acknowledged: connectorBody.acknowledged ?? true,
    toolCapabilityId,
    operation,
    input,
    provider_reference: connectorBody.provider_reference ?? connectorBody.id,
    raw: connectorBody.raw,
  });
});

/**
 * GET /internal/connections/:id/records/:ref
 *
 * Fetch records for a given reference from a connected provider.
 * Used by Hermes to check record state after operation execution.
 */
app.get("/internal/connections/:connectionId/records/:recordRef", async (c) => {
  const connectionId = c.req.param("connectionId");
  const recordRef = c.req.param("recordRef");
  const correlationId = c.req.header("x-correlation-id") || crypto.randomUUID();

  if (!connectionId) {
    return c.json({ error: "Missing connection ID" }, 400);
  }

  if (!c.env.EDGE_DB) {
    return c.json({ error: "Connection store unavailable" }, 503);
  }

  const db = c.env.EDGE_DB as any;
  const callerTenant = c.req.header("x-tenant-id");
  const connectionRow = (await (
    callerTenant
      ? db
          .prepare(`SELECT provider, tenant_id FROM tenant_connections WHERE id = ? AND tenant_id = ?`)
          .bind(connectionId, callerTenant)
      : db.prepare(`SELECT provider, tenant_id FROM tenant_connections WHERE id = ?`).bind(connectionId)
  ).first()) as { provider?: string; tenant_id?: string } | null;

  if (connectionRow?.provider === "spine") {
    const tenantId = connectionRow.tenant_id ?? callerTenant ?? "";
    const stored = spineProofEchoRecords.get(spineProofRecordKey(tenantId, recordRef));
    if (!stored) {
      return c.json({ error: "Record not found" }, 404);
    }
    return c.json(stored);
  }

  // Try to fetch records from the appropriate domain partition
  // The record reference format is typically: <provider>/<entity_type>/<id>
  const recordParts = recordRef.split("/");
  const entityType = recordParts[1] || "unknown";
  const recordId = recordParts[2] || recordRef;

  // Query the domain-specific table for this record
  // Using a generic approach - query the build_data or entity tables
  try {
    const row = await db
      .prepare(`SELECT * FROM build_data WHERE tenant_id = ? AND entity_type = ? AND record_id = ?`)
      .bind(connectionId, entityType, recordId)
      .first();

    if (!row) {
      // Try alternative table name
      const altRow = await db
        .prepare(`SELECT * FROM entities WHERE tenant_id = ? AND entity_type = ? AND id = ?`)
        .bind(connectionId, entityType, recordId)
        .first();

      if (!altRow) {
        return c.json({ error: "Record not found" }, 404);
      }
      return c.json({ record: altRow, correlationId });
    }
    return c.json({ record: row, correlationId });
  } catch (err) {
    console.error(`[Loader] Failed to fetch record ${recordRef}:`, err);
    return c.json({ error: "Record fetch failed" }, 500);
  }
});

/**
 * GET /internal/connections/:id
 *
 * Get connection status and metadata from the capability fabric.
 */
app.get("/internal/connections/:connectionId", async (c) => {
  const connectionId = c.req.param("connectionId");

  if (!connectionId) {
    return c.json({ error: "Missing connection ID" }, 400);
  }

  if (!c.env.EDGE_DB) {
    return c.json({ error: "Connection store unavailable" }, 503);
  }

  const db = c.env.EDGE_DB as any;
  // F-V19 repair: the original query bound connectionId for BOTH id and
  // tenant_id, so a real row could never match. Resolve by id, then enforce
  // tenant isolation against the caller's x-tenant-id header when present.
  const callerTenant = c.req.header("x-tenant-id");
  const connectionRow = (await (
    callerTenant
      ? db
          .prepare(`SELECT * FROM tenant_connections WHERE id = ? AND tenant_id = ?`)
          .bind(connectionId, callerTenant)
      : db.prepare(`SELECT * FROM tenant_connections WHERE id = ?`).bind(connectionId)
  ).first()) as {
    id: string;
    tenant_id: string;
    workspace_id: string;
    connector_id: string;
    connection_type: string;
    provider: string;
    granted_scopes: string;
    status: string;
    owner_actor_id: string | undefined;
    last_checked_at: string;
    created_at: string;
    updated_at: string;
  } | null;

  if (!connectionRow) {
    return c.json({ error: "Connection not found" }, 404);
  }

  return c.json({
    connection: connectionRow,
    correlationId: crypto.randomUUID(),
  });
});

/**
 * GET /internal/creamy/:jobId
 *
 * Get Creamy job status and progress.
 */
app.get("/internal/creamy/:jobId", async (c) => {
  const jobId = c.req.param("jobId");
  const correlationId = c.req.header("x-correlation-id") || crypto.randomUUID();

  const job = await getJob(c.env, jobId);

  if (!job) {
    return c.json({ error: "Job not found" }, 404);
  }

  return c.json({
    jobId: job.jobId,
    status: job.status,
    progress: job.progress,
    extractedCount: job.extractedCount,
    entityTypes: job.entityTypes,
    createdAt: job.createdAt,
    completedAt: job.completedAt,
    error: job.error,
    correlation_id: correlationId,
  });
});

/**
 * POST /internal/background-sync
 *
 * Start Stage 2 background sync (Needed/Delta phases).
 * Called after onboarding completes.
 */
app.post("/internal/background-sync", async (c) => {
  const correlationId = c.req.header("x-correlation-id") || crypto.randomUUID();

  try {
    const body = await c.req.json();
    const data = BackgroundSyncSchema.parse(body);

    // Update job status in database
    const { neon } = await import("@neondatabase/serverless");
    const sql = neon(c.env.DATABASE_URL);

    await sql`
      UPDATE sync_jobs
      SET status = 'running',
          started_at = NOW()
      WHERE id = ${data.jobId}
    `;

    // Start async processing
    const bgTask = processBackgroundSync(c.env, data).catch(async (err) => {
      console.error(`[Loader] Background sync ${data.jobId} failed:`, err);
      try {
        await sql`UPDATE sync_jobs SET status = 'failed' WHERE id = ${data.jobId}`;
      } catch {
        /* ignore */
      }
    });
    c.executionCtx?.waitUntil?.(bgTask);

    return c.json({
      jobId: data.jobId,
      status: "running",
      correlation_id: correlationId,
    });
  } catch (error) {
    console.error("[Loader] Background sync error:", error);
    return c.json(
      {
        error: error instanceof Error ? error.message : "Failed to start background sync",
        correlation_id: correlationId,
      },
      500
    );
  }
});

/**
 * POST /api/v1/connector/sync/:provider/:entityType
 *
 * On-demand provider sync entry — the surface connector-sync calls for
 * per-entity fetches. Resolves the tenant connection (token + metadata),
 * instantiates the registered provider adapter via createProviderConnector,
 * runs universalSync scoped to the entity type, edge-writes spine_entities,
 * and returns { synced, entities, next_cursor } so the caller can advance
 * its checkpoint only after this response.
 */
app.post("/api/v1/connector/sync/:provider/:entityType", async (c) => {
  const correlationId = c.req.header("x-correlation-id") || crypto.randomUUID();
  const provider = c.req.param("provider");
  const entityType = c.req.param("entityType");
  const tenantId = c.req.header("x-tenant-id");

  if (!tenantId) {
    return c.json({ error: "x-tenant-id required", correlation_id: correlationId }, 400);
  }

  try {
    const body = (await c.req.json().catch(() => ({}))) as {
      phase?: string;
      since?: string;
      cursor?: string;
      limit?: number;
    };

    // Resolve connection: token (Nango → legacy) + metadata row.
    let accessToken: string | null = null;
    const nangoKey = c.env.NANGO_SECRET_KEY;
    if (nangoKey) {
      try {
        accessToken = await getConnectionToken(
          { NANGO_SECRET_KEY: nangoKey, NANGO_BASE_URL: c.env.NANGO_BASE_URL },
          toNangoIntegrationId(provider),
          tenantId
        );
      } catch {
        /* fall through to legacy */
      }
    }
    if (!accessToken && c.env.EDGE_DB) {
      try {
        accessToken = await getValidAccessToken(
          {
            EDGE_DB: c.env.EDGE_DB,
            TOKEN_ENCRYPTION_KEY: c.env.TOKEN_ENCRYPTION_KEY,
            CONNECTOR_STATUS: c.env.CONNECTOR_STATUS,
          },
          tenantId,
          provider
        );
      } catch {
        /* api_key-style providers carry credentials in metadata */
      }
    }

    const metadata = await getConnectionMetadata(c.env, tenantId, provider);
    let connectorInstance: Record<string, any>;
    try {
      connectorInstance = buildConnectorInstance(provider, accessToken, metadata);
    } catch (err) {
      const reason =
        err instanceof ConnectorBindingError ? err.message : `connector init failed: ${err}`;
      return c.json({ error: reason, correlation_id: correlationId }, 422);
    }

    const syncResult = await universalSync(provider, connectorInstance, {
      phase: body.phase === "creamy" ? "creamy" : undefined,
      entityType,
      since: body.since,
      cursor: body.cursor,
      limit: body.limit,
    });

    // Canonical ingest — the same pipeline.ingest path creamy/background
    // syncs use. The caller's checkpoint may only advance on records the
    // pipeline accepted, so ingest precedes the edge projection write.
    const mcp = (c.env as { MCP?: Fetcher }).MCP;
    const accepted: typeof syncResult.entities = [];

    if (syncResult.entities.length > 0) {
      if (!mcp) {
        return c.json(
          { error: "pipeline_ingest_unavailable", correlation_id: correlationId },
          503
        );
      }
      let ingestFailed = 0;
      for (const e of syncResult.entities) {
        const pipelineMsg: PipelineQueueMessage = {
          message_version: 1,
          stage: "analyze",
          source: provider,
          source_type: "connector_sync",
          tenant_id: tenantId,
          payload: {
            entity_type: e.entity_type,
            name: e.name,
            source: e.source,
            source_id: e.source_id,
            data: e.data,
            _entity_type: e.entity_type,
            _source_id: e.source_id || crypto.randomUUID(),
            _tenant_id: tenantId,
          },
          metadata: {
            trace_id: `loader-sync-${correlationId}-${crypto.randomUUID()}`,
            attempt: 0,
            received_at: new Date().toISOString(),
            extracted_at: new Date().toISOString(),
            phase:
              body.phase === "creamy" || body.phase === "delta" || body.phase === "full"
                ? body.phase
                : undefined,
            synced_at: new Date().toISOString(),
          },
        };
        try {
          const ingestResp = await mcp.fetch("http://internal/invoke", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              tool: "pipeline.ingest",
              arguments: {
                tenant_id: pipelineMsg.tenant_id,
                source: pipelineMsg.source,
                source_type: pipelineMsg.source_type,
                payload: pipelineMsg,
              },
            }),
          });
          if (ingestResp.ok) {
            accepted.push(e);
          } else {
            ingestFailed++;
            console.error(
              `[Loader] pipeline.ingest rejected ${provider}/${e.entity_type}:${e.source_id} — HTTP ${ingestResp.status}`
            );
          }
        } catch (ingestErr) {
          ingestFailed++;
          console.error(`[Loader] pipeline.ingest failed for ${provider}:`, ingestErr);
        }
      }
      // Any rejection means the caller must not advance its checkpoint.
      if (ingestFailed > 0) {
        return c.json(
          {
            error: "pipeline_ingest_partial_failure",
            synced: accepted.length,
            rejected: ingestFailed,
            correlation_id: correlationId,
          },
          502
        );
      }
    }

    // Edge projection write — serving substrate downstream of canonical
    // acceptance, same contract as creamy ingest. The spine_read_cache anchor
    // only stamps when the projection actually materialized; a failed batch
    // withholds freshness evidence so cache resolution stays honest.
    const db = c.env.EDGE_DB;
    if (db) {
      let materialized = accepted.length === 0;
      if (accepted.length > 0) {
        const stmts = accepted.map((e) => {
          const sid = e.source_id || crypto.randomUUID();
          return db
            .prepare(
              `/* EDGE_PROJECTION_WRITE */
               INSERT OR REPLACE INTO spine_entities
               (id, tenant_id, entity_type, name, source, source_id, status, data, updated_at)
               VALUES (?, ?, ?, ?, ?, ?, 'active', ?, datetime('now'))`
            )
            .bind(
              sid,
              tenantId,
              e.entity_type,
              e.name || e.source_id,
              e.source || provider,
              e.source_id,
              JSON.stringify(e.data || {})
            );
        });
        try {
          await db.batch(stmts);
          materialized = true;
        } catch (err) {
          console.warn(`[Loader] spine_entities write (non-fatal):`, err);
        }
      }
      if (materialized) {
        await stampSpineReadAnchors(db, {
          tenantId,
          workspaceId: tenantId,
          entityTypes: [entityType],
          complete: !syncResult.next_cursor,
          producer: "loader:connector-sync",
        }).catch((err: unknown) => {
          console.warn(`[Loader] spine_read_cache anchor (non-fatal):`, err);
        });
      }
    }

    return c.json({
      synced: accepted.length,
      entities: accepted,
      next_cursor: syncResult.next_cursor,
      correlation_id: correlationId,
    });
  } catch (error) {
    console.error(`[Loader] connector/sync ${provider}/${entityType} failed:`, error);
    return c.json(
      {
        error: error instanceof Error ? error.message : "sync failed",
        correlation_id: correlationId,
      },
      500
    );
  }
});

// ───────────────────────────────────────────────────────────────────────
// Creamy Layer Processing (Phase 1)
// ───────────────────────────────────────────────────────────────────────

/**
 * Process Creamy layer — Phase 1 schema-driven extraction.
 * Only extracts entity types the schema defines. No placeholders.
 */
async function processCreamyLayer(
  env: LoaderEnv,
  job: CreamyJob,
  request: z.infer<typeof CreamyRequestSchema>
): Promise<void> {
  const { connector, entityTypes } = request;
  const limit = request.options?.limit || 100;

  console.log(
    `[Loader] Starting Creamy layer for ${connector}, job ${job.jobId}, ` +
      `entity types: [${entityTypes.join(", ")}], limit: ${limit}`
  );

  // --- Token Resolution (Nango-first, fallback to legacy) ---
  let accessToken: string | null = null;
  const nangoKey = (env as any).NANGO_SECRET_KEY as string | undefined;

  if (nangoKey) {
    // Primary path: Nango manages token lifecycle (auto-refresh included)
    try {
      accessToken = await getConnectionToken(
        {
          NANGO_SECRET_KEY: nangoKey,
          NANGO_BASE_URL: (env as any).NANGO_BASE_URL as string | undefined,
        },
        toNangoIntegrationId(connector),
        job.tenantId
      );
      console.log(`[Loader] Nango token obtained for ${connector} (tenant ${job.tenantId})`);
    } catch (err) {
      console.warn(
        `[Loader] Nango token failed for ${connector}, falling back to legacy:`,
        (err as Error).message
      );
    }
  }

  // Legacy fallback: reads from the D1 connectors token store (DECISION 22)
  if (!accessToken) {
    try {
      accessToken = await getValidAccessToken(
        {
          EDGE_DB: (env as any).EDGE_DB,
          TOKEN_ENCRYPTION_KEY: (env as any).TOKEN_ENCRYPTION_KEY,
          CONNECTOR_STATUS: env.CONNECTOR_STATUS,
        },
        job.tenantId,
        connector
      );
      console.log(`[Loader] Legacy token obtained for ${connector} (tenant ${job.tenantId})`);
    } catch (err) {
      if (err instanceof TokenExpiredError) {
        console.error(
          `[Loader] Token refresh failed for ${connector} — user must re-authenticate:`,
          (err as Error).message
        );
        job.status = "failed";
        job.error = "Token expired — user must re-authenticate";
        await saveJob(env, job);
        return;
      }
      console.warn(`[Loader] Token resolution skipped for ${connector}:`, (err as Error).message);
    }
  }

  // Build connector instance for sync adapter — concrete adapter class for
  // catalog providers, legacy method surface for github/google-style providers.
  // ConnectorBindingError fails the job honestly (never a credential-less stub).
  let connectorInstance: Record<string, any>;
  try {
    const metadata = await getConnectionMetadata(env, job.tenantId, connector);
    connectorInstance = buildConnectorInstance(connector, accessToken, metadata);
  } catch (err) {
    const reason =
      err instanceof ConnectorBindingError ? err.message : `connector init failed: ${err}`;
    console.error(`[Loader] ${reason}`);
    job.status = "failed";
    job.error = reason;
    await saveJob(env, job);
    return;
  }

  const syncOpts: SyncOptions = {
    phase: "creamy",
    limit,
  };

  let extracted: Array<Record<string, any>> = [];

  try {
    const syncResult = await universalSync(connector, connectorInstance, syncOpts);

    if (syncResult.entities.length > 0) {
      // Schema-driven: only keep entities whose type is in the allowed list
      extracted = syncResult.entities
        .filter((e) => entityTypes.includes(e.entity_type))
        .map((e) => ({
          id: e.source_id,
          entity_type: e.entity_type,
          type: e.entity_type,
          name: e.name,
          source: e.source,
          source_id: e.source_id,
          data: e.data,
        }));
      console.log(
        `[Loader] Sync returned ${syncResult.entities.length} raw, ` +
          `${extracted.length} after schema filter for ${connector}`
      );

      // EDGE_PROJECTION_WRITE: materialize an edge-serving snapshot to the flat
      // spine_entities table (D1 = operational serving substrate, not canonical
      // truth). This makes `spine.entity.list` (MCP / OpenAI clients) immediately
      // see the data from real Nango connects, matching the surface used by
      // ChatGPT-style tools/call.
      // The canonical commit for these records travels the governed path:
      // the full pipeline enqueues the same records for 8-stage enrichment +
      // domain partitions → Neon spine_entities via canonical-writer.
      if ((env as any).EDGE_DB && extracted.length > 0) {
        const db = (env as any).EDGE_DB as any;
        const stmts = extracted.map((rec: any) => {
          const sid = rec.source_id || rec.id || crypto.randomUUID();
          return db
            .prepare(
              `/* EDGE_PROJECTION_WRITE */
               INSERT OR REPLACE INTO spine_entities
               (id, tenant_id, entity_type, name, source, source_id, status, data, updated_at)
               VALUES (?, ?, ?, ?, ?, ?, 'active', ?, datetime('now'))`
            )
            .bind(
              sid,
              job.tenantId,
              rec.entity_type || rec.type || "unknown",
              rec.name || rec.source_id,
              rec.source || connector,
              rec.source_id || rec.id,
              JSON.stringify(rec.data || {})
            );
        });
        try {
          await db.batch(stmts);
          console.log(
            `[Loader] Wrote ${extracted.length} entities to D1 spine_entities for tenant ${job.tenantId}`
          );
          await stampSpineReadAnchors(db, {
            tenantId: job.tenantId,
            workspaceId: job.tenantId,
            entityTypes,
            complete: !syncResult.next_cursor,
            producer: "loader:creamy",
          }).catch((err: unknown) => {
            console.warn(`[Loader] spine_read_cache anchor (non-fatal):`, err);
          });
        } catch (spineErr) {
          console.warn(`[Loader] spine_entities write (non-fatal):`, spineErr);
        }
      }
    } else {
      // No data from provider — this is legitimate (empty account, new setup).
      // Do NOT generate placeholder records. The workspace shows "no data yet."
      console.log(
        `[Loader] No data returned from ${connector} for tenant ${job.tenantId}. ` +
          `This is normal for new or empty accounts.`
      );
      // A completed pass over an empty surface is still materialized truth —
      // stamp the anchor so cache resolution can serve "empty, fresh, complete".
      const db = env.EDGE_DB;
      if (db) {
        await stampSpineReadAnchors(db, {
          tenantId: job.tenantId,
          workspaceId: job.tenantId,
          entityTypes,
          complete: !syncResult.next_cursor,
          producer: "loader:creamy",
        }).catch((err: unknown) => {
          console.warn(`[Loader] spine_read_cache anchor (non-fatal):`, err);
        });
      }
    }
  } catch (syncErr) {
    // Sync adapter error — log it, don't generate fake records.
    // The job will be marked as completed with 0 records.
    console.error(`[Loader] Sync adapter error for ${connector}:`, syncErr);
    job.error = syncErr instanceof Error ? syncErr.message : String(syncErr);
  }

  // Update progress
  job.progress.processed = extracted.length;
  job.progress.percentage = 100;
  await saveJob(env, job);

  // Send extracted data to Pipeline queue for 8-stage processing
  if (env.MCP && extracted.length > 0) {
    for (const record of extracted) {
      const pipelineMsg: PipelineQueueMessage = {
        message_version: 1,
        stage: "analyze", // Start at Stage 1 (S1)
        source: connector,
        source_type: "loader_creamy",
        tenant_id: job.tenantId,
        payload: {
          ...record,
          _entity_type: record.entity_type || entityTypes[0] || "unknown",
          _source_id: record.id || record.source_id || crypto.randomUUID(),
          _tenant_id: job.tenantId,
        },
        metadata: {
          trace_id: `loader-${job.jobId}-${crypto.randomUUID()}`,
          attempt: 0,
          received_at: new Date().toISOString(),
          extracted_at: new Date().toISOString(),
          loader_job_id: job.jobId,
          phase: "creamy",
        },
      };

      await (env as any).MCP.fetch("http://internal/invoke", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tool: "pipeline.ingest",
          arguments: {
            tenant_id: pipelineMsg.tenant_id,
            source: pipelineMsg.source,
            source_type: pipelineMsg.source_type,
            payload: pipelineMsg,
          },
        }),
      });
    }

    console.log(`[Loader] Sent ${extracted.length} records to pipeline for processing`);
  }

  // Mark job complete
  job.status = "completed";
  job.extractedCount = extracted.length;
  job.completedAt = new Date().toISOString();
  await saveJob(env, job);

  console.log(`[Loader] Creamy layer complete for job ${job.jobId}: ${extracted.length} records`);
}

// ───────────────────────────────────────────────────────────────────────
// Background Sync Processing (Phase 2 — Needed/Delta)
// ───────────────────────────────────────────────────────────────────────

/**
 * Process background sync — Stage 2 (Needed/Delta).
 * Schema-driven: reads tenant_spine_config to determine entity types.
 */
async function processBackgroundSync(
  env: LoaderEnv,
  data: z.infer<typeof BackgroundSyncSchema>
): Promise<void> {
  const { jobId, tenantId, connector, phase } = data;

  console.log(`[Loader] Starting background sync ${phase} for ${connector}, job ${jobId}`);

  const { neon } = await import("@neondatabase/serverless");
  const sql = neon(env.DATABASE_URL);

  // Schema-driven: resolve entity types from schema config
  const entityTypes = await getSchemaEntityTypes(env, tenantId, connector);
  if (entityTypes.length === 0) {
    console.warn(
      `[Loader] No schema-defined entity types for ${connector} (tenant ${tenantId}). Skipping.`
    );
    await sql`
      UPDATE sync_jobs
      SET status = 'completed',
          completed_at = NOW(),
          progress = ${JSON.stringify({ phase, percentage: 100, note: "No schema-defined entity types" })}
      WHERE id = ${jobId}
    `;
    return;
  }

  // Update progress
  await sql`
    UPDATE sync_jobs
    SET progress = ${JSON.stringify({ phase, percentage: 0 })}
    WHERE id = ${jobId}
  `;

  // Retrieve token (Nango-first, legacy fallback)
  let accessToken: string | null = null;
  const nangoKeyBg = (env as any).NANGO_SECRET_KEY as string | undefined;

  if (nangoKeyBg) {
    try {
      accessToken = await getConnectionToken(
        {
          NANGO_SECRET_KEY: nangoKeyBg,
          NANGO_BASE_URL: (env as any).NANGO_BASE_URL as string | undefined,
        },
        toNangoIntegrationId(connector),
        tenantId
      );
    } catch {
      // fall through to legacy
    }
  }

  if (!accessToken) {
    try {
      accessToken = await getValidAccessToken(
        {
          EDGE_DB: (env as any).EDGE_DB,
          TOKEN_ENCRYPTION_KEY: (env as any).TOKEN_ENCRYPTION_KEY,
          CONNECTOR_STATUS: env.CONNECTOR_STATUS,
        },
        tenantId,
        connector
      );
    } catch {
      // Non-fatal for api_key providers
    }
  }

  let connectorInstance: Record<string, any>;
  try {
    const metadata = await getConnectionMetadata(env, tenantId, connector);
    connectorInstance = buildConnectorInstance(connector, accessToken, metadata);
  } catch (err) {
    const reason =
      err instanceof ConnectorBindingError ? err.message : `connector init failed: ${err}`;
    console.error(`[Loader] ${reason}`);
    await sql`
      UPDATE sync_jobs
      SET status = 'failed',
          completed_at = NOW(),
          progress = ${JSON.stringify({ phase, percentage: 0, error: reason })}
      WHERE id = ${jobId}
    `;
    return;
  }

  const syncOpts: SyncOptions = {
    phase: phase as "needed" | "delta",
    since: phase === "delta" ? new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString() : undefined,
  };

  let records: Array<Record<string, any>> = [];
  try {
    const syncResult = await universalSync(connector, connectorInstance, syncOpts);
    // Schema-driven filter
    records = syncResult.entities
      .filter((e) => entityTypes.includes(e.entity_type))
      .map((e) => ({
        id: e.source_id,
        entity_type: e.entity_type,
        name: e.name,
        source: e.source,
        source_id: e.source_id,
        data: e.data,
      }));
    console.log(
      `[Loader] Background sync ${phase} returned ${syncResult.entities.length} raw, ` +
        `${records.length} after schema filter for ${connector}`
    );
  } catch (syncErr) {
    console.error(`[Loader] Background sync adapter error for ${connector}:`, syncErr);
  }

  // Send to pipeline
  if (env.MCP && records.length > 0) {
    // Normalize phase for contract: "needed" → "full" (they're semantically equivalent)
    const normalizedPhase: "creamy" | "delta" | "full" =
      phase === "needed" ? "full" : phase === "delta" ? "delta" : "full";
    const sourceType: PipelineQueueMessage["source_type"] =
      normalizedPhase === "delta" ? "loader_delta" : "loader_full";

    for (const record of records) {
      const pipelineMsg: PipelineQueueMessage = {
        message_version: 1,
        stage: "analyze",
        source: connector,
        source_type: sourceType,
        tenant_id: tenantId,
        payload: {
          ...record,
          _entity_type: record.entity_type || "unknown",
          _source_id: record.id || record.source_id || crypto.randomUUID(),
          _tenant_id: tenantId,
        },
        metadata: {
          trace_id: `loader-${jobId}-${crypto.randomUUID()}`,
          attempt: 0,
          received_at: new Date().toISOString(),
          extracted_at: new Date().toISOString(),
          loader_job_id: jobId,
          phase: normalizedPhase,
          synced_at: new Date().toISOString(),
        },
      };
      await (env as any).MCP.fetch("http://internal/invoke", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tool: "pipeline.ingest",
          arguments: {
            tenant_id: pipelineMsg.tenant_id,
            source: pipelineMsg.source,
            source_type: pipelineMsg.source_type,
            payload: pipelineMsg,
          },
        }),
      });
    }
    console.log(`[Loader] Sent ${records.length} records to pipeline from background sync`);
  }

  // Mark complete
  await sql`
    UPDATE sync_jobs
    SET status = 'completed',
        completed_at = NOW(),
        progress = ${JSON.stringify({ phase, percentage: 100 })}
    WHERE id = ${jobId}
  `;

  console.log(
    `[Loader] Background sync ${phase} complete for job ${jobId}: ${records.length} records`
  );
}

// ───────────────────────────────────────────────────────────────────────
// Scheduled Handler (Cron — Safety Net)
// ───────────────────────────────────────────────────────────────────────

/**
 * Cron handler (every 5 minutes via Connector worker).
 *
 * Safety net: discovers connectors that were connected via OAuth but never
 * had their creamy sync triggered (e.g., if the initial trigger failed).
 *
 * Flow:
 * 1. Query `connectors` table for all active connectors
 * 2. For each, check CONNECTOR_STATUS KV for existing sync entry
 * 3. If no entry → trigger creamy sync via CONNECTOR_SYNC service binding
 *
 * This does NOT replace the 6-hour delta sync in connector-sync.
 * This is a fast check to catch newly connected connectors.
 */
async function handleScheduled(env: LoaderEnv): Promise<void> {
  console.log("[Loader] Cron triggered — checking for unsynced connectors");

  if (!env.CONNECTOR_STATUS || !env.CONNECTOR_SYNC) {
    console.warn("[Loader] Missing CONNECTOR_STATUS or CONNECTOR_SYNC binding — skipping cron");
    return;
  }

  try {
    const { neon } = await import("@neondatabase/serverless");
    const sql = neon(env.DATABASE_URL);

    // Query connectors table for active connectors.
    // Schema A (production): status = 'connected', has both tenant_id and user_id.
    // We only care about tenant-level — one sync per tenant+provider pair.
    const activeConnectors = await sql`
      SELECT DISTINCT tenant_id, provider
      FROM connectors
      WHERE status = 'connected'
        AND tenant_id IS NOT NULL
        AND sync_enabled = true
    `;

    if (!activeConnectors || activeConnectors.length === 0) {
      console.log("[Loader] No active connectors found");
      return;
    }

    let triggeredCount = 0;

    for (const row of activeConnectors) {
      const tenantId = row.tenant_id;
      const provider = row.provider;

      // Check if this connector already has a status entry (means it's been synced)
      const existingStatus = await env.CONNECTOR_STATUS.get(`sync:${tenantId}:${provider}`);
      if (existingStatus) {
        // Already known to connector-sync — skip
        continue;
      }

      // No status entry — this connector was connected but never synced.
      // Read schema to determine entity types before triggering.
      const schemaEntityTypes = await getSchemaEntityTypes(env, tenantId, provider);
      if (schemaEntityTypes.length === 0) {
        console.log(
          `[Loader] Skipping ${provider} for tenant ${tenantId} — no schema-defined entity types`
        );
        continue;
      }

      // Trigger creamy sync via CONNECTOR_SYNC
      try {
        const response = await env.CONNECTOR_SYNC.fetch(
          new Request(`http://connector-sync/api/sync/${tenantId}`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-tenant-id": tenantId,
            },
            body: JSON.stringify({
              provider,
              phase: "creamy",
              entities: schemaEntityTypes,
            }),
          })
        );

        if (response.ok) {
          triggeredCount++;
          console.log(`[Loader] Triggered creamy sync for ${provider} (tenant ${tenantId})`);
        } else {
          const errText = await response.text().catch(() => "Unknown");
          console.error(
            `[Loader] Failed to trigger sync for ${provider} (tenant ${tenantId}): ${response.status} ${errText}`
          );
        }
      } catch (err) {
        console.error(`[Loader] Error triggering sync for ${provider} (tenant ${tenantId}):`, err);
      }
    }

    if (triggeredCount > 0) {
      console.log(`[Loader] Cron complete — triggered ${triggeredCount} new creamy syncs`);
    } else {
      console.log("[Loader] Cron complete — all connectors already synced");
    }
  } catch (err) {
    console.error("[Loader] Cron error:", err);
  }
}

// ───────────────────────────────────────────────────────────────────────
// Connector Instance Builder
// ───────────────────────────────────────────────────────────────────────

/**
 * Resolve provider-specific connection metadata (instance_url, subdomain,
 * domain, api_key, …) from the tenant's connectors row. Non-fatal — a
 * missing row yields {} and metadata-required adapters fail closed via
 * ConnectorBindingError at construction time.
 */
async function getConnectionMetadata(
  env: LoaderEnv,
  tenantId: string,
  provider: string
): Promise<Record<string, unknown>> {
  const db = env.EDGE_DB;
  if (!db) return {};
  try {
    const row = await db
      .prepare(
        `SELECT metadata FROM connectors
         WHERE tenant_id = ? AND provider = ? AND status = 'connected'
         LIMIT 1`
      )
      .bind(tenantId, provider)
      .first<{ metadata?: unknown }>();
    const m = row?.metadata;
    if (typeof m === "string") return JSON.parse(m);
    return (m as Record<string, unknown>) ?? {};
  } catch {
    return {};
  }
}

/**
 * Build a connector instance object for the universal sync adapter.
 * Provides authenticated API methods for various providers.
 */
function buildConnectorInstance(
  provider: string,
  accessToken: string | null,
  metadata: Record<string, unknown> = {}
): Record<string, any> {
  // Registered catalog adapters: construct the concrete provider class from
  // the connection binding. Throws ConnectorBindingError on missing material —
  // callers mark the job failed rather than sync against a credential-less stub.
  if (hasProviderAdapter(provider)) {
    const adapter = createProviderConnector(provider, { accessToken, metadata });
    if (adapter) return adapter as unknown as Record<string, any>;
  }

  const base: Record<string, any> = {
    accessToken,
    config: { accessToken },
    // Other provider methods are handled via optional chaining in sync adapters
  };

  if (provider === "github" && accessToken) {
    // Return a thin wrapper + the real GitHubConnector for syncGitHub to use directly.
    // This enables real creamy + delta fetches for GitHub (Nango token path).
    try {
      const gh = createGitHubConnector({ token: accessToken });
      return {
        ...base,
        // High-level names expected by sync adapters (and direct)
        listRepos: (p?: any) => gh.listRepos(p),
        getRepos: (p?: any) => gh.listRepos(p),
        listIssues: (owner?: string, repo?: string, p?: any) => {
          if (owner && repo) return gh.listIssues(owner, repo, p);
          // Fallback for no-arg callers: sample top repos
          return (async () => {
            const rs = await gh.listRepos({ per_page: 5 });
            const out: any[] = [];
            for (const r of (rs || []).slice(0, 3)) {
              const full = r.full_name;
              if (!full) continue;
              const [o, n] = full.split("/");
              if (o && n) {
                try {
                  out.push(...(await gh.listIssues(o, n, { per_page: 5, state: "all" })));
                } catch {}
              }
            }
            return out;
          })();
        },
        getIssues: (o?: string, r?: string, p?: any) => (base as any).listIssues(o, r, p),
        listPullRequests: (owner?: string, repo?: string, p?: any) => {
          if (owner && repo) return gh.listPullRequests(owner, repo, p);
          return (async () => {
            const rs = await gh.listRepos({ per_page: 5 });
            const out: any[] = [];
            for (const r of (rs || []).slice(0, 3)) {
              const full = r.full_name;
              if (!full) continue;
              const [o, n] = full.split("/");
              if (o && n) {
                try {
                  out.push(...(await gh.listPullRequests(o, n, { per_page: 5, state: "all" })));
                } catch {}
              }
            }
            return out;
          })();
        },
        getPullRequests: (o?: string, r?: string, p?: any) =>
          (base as any).listPullRequests(o, r, p),
        listCommits: (owner?: string, repo?: string, p?: any) => {
          if (owner && repo) return gh.listCommits(owner, repo, p);
          return (async () => {
            const rs = await gh.listRepos({ per_page: 3 });
            const out: any[] = [];
            for (const r of (rs || []).slice(0, 2)) {
              const full = r.full_name;
              if (!full) continue;
              const [o, n] = full.split("/");
              if (o && n) {
                try {
                  out.push(...(await gh.listCommits(o, n, { per_page: 5 })));
                } catch {}
              }
            }
            return out;
          })();
        },
        getCommits: () => (base as any).listCommits(),
      };
    } catch (e) {
      // fallthrough to base token; syncGitHub will also try to construct
    }
  }

  // Google Sheets methods (existing)
  base.listSpreadsheets = accessToken
    ? async (params: any) => {
        const url = new URL("https://www.googleapis.com/drive/v3/files");
        url.searchParams.set("q", "mimeType = 'application/vnd.google-apps.spreadsheet'");
        url.searchParams.set("pageSize", String(params?.pageSize || 50));
        if (params?.pageToken) url.searchParams.set("pageToken", params.pageToken);
        url.searchParams.set("orderBy", "modifiedTime desc");
        url.searchParams.set(
          "fields",
          "nextPageToken,files(id,name,createdTime,modifiedTime,owners,webViewLink,shared)"
        );
        url.searchParams.set("supportsAllDrives", "true");
        url.searchParams.set("includeItemsFromAllDrives", "true");
        const resp = await fetch(url.toString(), {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (!resp.ok) throw new Error(`Drive API ${resp.status}: ${await resp.text()}`);
        const data: any = await resp.json();
        return { files: data.files || [], nextPageToken: data.nextPageToken };
      }
    : undefined;
  base.getSpreadsheet = accessToken
    ? async (spreadsheetId: string) => {
        const url = new URL(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}`);
        url.searchParams.set("fields", "spreadsheetId,properties,sheets.properties,spreadsheetUrl");
        const resp = await fetch(url.toString(), {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (!resp.ok) throw new Error(`Sheets API ${resp.status}: ${await resp.text()}`);
        return resp.json();
      }
    : undefined;
  // Google Drive methods
  base.getFiles = accessToken
    ? async (params: any) => {
        const url = new URL("https://www.googleapis.com/drive/v3/files");
        url.searchParams.set("pageSize", String(params?.pageSize || 100));
        url.searchParams.set(
          "fields",
          "nextPageToken,files(id,name,mimeType,createdTime,modifiedTime,size,webViewLink,shared,owners)"
        );
        url.searchParams.set("supportsAllDrives", "true");
        url.searchParams.set("includeItemsFromAllDrives", "true");
        const resp = await fetch(url.toString(), {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (!resp.ok) throw new Error(`Drive API ${resp.status}: ${await resp.text()}`);
        return resp.json();
      }
    : undefined;

  return base;
}

// ───────────────────────────────────────────────────────────────────────
// Worker Export
// ───────────────────────────────────────────────────────────────────────

const worker = {
  async fetch(request: Request, env: LoaderEnv, ctx?: ExecutionContext): Promise<Response> {
    return await app.fetch(request, env, ctx);
  },

  async scheduled(_event: ScheduledEvent, env: LoaderEnv, _ctx: ExecutionContext): Promise<void> {
    await handleScheduled(env);
  },
};

export default worker;
