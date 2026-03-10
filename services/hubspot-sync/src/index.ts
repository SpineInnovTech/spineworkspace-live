/**
 * HubSpot Sync Service (P1 Real Data Flow)
 * 
 * Cloudflare Worker that syncs HubSpot CRM data to Spine SSOT
 * Supports Customer Success and RevOps work modules with real data
 * 
 * Data Flow: HubSpot API → Normalize → Spine → Work Modules
 */

import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { HubSpotConnector, HubSpotConfig } from '@integratewise/connectors';
import { SpineEmitter } from '@integratewise/connectors';

type Bindings = {
  HUBSPOT_ACCESS_TOKEN: string;
  SPINE_API_URL: string;
  SPINE_API_KEY: string;
  SYNC_QUEUE: Queue;
  CONNECTOR_STATUS: KVNamespace;
};

interface SyncJob {
  tenantId: string;
  connectorId: string;
  entities: Array<'contacts' | 'companies' | 'deals'>;
  since?: string; // ISO timestamp for incremental sync
}

const app = new Hono<{ Bindings: Bindings }>();

app.use('*', cors());

// Health check endpoint
app.get('/health', (c) => {
  return c.json({
    status: 'ok',
    service: 'hubspot-sync',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// Manual sync trigger endpoint
app.post('/api/sync/:tenantId', async (c) => {
  const tenantId = c.req.param('tenantId');
  const { entities = ['contacts', 'companies', 'deals'] } = await c.req.json() as { entities?: Array<'contacts' | 'companies' | 'deals'> };

  if (!tenantId) {
    return c.json({ error: 'tenantId is required' }, 400);
  }

  // Queue sync job
  const syncJob: SyncJob = {
    tenantId,
    connectorId: 'hubspot',
    entities,
    since: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // Last 24 hours
  };

  await c.env.SYNC_QUEUE.send(syncJob);

  // Update connector status
  await c.env.CONNECTOR_STATUS.put(
    `connector:${tenantId}:hubspot`,
    JSON.stringify({
      status: 'syncing',
      lastSyncStarted: new Date().toISOString(),
      requestedEntities: entities,
    }),
    { expirationTtl: 3600 } // 1 hour TTL
  );

  return c.json({
    message: 'Sync job queued',
    tenantId,
    entities,
    jobId: crypto.randomUUID(),
  });
});

// Connector status endpoint for UI
app.get('/api/status/:tenantId', async (c) => {
  const tenantId = c.req.param('tenantId');
  const connectorStatus = await c.env.CONNECTOR_STATUS.get(`connector:${tenantId}:hubspot`);
  
  if (!connectorStatus) {
    return c.json({
      connectorId: 'hubspot',
      status: 'not_configured',
      message: 'HubSpot connector not configured for this tenant',
    });
  }

  return c.json({
    connectorId: 'hubspot',
    ...JSON.parse(connectorStatus),
  });
});

// Queue consumer for actual sync work
app.queue('sync-queue', async (batch, env: Bindings) => {
  for (const message of batch.messages) {
    const job = message.body as SyncJob;
    
    try {
      await processSyncJob(job, env);
      message.ack();
    } catch (error) {
      console.error(`[HubSpot Sync] Job failed for tenant ${job.tenantId}:`, error);
      
      // Update connector status with error
      await env.CONNECTOR_STATUS.put(
        `connector:${job.tenantId}:hubspot`,
        JSON.stringify({
          status: 'error',
          lastSyncCompleted: new Date().toISOString(),
          error: error instanceof Error ? error.message : 'Unknown error',
          entitiesSynced: 0,
        }),
        { expirationTtl: 3600 }
      );
      
      message.retry();
    }
  }
});

async function processSyncJob(job: SyncJob, env: Bindings): Promise<void> {
  const config: HubSpotConfig = {
    id: 'hubspot',
    tenantId: job.tenantId,
    accessToken: env.HUBSPOT_ACCESS_TOKEN,
  };

  const hubspot = new HubSpotConnector(config);
  const spineEmitter = new SpineEmitter(env.SPINE_API_URL, env.SPINE_API_KEY);
  
  let totalSynced = 0;

  // Test connection first
  const connectionOk = await hubspot.testConnection();
  if (!connectionOk) {
    throw new Error('HubSpot connection failed - check access token');
  }

  // Sync each requested entity type
  for (const entityType of job.entities) {
    let synced = 0;

    switch (entityType) {
      case 'contacts':
        synced = await syncContacts(hubspot, spineEmitter, job.tenantId);
        break;
      case 'companies':
        synced = await syncCompanies(hubspot, spineEmitter, job.tenantId);
        break;
      case 'deals':
        synced = await syncDeals(hubspot, spineEmitter, job.tenantId);
        break;
    }

    totalSynced += synced;
    console.log(`[HubSpot Sync] Synced ${synced} ${entityType} for tenant ${job.tenantId}`);
  }

  // Update connector status with success
  await env.CONNECTOR_STATUS.put(
    `connector:${job.tenantId}:hubspot`,
    JSON.stringify({
      status: 'healthy',
      lastSyncCompleted: new Date().toISOString(),
      entitiesSynced: totalSynced,
      syncedEntities: job.entities,
      nextSyncDue: new Date(Date.now() + 60 * 60 * 1000).toISOString(), // 1 hour from now
    }),
    { expirationTtl: 7200 } // 2 hours TTL
  );
}

async function syncContacts(
  hubspot: HubSpotConnector, 
  spineEmitter: SpineEmitter, 
  tenantId: string
): Promise<number> {
  let synced = 0;
  let after: string | undefined;

  do {
    const response = await hubspot.getContacts(100, after);
    const contacts = response?.results || [];

    for (const contact of contacts) {
      // Normalize HubSpot contact to Spine entity format
      const normalizedContact = {
        entity_type: 'contact',
        name: `${contact.properties?.firstname || ''} ${contact.properties?.lastname || ''}`.trim() || 'Unknown',
        source: 'hubspot',
        source_id: contact.id,
        data: {
          email: contact.properties?.email,
          phone: contact.properties?.phone,
          company: contact.properties?.company,
          lifecycle_stage: contact.properties?.lifecyclestage,
          lead_status: contact.properties?.hs_lead_status,
          created_date: contact.properties?.createdate,
          last_modified: contact.properties?.lastmodifieddate,
          // Customer Success specific fields
          health_score: contact.properties?.health_score || null,
          last_activity: contact.properties?.notes_last_contacted,
          engagement_score: contact.properties?.hubspotscore,
          // Mobile optimization: Keep data structure flat for fast queries
          _hubspot_url: `https://app.hubspot.com/contacts/${contact.id}`,
          _sync_timestamp: new Date().toISOString(),
        },
      };

      // Emit to Spine SSOT
      await spineEmitter.emit(
        tenantId,
        'hubspot',
        'contact.synced',
        normalizedContact,
        { 
          batch_id: crypto.randomUUID(),
          entity_count: contacts.length 
        }
      );

      synced++;
    }

    after = response?.paging?.next?.after;
  } while (after);

  return synced;
}

async function syncCompanies(
  hubspot: HubSpotConnector, 
  spineEmitter: SpineEmitter, 
  tenantId: string
): Promise<number> {
  let synced = 0;
  let after: string | undefined;

  do {
    const response = await hubspot.getCompanies(100, after);
    const companies = response?.results || [];

    for (const company of companies) {
      const normalizedCompany = {
        entity_type: 'company',
        name: company.properties?.name || 'Unknown Company',
        source: 'hubspot',
        source_id: company.id,
        data: {
          domain: company.properties?.domain,
          industry: company.properties?.industry,
          annual_revenue: company.properties?.annualrevenue ? parseInt(company.properties.annualrevenue) : null,
          employee_count: company.properties?.numberofemployees ? parseInt(company.properties.numberofemployees) : null,
          lifecycle_stage: company.properties?.lifecyclestage,
          created_date: company.properties?.createdate,
          // Customer Success specific fields  
          health_score: company.properties?.health_score || null,
          renewal_date: company.properties?.renewal_date,
          arr: company.properties?.arr ? parseFloat(company.properties.arr) : null,
          expansion_opportunity: company.properties?.expansion_opportunity || null,
          // Mobile optimization
          _hubspot_url: `https://app.hubspot.com/companies/${company.id}`,
          _sync_timestamp: new Date().toISOString(),
        },
      };

      await spineEmitter.emit(
        tenantId,
        'hubspot',
        'company.synced',
        normalizedCompany,
        { 
          batch_id: crypto.randomUUID(),
          entity_count: companies.length 
        }
      );

      synced++;
    }

    after = response?.paging?.next?.after;
  } while (after);

  return synced;
}

async function syncDeals(
  hubspot: HubSpotConnector, 
  spineEmitter: SpineEmitter, 
  tenantId: string
): Promise<number> {
  let synced = 0;
  let after: string | undefined;

  do {
    const response = await hubspot.getDeals(100, after);
    const deals = response?.results || [];

    for (const deal of deals) {
      const normalizedDeal = {
        entity_type: 'deal',
        name: deal.properties?.dealname || 'Untitled Deal',
        source: 'hubspot',
        source_id: deal.id,
        data: {
          amount: deal.properties?.amount ? parseFloat(deal.properties.amount) : null,
          stage: deal.properties?.dealstage,
          pipeline: deal.properties?.pipeline,
          probability: deal.properties?.probability ? parseFloat(deal.properties.probability) : null,
          close_date: deal.properties?.closedate,
          created_date: deal.properties?.createdate,
          owner: deal.properties?.hubspot_owner_id,
          // RevOps specific fields
          deal_type: deal.properties?.deal_type,
          lead_source: deal.properties?.hs_analytics_source,
          days_to_close: deal.properties?.days_to_close,
          // Mobile optimization
          _hubspot_url: `https://app.hubspot.com/deals/${deal.id}`,
          _sync_timestamp: new Date().toISOString(),
        },
      };

      await spineEmitter.emit(
        tenantId,
        'hubspot',
        'deal.synced',
        normalizedDeal,
        { 
          batch_id: crypto.randomUUID(),
          entity_count: deals.length 
        }
      );

      synced++;
    }

    after = response?.paging?.next?.after;
  } while (after);

  return synced;
}

// Scheduled sync (cron trigger)
app.get('/cron/sync-all', async (c) => {
  // This would be called by Cloudflare Cron Triggers
  // For now, just return status - real implementation would queue jobs for all active tenants
  return c.json({
    message: 'Scheduled sync triggered',
    timestamp: new Date().toISOString(),
    note: 'Real implementation would queue sync jobs for all active tenants',
  });
});

export default app;