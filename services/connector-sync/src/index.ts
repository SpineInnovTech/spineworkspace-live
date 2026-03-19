/**
 * Universal Connector Sync Service
 *
 * Scheduled + on-demand sync for ALL connector providers:
 *   HubSpot, Salesforce, Stripe, GitHub, Gmail, Outlook, Intercom, etc.
 *
 * Data Flow: Provider API → Normalize → Pipeline Queue → 8-stage pipeline → Spine
 *
 * Routes:
 *   GET  /health                     — Health check
 *   POST /api/sync/:tenantId         — Trigger sync for a tenant/provider
 *   GET  /api/status/:tenantId       — Connector sync status
 *   GET  /api/status/:tenantId/:provider — Provider-specific status
 *   Cron: every 6 hours              — Sync all active connectors
 *   Queue: connector-sync            — Process sync jobs
 */

import { Hono } from "hono";
import { cors } from "hono/cors";

type Bindings = {
  SYNC_QUEUE: Queue;
  PIPELINE_QUEUE: Queue;
  CONNECTOR_STATUS: KVNamespace;
  CONNECTOR: Fetcher;
  PIPELINE: Fetcher;
  ENVIRONMENT: string;
  FULL_SYNC_DELAY_DAYS?: string;
};

type ProviderType =
  | "hubspot"
  | "salesforce"
  | "stripe"
  | "quickbooks"
  | "chargebee"
  | "github"
  | "google-analytics"
  | "mixpanel"
  | "linear"
  | "jira"
  | "pipedrive"
  | "freshsales"
  | "close"
  | "gmail"
  | "outlook"
  | "intercom"
  | "slack"
  | "notion"
  | "zendesk"
  | "tableau"
  | "google-drive"
  // CS/Support connectors
  | "zoho-crm"
  | "freshdesk"
  | "front"
  | "helpscout"
  | "kustomer"
  | "whatsapp-business";

type SyncPhase = "creamy" | "full";

interface SyncJob {
  tenantId: string;
  provider: ProviderType;
  connectorId: string;
  entities?: string[];
  phase?: SyncPhase;
  since?: string;
  fullSync?: boolean;
  cursor?: string;
  limit?: number;
}

interface ConnectorStatus {
  provider: ProviderType;
  status: "healthy" | "syncing" | "error" | "not_configured" | "needs_reauth";
  lastSyncStarted?: string;
  lastSyncCompleted?: string;
  last_creamy_at?: string;
  last_full_sync_at?: string;
  entitiesSynced?: number;
  error?: string;
  nextSyncDue?: string;
  entity_cursors?: Record<string, string>;
  last_full_entity?: string;
  last_full_entity_cursor?: string;
}

const DEFAULT_FULL_SYNC_DELAY_DAYS = 3;

function normalizeSyncPhase(value?: string): SyncPhase | undefined {
  if (!value) return undefined;
  const normalized = value.toLowerCase();
  if (normalized === "creamy") return "creamy";
  if (normalized === "full" || normalized === "needed") return "full";
  return undefined;
}

function getFullSyncDelayMs(env: Bindings): number {
  const days = Number(env.FULL_SYNC_DELAY_DAYS || DEFAULT_FULL_SYNC_DELAY_DAYS);
  const safeDays = Number.isFinite(days) && days > 0 ? days : DEFAULT_FULL_SYNC_DELAY_DAYS;
  return safeDays * 24 * 60 * 60 * 1000;
}

const PROVIDER_ENTITY_MAP: Record<ProviderType, string[]> = {
  hubspot: ["contact", "account", "deal"],
  salesforce: ["contact", "account", "opportunity", "renewal"],
  stripe: ["account", "subscription", "invoice"],
  quickbooks: ["account", "invoice"],
  chargebee: ["account", "subscription", "invoice"],
  github: ["project", "ticket"],
  "google-analytics": ["interaction_event"],
  mixpanel: ["interaction_event"],
  linear: ["ticket"],
  jira: ["ticket"],
  pipedrive: ["contact", "account", "deal"],
  freshsales: ["contact", "account", "deal"],
  close: ["contact", "account", "deal"],
  gmail: ["interaction_event"],
  outlook: ["interaction_event"],
  intercom: ["contact"],
  slack: ["audience"],
  notion: ["file"],
  zendesk: ["ticket"],
  tableau: ["platform_health_metric", "value_stream"],
  "google-drive": ["file"],
  // CS/Support connectors
  "zoho-crm": ["account", "contact", "deal", "lead"],
  freshdesk: ["ticket", "contact", "account"],
  front: ["ticket", "interaction_event"],
  helpscout: ["ticket", "contact"],
  kustomer: ["ticket", "contact", "engagement"],
  "whatsapp-business": ["interaction_event", "contact"],
};

const app = new Hono<{ Bindings: Bindings }>();

app.use("*", cors());

app.get("/health", (c) => {
  return c.json({
    status: "ok",
    service: "connector-sync",
    supported_providers: Object.keys(PROVIDER_ENTITY_MAP),
    timestamp: new Date().toISOString(),
  });
});

// Trigger sync for a specific tenant/provider. Initial load: phase 'creamy' then 'needed'. Delta: no phase, since = lastSyncCompleted.
app.post("/api/sync/:tenantId", async (c) => {
  const tenantId = c.req.param("tenantId");

  let body: any;
  try {
    body = await c.req.json();
  } catch {
    body = {};
  }

  const provider = (body.provider || "hubspot") as ProviderType;
  const entities = body.entities || PROVIDER_ENTITY_MAP[provider] || [];
  const phase = normalizeSyncPhase(body.phase); // 'creamy' immediately after connect, 'full' later
  const fullSync = body.fullSync || phase === "full";
  const cursor = body.cursor as string | undefined;
  const limit = body.limit as number | undefined;

  if (!PROVIDER_ENTITY_MAP[provider]) {
    return c.json({ error: `Unsupported provider: ${provider}` }, 400);
  }

  // Delta: use lastSyncCompleted as since when available so we only fetch changes since last run.
  let since: string | undefined;
  if (phase) {
    since = undefined; // initial load (creamy/full) does not use since
  } else if (fullSync) {
    since = undefined;
  } else {
    const statusRaw = await c.env.CONNECTOR_STATUS.get(`sync:${tenantId}:${provider}`);
    const status = statusRaw ? (JSON.parse(statusRaw) as ConnectorStatus) : null;
    since = status?.lastSyncCompleted ?? new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  }

  const syncJob: SyncJob = {
    tenantId,
    provider,
    connectorId: `${provider}-${tenantId}`,
    entities,
    phase,
    since,
    fullSync,
    cursor,
    limit,
  };

  await c.env.SYNC_QUEUE.send(syncJob);

  await updateStatus(c.env.CONNECTOR_STATUS, tenantId, provider, {
    provider,
    status: "syncing",
    lastSyncStarted: new Date().toISOString(),
  });

  return c.json({
    message: "Sync job queued",
    tenantId,
    provider,
    entities,
    phase: phase ?? "delta",
    since,
    fullSync,
    jobId: crypto.randomUUID(),
  });
});

// Get sync status for all providers of a tenant
app.get("/api/status/:tenantId", async (c) => {
  const tenantId = c.req.param("tenantId");
  const statuses: Record<string, ConnectorStatus> = {};

  for (const provider of Object.keys(PROVIDER_ENTITY_MAP) as ProviderType[]) {
    const raw = await c.env.CONNECTOR_STATUS.get(`sync:${tenantId}:${provider}`);
    if (raw) {
      statuses[provider] = JSON.parse(raw);
    }
  }

  return c.json({ tenantId, connectors: statuses });
});

// Get status for a specific provider
app.get("/api/status/:tenantId/:provider", async (c) => {
  const tenantId = c.req.param("tenantId");
  const provider = c.req.param("provider") as ProviderType;
  const raw = await c.env.CONNECTOR_STATUS.get(`sync:${tenantId}:${provider}`);

  if (!raw) {
    return c.json({
      provider,
      status: "not_configured",
      message: `${provider} connector not configured for this tenant`,
    });
  }

  return c.json(JSON.parse(raw));
});

// ---------------------------------------------------------------------------
// Queue consumer — processes sync jobs for any provider
// ---------------------------------------------------------------------------

async function processSyncJob(job: SyncJob, env: Bindings): Promise<void> {
  const { tenantId, provider, entities = [] } = job;
  const existingStatus = await getStatus(env.CONNECTOR_STATUS, tenantId, provider);
  const entityCursors = { ...(existingStatus?.entity_cursors || {}) };

  // Step 1: Fetch data from the connector service (which wraps the provider API)
  let totalSynced = 0;
  let lastFullEntity = existingStatus?.last_full_entity;
  let lastFullEntityCursor = existingStatus?.last_full_entity_cursor;

  for (const entityType of entities) {
    try {
      const entityCursor =
        job.cursor ||
        (Object.prototype.hasOwnProperty.call(entityCursors, entityType)
          ? entityCursors[entityType]
          : undefined);
      const res = await env.CONNECTOR.fetch(
        new Request(`http://connector/api/v1/connector/sync/${provider}/${entityType}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-tenant-id": tenantId,
          },
          body: JSON.stringify({
            ...(job.phase === "creamy" ? { phase: "creamy" } : {}),
            since: job.since,
            full_sync: job.fullSync || job.phase === "full",
            cursor: entityCursor,
            limit: job.limit,
          }),
        })
      );

      if (res.ok) {
        const data = (await res.json()) as {
          synced?: number;
          entities?: any[];
          next_cursor?: string;
        };
        const synced = data.synced || data.entities?.length || 0;
        totalSynced += synced;
        const nextCursor = data.next_cursor;
        if (nextCursor) {
          entityCursors[entityType] = nextCursor;
          lastFullEntity = entityType;
          lastFullEntityCursor = nextCursor;

          if (job.phase === "full" || job.fullSync) {
            await env.SYNC_QUEUE.send({
              ...job,
              entities: [entityType],
              phase: "full",
              fullSync: true,
              since: undefined,
              cursor: nextCursor,
            });
          }
        } else if (job.phase === "full" || job.fullSync) {
          delete entityCursors[entityType];
          if (lastFullEntity === entityType) {
            lastFullEntity = undefined;
            lastFullEntityCursor = undefined;
          }
        }
        // NOTE: The Connector service (/api/v1/connector/sync/*) already enqueues records
        // into PIPELINE_QUEUE as part of the sync contract. This worker is responsible for
        // orchestration + status only, to avoid duplicate writes.

        console.log(
          `[ConnectorSync] ${provider}/${entityType}: ${synced} entities for tenant ${tenantId}`
        );
      } else {
        const errText = await res.text().catch(() => "Unknown error");
        console.error(`[ConnectorSync] ${provider}/${entityType} failed: ${res.status} ${errText}`);

        if (res.status === 401 || res.status === 403) {
          await updateStatus(env.CONNECTOR_STATUS, tenantId, provider, {
            provider,
            status: "needs_reauth",
            error: "Authentication expired or revoked",
            lastSyncCompleted: new Date().toISOString(),
          });
          return;
        }
      }
    } catch (err: any) {
      console.error(`[ConnectorSync] ${provider}/${entityType} error: ${err.message}`);
    }
  }

  const now = new Date().toISOString();
  const nextSyncDue = new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString();
  await updateStatus(env.CONNECTOR_STATUS, tenantId, provider, {
    provider,
    status: "healthy",
    lastSyncCompleted: now,
    ...(job.phase === "creamy" ? { last_creamy_at: now } : {}),
    ...(job.phase === "full" || job.fullSync ? { last_full_sync_at: now } : {}),
    entitiesSynced: totalSynced,
    nextSyncDue,
    entity_cursors: entityCursors,
    last_full_entity: lastFullEntity,
    last_full_entity_cursor: lastFullEntityCursor,
  });
}

// ---------------------------------------------------------------------------
// Scheduled handler — sync all active connectors
// ---------------------------------------------------------------------------

async function handleScheduled(env: Bindings): Promise<void> {
  console.log("[ConnectorSync] Cron triggered — syncing all active connectors");
  const fullSyncDelayMs = getFullSyncDelayMs(env);

  // List all connector status keys to find active tenants/providers
  const list = await env.CONNECTOR_STATUS.list({ prefix: "sync:" });

  for (const key of list.keys) {
    const raw = await env.CONNECTOR_STATUS.get(key.name);
    if (!raw) continue;

    const status: ConnectorStatus = JSON.parse(raw);
    if (status.status === "needs_reauth" || status.status === "not_configured") continue;

    // Extract tenantId and provider from key: "sync:{tenantId}:{provider}"
    const parts = key.name.split(":");
    if (parts.length < 3) continue;

    const tenantId = parts[1];
    const provider = parts[2] as ProviderType;

    const creamyAt = status.last_creamy_at ? Date.parse(status.last_creamy_at) : Number.NaN;
    const fullSyncDue =
      Number.isFinite(creamyAt) &&
      !status.last_full_sync_at &&
      Date.now() - creamyAt >= fullSyncDelayMs;

    if (fullSyncDue) {
      const job: SyncJob = {
        tenantId,
        provider,
        connectorId: `${provider}-${tenantId}`,
        entities: PROVIDER_ENTITY_MAP[provider],
        phase: "full",
        fullSync: true,
      };

      await env.SYNC_QUEUE.send(job);
      console.log(`[ConnectorSync] Queued delayed full sync: ${provider} for tenant ${tenantId}`);
      continue;
    }

    // Delta only: use lastSyncCompleted so we only fetch changes since last run; fallback to 6h ago.
    const since =
      status.lastSyncCompleted ?? new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString();

    const job: SyncJob = {
      tenantId,
      provider,
      connectorId: `${provider}-${tenantId}`,
      entities: PROVIDER_ENTITY_MAP[provider],
      since,
    };

    await env.SYNC_QUEUE.send(job);
    console.log(`[ConnectorSync] Queued sync: ${provider} for tenant ${tenantId}`);
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

async function updateStatus(
  kv: KVNamespace,
  tenantId: string,
  provider: ProviderType,
  status: ConnectorStatus
): Promise<void> {
  const existing = await getStatus(kv, tenantId, provider);
  const merged = {
    ...(existing || {}),
    ...status,
    entity_cursors: status.entity_cursors ?? existing?.entity_cursors,
    last_full_entity: status.last_full_entity ?? existing?.last_full_entity,
    last_full_entity_cursor: status.last_full_entity_cursor ?? existing?.last_full_entity_cursor,
  } as ConnectorStatus;

  if (merged.entity_cursors && Object.keys(merged.entity_cursors).length === 0) {
    delete merged.entity_cursors;
  }
  if (!merged.last_full_entity) {
    delete merged.last_full_entity;
  }
  if (!merged.last_full_entity_cursor) {
    delete merged.last_full_entity_cursor;
  }

  await kv.put(`sync:${tenantId}:${provider}`, JSON.stringify(merged), {
    expirationTtl: 86400,
  });
}

async function getStatus(
  kv: KVNamespace,
  tenantId: string,
  provider: ProviderType
): Promise<ConnectorStatus | null> {
  const raw = await kv.get(`sync:${tenantId}:${provider}`);
  return raw ? (JSON.parse(raw) as ConnectorStatus) : null;
}

// ---------------------------------------------------------------------------
// Export
// ---------------------------------------------------------------------------

export default {
  fetch: app.fetch,

  async scheduled(event: ScheduledEvent, env: Bindings): Promise<void> {
    await handleScheduled(env);
  },

  async queue(batch: MessageBatch<SyncJob>, env: Bindings): Promise<void> {
    for (const message of batch.messages) {
      try {
        await processSyncJob(message.body, env);
        message.ack();
      } catch (error: any) {
        console.error(`[ConnectorSync] Job failed:`, error.message);
        const job = message.body;
        await updateStatus(env.CONNECTOR_STATUS, job.tenantId, job.provider, {
          provider: job.provider,
          status: "error",
          lastSyncCompleted: new Date().toISOString(),
          error: error.message,
          entitiesSynced: 0,
        });
        message.retry();
      }
    }
  },
};
