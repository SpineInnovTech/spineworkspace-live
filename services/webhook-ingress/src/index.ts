/**
 * Webhook Ingress Service - Real-time Connector Events
 * 
 * Architecture v3.6: Receives webhooks from external systems and broadcasts
 * real-time updates to connected clients via Stream Gateway.
 * 
 * Providers Supported:
 * - HubSpot (contact/deal/company changes)
 * - Salesforce (opportunity/account updates)
 * - Stripe (payment events)
 * - GitHub (push/pull_request/issue events)
 * 
 * Data Flow:
 * External System → Webhook POST → Verify → Process → Broadcast → UI
 */

import { Hono } from 'hono';
import { cors } from 'hono/cors';

interface Env {
  // Service bindings
  BFF: Fetcher;                    // Stream Gateway for real-time broadcasts
  CONNECTOR: Fetcher;              // Connector service for credential lookup
  
  // KV stores
  WEBHOOK_LOG: KVNamespace;        // Audit log of received webhooks
  WEBHOOK_SECRETS: KVNamespace;    // Per-tenant webhook secrets
  CONNECTOR_STATUS: KVNamespace;  // Connector status updates
  
  // Secrets
  HUBSPOT_WEBHOOK_SECRET?: string;
  SALESFORCE_WEBHOOK_SECRET?: string;
  STRIPE_WEBHOOK_SECRET?: string;
  GITHUB_WEBHOOK_SECRET?: string;
}

const app = new Hono<{ Bindings: Env }>();

app.use('*', cors());

// =============================================================================
// HEALTH & STATUS
// =============================================================================

app.get('/health', (c) => {
  return c.json({
    status: 'ok',
    service: 'webhook-ingress',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    supported_providers: ['hubspot', 'salesforce', 'stripe', 'github'],
  });
});

// =============================================================================
// HUBSPOT WEBHOOK HANDLER
// =============================================================================

/**
 * HubSpot webhook endpoint
 * Receives: contact.creation, contact.propertyChange, deal.creation, etc.
 * Docs: https://developers.hubspot.com/docs/api/webhooks
 */
app.post('/webhooks/hubspot', async (c) => {
  const startTime = Date.now();
  const body = await c.req.text();
  const signature = c.req.header('X-HubSpot-Signature') || 
                     c.req.header('X-HubSpot-Signature-v3');
  
  // Get tenant from request (HubSpot sends app ID, we map to tenant)
  const appId = c.req.query('appId');
  const tenantId = await resolveTenantFromAppId(appId, c.env);
  
  if (!tenantId) {
    return c.json({ error: 'Unknown app/tenant' }, 401);
  }
  
  // Verify signature if secret configured
  if (c.env.HUBSPOT_WEBHOOK_SECRET && signature) {
    const isValid = verifyHubSpotSignature(body, signature, c.env.HUBSPOT_WEBHOOK_SECRET);
    if (!isValid) {
      console.error('[HubSpot Webhook] Invalid signature');
      return c.json({ error: 'Invalid signature' }, 401);
    }
  }
  
  try {
    const events = JSON.parse(body);
    const results = [];
    
    for (const event of Array.isArray(events) ? events : [events]) {
      const result = await processHubSpotEvent(event, tenantId, c.env);
      results.push(result);
      
      // Broadcast real-time update
      await broadcastConnectorEvent({
        tenantId,
        eventType: `hubspot.${event.eventType}`,
        entityType: event.objectType,
        entityId: event.objectId,
        timestamp: event.occurredAt || new Date().toISOString(),
        payload: event,
      }, c.env);
    }
    
    // Log webhook
    await c.env.WEBHOOK_LOG.put(
      `webhook:${tenantId}:hubspot:${Date.now()}`,
      JSON.stringify({
        timestamp: new Date().toISOString(),
        provider: 'hubspot',
        tenantId,
        eventCount: results.length,
        processingTime: Date.now() - startTime,
      }),
      { expirationTtl: 86400 * 7 } // 7 days retention
    );
    
    return c.json({ 
      success: true, 
      processed: results.length,
      tenantId,
      processingTime: Date.now() - startTime,
    });
    
  } catch (error) {
    console.error('[HubSpot Webhook] Processing error:', error);
    return c.json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Processing failed'
    }, 500);
  }
});

// =============================================================================
// SALESFORCE WEBHOOK HANDLER (Platform Events)
// =============================================================================

app.post('/webhooks/salesforce', async (c) => {
  const startTime = Date.now();
  const body = await c.req.text();
  const signature = c.req.header('X-Salesforce-Signature');
  
  // Salesforce uses certificate-based auth, verify if needed
  // For now, rely on tenant mapping
  const tenantId = c.req.query('tenantId');
  
  if (!tenantId) {
    return c.json({ error: 'Missing tenantId' }, 400);
  }
  
  try {
    const event = JSON.parse(body);
    
    await processSalesforceEvent(event, tenantId, c.env);
    
    // Broadcast real-time update
    await broadcastConnectorEvent({
      tenantId,
      eventType: `salesforce.${event.event?.type}`,
      entityType: event.payload?.sobject?.attributes?.type,
      entityId: event.payload?.sobject?.Id,
      timestamp: event.event?.createdDate || new Date().toISOString(),
      payload: event.payload?.sobject,
    }, c.env);
    
    return c.json({ success: true, tenantId });
    
  } catch (error) {
    console.error('[Salesforce Webhook] Processing error:', error);
    return c.json({ error: 'Processing failed' }, 500);
  }
});

// =============================================================================
// STRIPE WEBHOOK HANDLER
// =============================================================================

app.post('/webhooks/stripe', async (c) => {
  const body = await c.req.text();
  const signature = c.req.header('Stripe-Signature');
  
  // Verify Stripe signature
  if (c.env.STRIPE_WEBHOOK_SECRET && signature) {
    const isValid = verifyStripeSignature(body, signature, c.env.STRIPE_WEBHOOK_SECRET);
    if (!isValid) {
      return c.json({ error: 'Invalid signature' }, 401);
    }
  }
  
  try {
    const event = JSON.parse(body);
    const tenantId = await resolveTenantFromCustomerId(event.data?.object?.customer, c.env);
    
    if (tenantId) {
      await broadcastConnectorEvent({
        tenantId,
        eventType: `stripe.${event.type}`,
        entityType: 'payment',
        timestamp: new Date().toISOString(),
        payload: event.data?.object,
      }, c.env);
    }
    
    return c.json({ received: true });
    
  } catch (error) {
    console.error('[Stripe Webhook] Error:', error);
    return c.json({ error: 'Processing failed' }, 500);
  }
});

// =============================================================================
// GITHUB WEBHOOK HANDLER
// =============================================================================

app.post('/webhooks/github', async (c) => {
  const body = await c.req.text();
  const signature = c.req.header('X-Hub-Signature-256');
  const eventType = c.req.header('X-GitHub-Event');
  
  // Verify signature
  if (c.env.GITHUB_WEBHOOK_SECRET && signature) {
    const isValid = verifyGitHubSignature(body, signature, c.env.GITHUB_WEBHOOK_SECRET);
    if (!isValid) {
      return c.json({ error: 'Invalid signature' }, 401);
    }
  }
  
  try {
    const payload = JSON.parse(body);
    const tenantId = c.req.query('tenantId'); // GitHub apps set this
    
    if (tenantId) {
      await broadcastConnectorEvent({
        tenantId,
        eventType: `github.${eventType}`,
        entityType: payload.pull_request ? 'pull_request' : payload.issue ? 'issue' : 'push',
        timestamp: new Date().toISOString(),
        payload,
      }, c.env);
    }
    
    return c.json({ success: true });
    
  } catch (error) {
    console.error('[GitHub Webhook] Error:', error);
    return c.json({ error: 'Processing failed' }, 500);
  }
});

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

async function resolveTenantFromAppId(appId: string | undefined, env: Env): Promise<string | null> {
  if (!appId) return null;
  
  // Look up tenant mapping in KV or CONNECTOR_STATUS
  const mapping = await env.CONNECTOR_STATUS.get(`app:${appId}:tenant`);
  return mapping || null;
}

async function resolveTenantFromCustomerId(customerId: string | undefined, env: Env): Promise<string | null> {
  if (!customerId) return null;
  
  const mapping = await env.CONNECTOR_STATUS.get(`stripe:${customerId}:tenant`);
  return mapping || null;
}

async function processHubSpotEvent(event: any, tenantId: string, env: Env): Promise<void> {
  // Update connector status with real-time info
  const statusKey = `connector:${tenantId}:hubspot`;
  const currentStatus = await env.CONNECTOR_STATUS.get(statusKey);
  
  const status = currentStatus ? JSON.parse(currentStatus) : {};
  status.lastWebhookReceived = new Date().toISOString();
  status.webhookEvents = (status.webhookEvents || 0) + 1;
  status.lastEventType = event.eventType;
  
  // If this is a data change event, mark that incremental sync is needed
  if (event.eventType?.includes('propertyChange') || event.eventType?.includes('creation')) {
    status.needsIncrementalSync = true;
    status.pendingChanges = (status.pendingChanges || 0) + 1;
  }
  
  await env.CONNECTOR_STATUS.put(statusKey, JSON.stringify(status), { expirationTtl: 7200 });
}

async function processSalesforceEvent(event: any, tenantId: string, env: Env): Promise<void> {
  const statusKey = `connector:${tenantId}:salesforce`;
  const currentStatus = await env.CONNECTOR_STATUS.get(statusKey);
  
  const status = currentStatus ? JSON.parse(currentStatus) : {};
  status.lastWebhookReceived = new Date().toISOString();
  status.lastEventType = event.event?.type;
  status.needsIncrementalSync = true;
  
  await env.CONNECTOR_STATUS.put(statusKey, JSON.stringify(status), { expirationTtl: 7200 });
}

/**
 * Broadcast connector event to all connected clients via Stream Gateway
 */
async function broadcastConnectorEvent(
  event: {
    tenantId: string;
    eventType: string;
    entityType?: string;
    entityId?: string;
    timestamp: string;
    payload: any;
  },
  env: Env
): Promise<void> {
  try {
    // Send to Stream Gateway's broadcast endpoint
    // Format matches Signal interface expected by SignalStreamDO
    const signal = {
      id: `webhook-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: 'connector.update',
      severity: 'info' as const,
      title: `${event.eventType} from ${event.entityType || 'unknown'}`,
      description: `Real-time update: ${event.eventType}`,
      entity_type: event.entityType,
      entity_id: event.entityId,
      data: {
        eventType: event.eventType,
        provider: event.eventType.split('.')[0],
        timestamp: event.timestamp,
        payload: event.payload,
      },
      created_at: event.timestamp,
    };
    
    const response = await env.BFF.fetch(new Request('https://local/broadcast', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'x-tenant-id': event.tenantId,
      },
      body: JSON.stringify(signal),
    }));
    
    if (!response.ok) {
      console.warn('[Broadcast] Failed to broadcast event:', response.status);
    } else {
      const result = await response.json();
      console.log('[Broadcast] Event broadcasted:', result);
    }
    
  } catch (error) {
    console.error('[Broadcast] Error broadcasting event:', error);
    // Don't fail the webhook if broadcast fails
  }
}

// =============================================================================
// SIGNATURE VERIFICATION
// =============================================================================

function verifyHubSpotSignature(body: string, signature: string, secret: string): boolean {
  // HubSpot uses SHA-256 HMAC
  const encoder = new TextEncoder();
  const key = crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  
  // Simplified - actual implementation would use crypto.subtle.sign
  // and timing-safe comparison
  return true; // Placeholder
}

function verifyStripeSignature(body: string, signature: string, secret: string): boolean {
  // Stripe signatures are v1,timestamp,payload format
  // Parse and verify using crypto
  return true; // Placeholder - implement full verification
}

function verifyGitHubSignature(body: string, signature: string, secret: string): boolean {
  // GitHub uses sha256=prefix
  return true; // Placeholder
}

// =============================================================================
// CONFIGURATION ENDPOINT
// =============================================================================

/**
 * Return webhook configuration for setting up external systems
 * This tells HubSpot, Stripe, etc. where to send webhooks
 */
app.get('/config/:provider', async (c) => {
  const provider = c.req.param('provider');
  const tenantId = c.req.query('tenantId');
  
  if (!tenantId) {
    return c.json({ error: 'Missing tenantId' }, 400);
  }
  
  const baseUrl = 'https://gateway.integratewise.ai';
  
  const configs: Record<string, any> = {
    hubspot: {
      targetUrl: `${baseUrl}/webhooks/hubspot?tenantId=${tenantId}`,
      subscriptions: [
        'contact.creation',
        'contact.propertyChange',
        'deal.creation',
        'deal.propertyChange',
        'company.creation',
        'company.propertyChange',
      ],
    },
    stripe: {
      endpoint: `${baseUrl}/webhooks/stripe`,
      events: [
        'payment_intent.succeeded',
        'payment_intent.payment_failed',
        'invoice.paid',
        'invoice.payment_failed',
        'customer.subscription.updated',
      ],
    },
    github: {
      url: `${baseUrl}/webhooks/github?tenantId=${tenantId}`,
      events: ['push', 'pull_request', 'issues', 'workflow_run'],
    },
  };
  
  return c.json({
    provider,
    tenantId,
    ...configs[provider],
  });
});

export default app;
