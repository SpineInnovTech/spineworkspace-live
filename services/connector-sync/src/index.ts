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

import { Hono } from 'hono';
import { cors } from 'hono/cors';

type Bindings = {
  SYNC_QUEUE: Queue;
  PIPELINE_QUEUE: Queue;
  CONNECTOR_STATUS: KVNamespace;
  CONNECTOR: Fetcher;
  PIPELINE: Fetcher;
  ENVIRONMENT: string;
};

type ProviderType =
  | 'hubspot' | 'salesforce' | 'pipedrive'
  | 'stripe' | 'chargebee'
  | 'github' | 'gitlab' | 'linear' | 'jira'
  | 'gmail' | 'outlook' | 'intercom'
  | 'slack' | 'notion' | 'zendesk';

type SyncPhase = 'creamy' | 'needed';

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
  status: 'healthy' | 'syncing' | 'error' | 'not_configured' | 'needs_reauth';
  lastSyncStarted?: string;
  lastSyncCompleted?: string;
  last_creamy_at?: string;
  entitiesSynced?: number;
  error?: string;
  nextSyncDue?: string;
}

const PROVIDER_ENTITY_MAP: Record<ProviderType, string[]> = {
  hubspot: ['contacts', 'companies', 'deals'],
  salesforce: ['contacts', 'accounts', 'opportunities'],
  pipedrive: ['persons', 'organizations', 'deals'],
  stripe: ['customers', 'subscriptions', 'invoices', 'charges'],
  chargebee: ['customers', 'subscriptions', 'invoices'],
  github: ['repositories', 'issues', 'pull_requests'],
  gitlab: ['projects', 'issues', 'merge_requests'],
  linear: ['issues', 'projects', 'teams'],
  jira: ['issues', 'projects', 'sprints'],
  gmail: ['messages', 'threads'],
  outlook: ['messages', 'events'],
  intercom: ['contacts', 'conversations'],
  slack: ['channels', 'messages'],
  notion: ['pages', 'databases'],
  zendesk: ['tickets', 'users', 'organizations'],
};

const app = new Hono<{ Bindings: Bindings }>();

app.use('*', cors());

app.get('/health', (c) => {
  return c.json({
    status: 'ok',
    service: 'connector-sync',
    supported_providers: Object.keys(PROVIDER_ENTITY_MAP),
    timestamp: new Date().toISOString(),
  });
});

// Trigger sync for a specific tenant/provider. Initial load: phase 'creamy' then 'needed'. Delta: no phase, since = lastSyncCompleted.
app.post('/api/sync/:tenantId', async (c) => {
  const tenantId = c.req.param('tenantId');

  let body: any;
  try {
    body = await c.req.json();
  } catch {
    body = {};
  }

  const provider = (body.provider || 'hubspot') as ProviderType;
  const entities = body.entities || PROVIDER_ENTITY_MAP[provider] || [];
  const fullSync = body.fullSync || false;
  const phase = body.phase as SyncPhase | undefined; // 'creamy' | 'needed' for initial; omit for delta
  const cursor = body.cursor as string | undefined;
  const limit = body.limit as number | undefined;

  if (!PROVIDER_ENTITY_MAP[provider]) {
    return c.json({ error: `Unsupported provider: ${provider}` }, 400);
  }

  // Delta: use lastSyncCompleted as since when available so we only fetch changes since last run.
  let since: string | undefined;
  if (phase) {
    since = undefined; // initial load (creamy/needed) does not use since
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
    status: 'syncing',
    lastSyncStarted: new Date().toISOString(),
  });

  return c.json({
    message: 'Sync job queued',
    tenantId,
    provider,
    entities,
    phase: phase ?? 'delta',
    since,
    fullSync,
    jobId: crypto.randomUUID(),
  });
});

// Get sync status for all providers of a tenant
app.get('/api/status/:tenantId', async (c) => {
  const tenantId = c.req.param('tenantId');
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
app.get('/api/status/:tenantId/:provider', async (c) => {
  const tenantId = c.req.param('tenantId');
  const provider = c.req.param('provider') as ProviderType;
  const raw = await c.env.CONNECTOR_STATUS.get(`sync:${tenantId}:${provider}`);

  if (!raw) {
    return c.json({
      provider,
      status: 'not_configured',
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

  // Step 1: Fetch data from the connector service (which wraps the provider API)
  let totalSynced = 0;

  for (const entityType of entities) {
    try {
      const res = await env.CONNECTOR.fetch(
        new Request(`http://connector/api/v1/connector/sync/${provider}/${entityType}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-tenant-id': tenantId,
          },
          body: JSON.stringify({
            phase: job.phase,
            since: job.since,
            full_sync: job.fullSync || false,
            cursor: job.cursor,
            limit: job.limit,
          }),
        }),
      );

      if (res.ok) {
        const data = (await res.json()) as { synced?: number; entities?: any[] };
        const synced = data.synced || data.entities?.length || 0;
        totalSynced += synced;

        // Step 2: Send normalized entities to pipeline queue for 8-stage processing
        if (data.entities && data.entities.length > 0) {
          for (const entity of data.entities) {
            await env.PIPELINE_QUEUE.send({
              tenant_id: tenantId,
              source: provider,
              entity_type: entityType,
              data: entity,
              correlation_id: crypto.randomUUID(),
            });
          }
        }

        console.log(`[ConnectorSync] ${provider}/${entityType}: ${synced} entities for tenant ${tenantId}`);
      } else {
        const errText = await res.text().catch(() => 'Unknown error');
        console.error(`[ConnectorSync] ${provider}/${entityType} failed: ${res.status} ${errText}`);

        if (res.status === 401 || res.status === 403) {
          await updateStatus(env.CONNECTOR_STATUS, tenantId, provider, {
            provider,
            status: 'needs_reauth',
            error: 'Authentication expired or revoked',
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
    status: 'healthy',
    lastSyncCompleted: now,
    ...(job.phase === 'creamy' ? { last_creamy_at: now } : {}),
    entitiesSynced: totalSynced,
    nextSyncDue,
  });
}

// ---------------------------------------------------------------------------
// Scheduled handler — sync all active connectors
// ---------------------------------------------------------------------------

async function handleScheduled(env: Bindings): Promise<void> {
  console.log('[ConnectorSync] Cron triggered — syncing all active connectors');

  // List all connector status keys to find active tenants/providers
  const list = await env.CONNECTOR_STATUS.list({ prefix: 'sync:' });

  for (const key of list.keys) {
    const raw = await env.CONNECTOR_STATUS.get(key.name);
    if (!raw) continue;

    const status: ConnectorStatus = JSON.parse(raw);
    if (status.status === 'needs_reauth' || status.status === 'not_configured') continue;

    // Extract tenantId and provider from key: "sync:{tenantId}:{provider}"
    const parts = key.name.split(':');
    if (parts.length < 3) continue;

    const tenantId = parts[1];
    const provider = parts[2] as ProviderType;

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
  status: ConnectorStatus,
): Promise<void> {
  await kv.put(`sync:${tenantId}:${provider}`, JSON.stringify(status), {
    expirationTtl: 86400,
  });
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
          status: 'error',
          lastSyncCompleted: new Date().toISOString(),
          error: error.message,
          entitiesSynced: 0,
        });
        message.retry();
      }
    }
  },
};
