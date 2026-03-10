// Deploy trigger 2025-03-07
/**
 * IntegrateWise Gateway (v3.6 Architecture)
 * Consolidated Worker: gateway + admin + billing + tenants
 *
 * Routes all incoming requests to 5 downstream consolidated Workers:
 * - integratewise-connector (loader + mcp-connector + store)
 * - integratewise-pipeline (normalizer + spine-v2)
 * - integratewise-intelligence (think + act + govern + agents)
 * - integratewise-knowledge
 * - integratewise-bff (workflow)
 *
 * Internal services (no service binding needed):
 * - admin, billing, tenants — handled directly
 */
import adminApp from '../../admin/src/index';
import billingApp from '../../billing/src/index';
import tenantsApp from '../../tenants/src/index';

export interface Env {
  // Consolidated downstream Workers (v3.6: 5 external + L2)
  CONNECTOR: Fetcher;
  PIPELINE: Fetcher;
  INTELLIGENCE: Fetcher;
  KNOWLEDGE: Fetcher;
  BFF: Fetcher;
  L2: Fetcher;
  // P1 Real Data Flows - Individual sync services
  HUBSPOT_SYNC?: Fetcher; // HubSpot CRM sync service
  
  // Real-time Webhook Ingress
  WEBHOOK_INGRESS?: Fetcher; // Webhook ingestion and real-time broadcasting
  // KV
  RATE_LIMITS: KVNamespace;
  SESSIONS: KVNamespace;
  SIGNAL_CACHE?: KVNamespace;
  METRICS?: KVNamespace;
  // Secrets
  SUPABASE_URL: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
  ALLOWED_ORIGINS?: string;
  HUBSPOT_WEBHOOK_SECRET?: string;
  SALESFORCE_WEBHOOK_SECRET?: string;
  GITHUB_WEBHOOK_SECRET?: string;
  STRIPE_WEBHOOK_SECRET?: string;
  RAZORPAY_WEBHOOK_SECRET?: string;
  ENABLE_SIGNALS?: string;
  /** Google Apps Script Web App URL for contact form → Sheets (optional) */
  CONTACT_FORM_SCRIPT_URL?: string;
}

function corsHeaders(env: Env, request: Request): Record<string, string> {
  const allowed = env.ALLOWED_ORIGINS ? env.ALLOWED_ORIGINS.split(',').map(o => o.trim()) : [];
  const origin = request.headers.get('Origin') || '';
  const allowOrigin = allowed.includes(origin) ? origin : allowed[0] || '';
  return allowOrigin ? { 'Access-Control-Allow-Origin': allowOrigin } : {};
}

// Route table: path prefix → binding name or 'INTERNAL_ADMIN' | 'INTERNAL_BILLING' | 'INTERNAL_TENANTS'
type RouteTarget = keyof Env | 'INTERNAL_ADMIN' | 'INTERNAL_BILLING' | 'INTERNAL_TENANTS';
const ROUTES: [string, RouteTarget][] = [
  ['/api/v1/billing', 'INTERNAL_BILLING'],
  ['/api/v1/agents', 'INTELLIGENCE'],
  ['/api/v1/connectors', 'CONNECTOR'],
  ['/api/v1/connector', 'CONNECTOR'],
  ['/api/v1/pipeline', 'PIPELINE'],
  ['/api/v1/intelligence', 'INTELLIGENCE'],
  ['/api/v1/cognitive/signals', 'INTELLIGENCE'],
  ['/api/v1/cognitive/think', 'INTELLIGENCE'],
  ['/api/v1/cognitive/act', 'INTELLIGENCE'],
  ['/api/v1/cognitive/govern', 'INTELLIGENCE'],
  ['/api/v1/cognitive/hitl', 'BFF'],
  ['/api/v1/brainstorm', 'INTELLIGENCE'],
  ['/api/v1/knowledge', 'KNOWLEDGE'],
  ['/api/v1/workspace', 'BFF'],
  ['/api/v1/cognitive/twin', 'KNOWLEDGE'],
  ['/api/v1/cognitive/audit', 'BFF'],
  ['/api/v1/cognitive/agents', 'INTELLIGENCE'],
  ['/api/v1/l2', 'L2'],
  ['/stream', 'BFF'],
  ['/admin', 'INTERNAL_ADMIN'],
  ['/webhooks/billing', 'INTERNAL_BILLING'],
  ['/webhooks', 'WEBHOOK_INGRESS'], // Real-time webhook ingestion
];

/**
 * Route to either an external Worker (via service binding) or an internal handler
 */
function routeRequest(request: Request, env: Env, target: RouteTarget): Promise<Response> {
  switch (target) {
    case 'INTERNAL_ADMIN':
      return Promise.resolve(adminApp.fetch(request, env));
    case 'INTERNAL_BILLING':
      return routeBillingRequest(request, env);
    case 'CONNECTOR':
      return routeConnectorRequest(request, env);
    case 'INTELLIGENCE':
      return routeIntelligenceRequest(request, env);
    case 'KNOWLEDGE':
      return routeKnowledgeRequest(request, env);
    case 'INTERNAL_TENANTS':
      return Promise.resolve(tenantsApp.fetch(request, env));
    case 'WEBHOOK_INGRESS':
      return routeWebhookIngressRequest(request, env);
    default:
      return Promise.resolve((env[target] as Fetcher).fetch(request));
  }
}

/**
 * Route webhook requests to the ingress service
 * Handles: /webhooks/:provider (hubspot, stripe, github, salesforce)
 */
function routeWebhookIngressRequest(request: Request, env: Env): Promise<Response> {
  if (!env.WEBHOOK_INGRESS) {
    // Fallback to CONNECTOR if webhook-ingress not deployed
    return routeConnectorRequest(request, env);
  }
  
  const url = new URL(request.url);
  
  // Route specific provider webhooks
  const providerMatch = url.pathname.match(/^\/webhooks\/([^/]+)$/);
  if (providerMatch) {
    const provider = providerMatch[1];
    const allowedProviders = ['hubspot', 'salesforce', 'stripe', 'github'];
    
    if (!allowedProviders.includes(provider)) {
      return Promise.resolve(new Response('Unknown webhook provider', { status: 400 }));
    }
  }
  
  // Route to webhook-ingress service
  return env.WEBHOOK_INGRESS.fetch(request);
}

function routeIntelligenceRequest(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  let rewrittenPath = url.pathname;

  // /api/v1/intelligence/* -> think/govern compatible paths
  if (rewrittenPath === '/api/v1/intelligence/signals') {
    rewrittenPath = '/v1/signals';
  } else if (rewrittenPath === '/api/v1/intelligence/situations') {
    rewrittenPath = '/v1/situations';
  } else if (rewrittenPath === '/api/v1/intelligence/agents') {
    rewrittenPath = '/health';
  } else if (rewrittenPath.startsWith('/api/v1/intelligence/accelerator/')) {
    rewrittenPath = rewrittenPath.replace('/api/v1/intelligence/accelerator/', '/v1/accelerator/');
  }

  // /api/v1/cognitive/* -> consolidated intelligence routes
  if (rewrittenPath === '/api/v1/cognitive/signals') {
    rewrittenPath = '/v1/signals';
  } else if (rewrittenPath === '/api/v1/cognitive/think/analyze') {
    rewrittenPath = '/v1/think/analyze';
  } else if (rewrittenPath === '/api/v1/cognitive/act/execute') {
    rewrittenPath = '/act/execute';
  } else if (rewrittenPath === '/api/v1/cognitive/govern/policies') {
    rewrittenPath = '/v1/policies';
  } else if (rewrittenPath.startsWith('/api/v1/cognitive/govern/policies/')) {
    rewrittenPath = rewrittenPath.replace('/api/v1/cognitive/govern/policies/', '/v1/policies/');
  }

  // /api/v1/agents/* frontend aliases -> agents worker routes
  if (rewrittenPath === '/api/v1/agents/colony/run') {
    rewrittenPath = '/colony/run';
  } else if (rewrittenPath.startsWith('/api/v1/agents/colony/history/')) {
    rewrittenPath = rewrittenPath.replace('/api/v1/agents/colony/history/', '/colony/history/');
  } else if (rewrittenPath.startsWith('/api/v1/agents/colony/')) {
    rewrittenPath = rewrittenPath.replace('/api/v1/agents/colony/', '/colony/');
  } else if (rewrittenPath === '/api/v1/agents/health') {
    rewrittenPath = '/health';
  } else {
    const agentRunMatch = rewrittenPath.match(/^\/api\/v1\/agents\/(research|analyst|writer|planner|executor)$/);
    if (agentRunMatch) {
      rewrittenPath = `/agent/${agentRunMatch[1]}`;
    }
  }

  if (rewrittenPath !== url.pathname) {
    const rewrittenUrl = new URL(request.url);
    rewrittenUrl.pathname = rewrittenPath;
    const rewrittenRequest = new Request(rewrittenUrl.toString(), request);
    return env.INTELLIGENCE.fetch(rewrittenRequest);
  }

  return env.INTELLIGENCE.fetch(request);
}

function routeBillingRequest(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  let rewrittenPath = url.pathname;

  // Legacy aliases for billing endpoints implemented under /v1/* in billing service.
  if (rewrittenPath.startsWith('/api/v1/billing/entitlements/')) {
    rewrittenPath = rewrittenPath.replace('/api/v1/billing/entitlements/', '/v1/entitlements/');
  } else if (rewrittenPath.startsWith('/api/v1/billing/usage/')) {
    rewrittenPath = rewrittenPath.replace('/api/v1/billing/usage/', '/v1/usage/');
  } else if (rewrittenPath === '/api/v1/billing/usage') {
    rewrittenPath = '/v1/usage';
  } else if (rewrittenPath.startsWith('/api/v1/billing/invoices/')) {
    rewrittenPath = rewrittenPath.replace('/api/v1/billing/invoices/', '/v1/invoices/');
  } else if (rewrittenPath === '/api/v1/billing/subscriptions') {
    rewrittenPath = '/v1/subscriptions';
  } else if (rewrittenPath.startsWith('/api/v1/billing/subscriptions/')) {
    rewrittenPath = rewrittenPath.replace('/api/v1/billing/subscriptions/', '/v1/subscriptions/');
  } else if (rewrittenPath.startsWith('/api/v1/billing')) {
    // Canonical billing v1 namespace is /v1/billing/* for plan, checkout, and webhook APIs.
    rewrittenPath = rewrittenPath.replace(/^\/api/, '');
  }

  // Backward compatibility for legacy webhook ingress path.
  if (rewrittenPath.startsWith('/webhooks/billing/')) {
    rewrittenPath = rewrittenPath.replace('/webhooks/billing/', '/v1/billing/webhooks/');
  }

  if (rewrittenPath !== url.pathname) {
    const rewrittenUrl = new URL(request.url);
    rewrittenUrl.pathname = rewrittenPath;
    const rewrittenRequest = new Request(rewrittenUrl.toString(), request);
    return Promise.resolve(billingApp.fetch(rewrittenRequest, env));
  }

  return Promise.resolve(billingApp.fetch(request, env));
}

function routeConnectorRequest(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  let rewrittenPath = url.pathname;
  let rewrittenMethod = request.method;

  // Route to HubSpot Sync Service for status and sync endpoints (P1 Real Data Flows)
  const hubspotStatusMatch = rewrittenPath.match(/^\/api\/v1\/connector\/status\/(.+)$/);
  if (hubspotStatusMatch && env.HUBSPOT_SYNC) {
    // Route to hubspot-sync service: /api/v1/connector/status/:tenantId -> /api/status/:tenantId
    const rewrittenUrl = new URL(request.url);
    rewrittenUrl.pathname = `/api/status/${hubspotStatusMatch[1]}`;
    const rewrittenRequest = new Request(rewrittenUrl.toString(), request);
    return env.HUBSPOT_SYNC.fetch(rewrittenRequest);
  }

  const hubspotSyncMatch = rewrittenPath.match(/^\/api\/v1\/connector\/sync\/(.+)$/);
  if (hubspotSyncMatch && env.HUBSPOT_SYNC) {
    // Route to hubspot-sync service: /api/v1/connector/sync/:tenantId -> /api/sync/:tenantId
    const rewrittenUrl = new URL(request.url);
    rewrittenUrl.pathname = `/api/sync/${hubspotSyncMatch[1]}`;
    const rewrittenRequest = new Request(rewrittenUrl.toString(), request);
    return env.HUBSPOT_SYNC.fetch(rewrittenRequest);
  }

  // Support legacy/pluralized frontend connector routes.
  if (rewrittenPath === '/api/v1/connectors/list') {
    rewrittenPath = '/api/v1/connector/list';
  } else {
    const authorizeMatch = rewrittenPath.match(/^\/api\/v1\/connectors\/([^/]+)\/authorize$/);
    if (authorizeMatch) {
      rewrittenPath = `/api/v1/connector/oauth/init/${authorizeMatch[1]}`;
      // Loader expects POST for oauth/init.
      rewrittenMethod = 'POST';
    }

    const callbackMatch = rewrittenPath.match(/^\/api\/v1\/connectors\/([^/]+)\/callback$/);
    if (callbackMatch) {
      rewrittenPath = '/api/v1/connector/oauth/callback';
      url.searchParams.set('provider', callbackMatch[1]);
    }

    const disconnectMatch = rewrittenPath.match(/^\/api\/v1\/connectors\/([^/]+)\/disconnect$/);
    if (disconnectMatch) {
      rewrittenPath = `/api/v1/connector/disconnect/${disconnectMatch[1]}`;
      rewrittenMethod = 'POST';
    }

    const statusMatch = rewrittenPath.match(/^\/api\/v1\/connectors\/([^/]+)\/status$/);
    if (statusMatch) {
      rewrittenPath = `/api/v1/connector/status/${statusMatch[1]}`;
    }
  }

  if (rewrittenPath !== url.pathname || rewrittenMethod !== request.method) {
    const rewrittenUrl = new URL(request.url);
    rewrittenUrl.pathname = rewrittenPath;
    rewrittenUrl.search = url.search;
    const rewrittenRequest = new Request(rewrittenUrl.toString(), {
      method: rewrittenMethod,
      headers: request.headers,
      body: rewrittenMethod === 'GET' || rewrittenMethod === 'HEAD' ? undefined : request.body,
    });
    return env.CONNECTOR.fetch(rewrittenRequest);
  }

  return env.CONNECTOR.fetch(request);
}

function routeKnowledgeRequest(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  let rewrittenPath = url.pathname;

  // Gateway /api/v1/knowledge/* compatibility for knowledge worker path contracts.
  if (rewrittenPath === '/api/v1/knowledge/search') {
    rewrittenPath = '/knowledge/search';
  } else if (rewrittenPath === '/api/v1/knowledge/sessions') {
    rewrittenPath = '/knowledge/search/sessions';
  } else if (rewrittenPath === '/api/v1/knowledge/upload') {
    rewrittenPath = '/v1/store/upload';
  } else if (rewrittenPath === '/api/v1/knowledge/ingest') {
    rewrittenPath = '/v1/knowledge/ingest';
  }

  if (rewrittenPath !== url.pathname) {
    const rewrittenUrl = new URL(request.url);
    rewrittenUrl.pathname = rewrittenPath;
    const rewrittenRequest = new Request(rewrittenUrl.toString(), request);
    return env.KNOWLEDGE.fetch(rewrittenRequest);
  }

  return env.KNOWLEDGE.fetch(request);
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;

    // 🌐 DOMAIN ROUTING - All routes on integratewise.ai
    // All routes served from same domain, no split routing needed
    const API_PREFIXES = ['/api/', '/webhooks/', '/admin/', '/stream/', '/health', '/metrics/', '/app', '/oauth/'];
    const isApiRoute = API_PREFIXES.some(prefix => path.startsWith(prefix));
    if (!isApiRoute && path !== '/pricing' && path !== '/pricing/') {
      // Pass through to origin
      return fetch(request);
    }

    // 🟢 PRICING → redirect to /app
    if (path === '/pricing' || path === '/pricing/') {
      return Response.redirect('https://integratewise.ai/app', 301);
    }

    // 🔵 API ROUTES - Continue with existing gateway logic
    const allowedOrigins = env.ALLOWED_ORIGINS
      ? env.ALLOWED_ORIGINS.split(',').map(o => o.trim())
      : [];
    const requestOrigin = request.headers.get('Origin') || '';
    const corsOrigin = allowedOrigins.includes(requestOrigin) ? requestOrigin : allowedOrigins[0] || '';

    // CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        headers: {
          'Access-Control-Allow-Origin': corsOrigin,
          'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
          'Access-Control-Allow-Headers': 'Authorization, Content-Type, x-tenant-id, x-idempotency-key, x-view-context, x-approval-token',
          'Access-Control-Max-Age': '86400',
        }
      });
    }

    // IP-based edge throttling for all ingress requests.
    const ip = request.headers.get('cf-connecting-ip') || 'unknown';
    const ipRateKey = `ip:${ip}:${Math.floor(Date.now() / 60000)}`;
    const currentIpCount = parseInt((await env.RATE_LIMITS.get(ipRateKey)) || '0', 10);
    if (currentIpCount >= 100) {
      logGatewayEvent('rate_limited_ip', { ip });
      return new Response('Rate limited', {
        status: 429,
        headers: { 'Content-Type': 'text/plain', 'Access-Control-Allow-Origin': corsOrigin },
      });
    }
    await env.RATE_LIMITS.put(ipRateKey, String(currentIpCount + 1), { expirationTtl: 120 });

    // Body size limits (10 MB general, 1 MB webhooks)
    const contentLength = parseInt(request.headers.get('Content-Length') || '0', 10);
    if (contentLength > 0) {
      const MAX_BODY_BYTES = path.startsWith('/webhooks') ? 1 * 1024 * 1024 : 10 * 1024 * 1024;
      if (contentLength > MAX_BODY_BYTES) {
        return new Response(JSON.stringify({ error: 'Payload too large' }), {
          status: 413,
          headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': corsOrigin },
        });
      }
    }

    // Health check
    if (url.pathname === '/health') {
      return new Response(JSON.stringify({ status: 'ok', service: 'gateway', ts: Date.now() }), {
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': corsOrigin },
      });
    }

    if (url.pathname === '/metrics/signals') {
      if (!isSignalsEnabled(env)) {
        return new Response(JSON.stringify({
          recent_signals: [],
          hitl_pending: { pending: 0 },
          pipeline_latency: null,
          enabled: false,
        }), {
          headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': corsOrigin },
        });
      }

      const recentSignals = await readRecentSignals(env.SIGNAL_CACHE);
      const hitlPending = await readHitlPending(env.BFF);
      const lastPipeline = Number((await env.METRICS?.get('last_pipeline')) || '0');
      const pipelineLatency = lastPipeline > 0 ? Date.now() - lastPipeline : null;

      return new Response(JSON.stringify({
        recent_signals: recentSignals.slice(0, 50),
        hitl_pending: hitlPending,
        pipeline_latency: pipelineLatency,
      }), {
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': corsOrigin },
      });
    }

    // Public contact form (no auth) — forwards to Google Apps Script → Sheets
    if (url.pathname === '/api/v1/public/contact' && request.method === 'POST') {
      const scriptUrl = env.CONTACT_FORM_SCRIPT_URL;
      if (!scriptUrl) {
        return new Response(JSON.stringify({ success: false, error: 'Contact form not configured' }), {
          status: 503,
          headers: { 'Content-Type': 'application/json', ...corsHeaders(env, request) },
        });
      }
      try {
        const body = await request.json();
        const res = await fetch(scriptUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
        const text = await res.text();
        let data: { success?: boolean; error?: string };
        try {
          data = JSON.parse(text);
        } catch {
          data = res.ok ? { success: true } : { success: false, error: text || 'Unknown error' };
        }
        return new Response(JSON.stringify(data), {
          status: res.ok ? 200 : res.status,
          headers: { 'Content-Type': 'application/json', ...corsHeaders(env, request) },
        });
      } catch (err: any) {
        return new Response(JSON.stringify({ success: false, error: err?.message || 'Failed to submit' }), {
          status: 502,
          headers: { 'Content-Type': 'application/json', ...corsHeaders(env, request) },
        });
      }
    }

    // Webhook routes bypass auth (they use signature verification)
    if (url.pathname.startsWith('/webhooks')) {
      // Billing webhooks are verified in billing service itself.
      if (
        url.pathname.startsWith('/webhooks/billing') ||
        url.pathname.startsWith('/webhooks/stripe') ||
        url.pathname.startsWith('/webhooks/razorpay')
      ) {
        return routeRequest(request, env, 'INTERNAL_BILLING');
      }

      const provider = url.pathname.split('/webhooks/')[1]?.split('/')[0] || 'unknown';
      const isValid = await verifyWebhook(provider, request.clone(), env);
      if (!isValid) {
        logGatewayEvent('webhook_rejected', { provider, path: url.pathname });
        return new Response('Unauthorized', {
          status: 401,
          headers: { 'Content-Type': 'text/plain', 'Access-Control-Allow-Origin': corsOrigin },
        });
      }
      logGatewayEvent('webhook_verified', { provider, path: url.pathname });

      for (const [prefix, target] of ROUTES) {
        if (url.pathname.startsWith(prefix)) {
          return routeRequest(request, env, target);
        }
      }
      // Unknown webhook path (verified but no route) → 404
      return new Response('Not found', {
        status: 404,
        headers: { 'Content-Type': 'text/plain', 'Access-Control-Allow-Origin': corsOrigin },
      });
    }

    // Auth check — verify JWT from Supabase
    const authHeader = request.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': corsOrigin },
      });
    }

    const token = authHeader.replace('Bearer ', '');

    // Verify JWT with Supabase
    const userResponse = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'apikey': env.SUPABASE_SERVICE_ROLE_KEY,
      }
    });

    if (!userResponse.ok) {
      return new Response(JSON.stringify({ error: 'Invalid token' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': corsOrigin },
      });
    }

    const user = await userResponse.json() as { id: string; user_metadata?: { tenant_id?: string; role?: string } };
    const headerTenantId = request.headers.get('x-tenant-id');
    const jwtTenantId = user.user_metadata?.tenant_id;

    // Validate tenant isolation: if both header and JWT have tenant_id, they must match
    if (headerTenantId && jwtTenantId && headerTenantId !== jwtTenantId) {
      return new Response(JSON.stringify({ error: 'Tenant mismatch' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': corsOrigin },
      });
    }

    if (headerTenantId && !jwtTenantId) {
      return new Response(JSON.stringify({ error: 'Tenant context must come from JWT claims' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': corsOrigin },
      });
    }

    const tenantId = jwtTenantId;

    if (!tenantId) {
      return new Response(JSON.stringify({ error: 'No tenant context' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': corsOrigin },
      });
    }

    // Rate limit check
    const rateLimitKey = `${tenantId}:${user.id}:${Math.floor(Date.now() / 60000)}`;
    const count = parseInt(await env.RATE_LIMITS.get(rateLimitKey) || '0');
    if (count >= 100) {
      return new Response(JSON.stringify({ error: 'Rate limited' }), {
        status: 429,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': corsOrigin },
      });
    }
    await env.RATE_LIMITS.put(rateLimitKey, String(count + 1), { expirationTtl: 120 });

    // Enrich request with auth context and forward
    const enrichedHeaders = new Headers(request.headers);
    enrichedHeaders.set('x-tenant-id', tenantId);
    enrichedHeaders.set('x-user-id', user.id);
    enrichedHeaders.set('x-user-role', user.user_metadata?.role || 'member');

    const enrichedRequest = new Request(request.url, {
      method: request.method,
      headers: enrichedHeaders,
      body: request.body,
    });

    // Route to downstream service (consolidated or internal)
    for (const [prefix, target] of ROUTES) {
      if (url.pathname.startsWith(prefix)) {
        const response = await routeRequest(enrichedRequest, env, target);

        // Add CORS headers to response
        const corsResponse = new Response(response.body, response);
        corsResponse.headers.set('Access-Control-Allow-Origin', corsOrigin);
        return corsResponse;
      }
    }

    return new Response(JSON.stringify({ error: 'Not found' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': corsOrigin },
    });
  }
};

async function verifyWebhook(provider: string, request: Request, env: Env): Promise<boolean> {
  if (provider === 'hubspot') {
    const signature = request.headers.get('x-hubspot-signature-v3');
    const timestampHeader = request.headers.get('x-hubspot-request-timestamp');
    if (!signature || !timestampHeader || !env.HUBSPOT_WEBHOOK_SECRET) return false;

    const requestTs = Number(timestampHeader);
    if (!Number.isFinite(requestTs)) return false;
    const nowSec = Math.floor(Date.now() / 1000);
    if (Math.abs(nowSec - requestTs) > 300) return false;

    const body = await request.text();
    const fullUrl = new URL(request.url).toString();
    const payload = `${request.method}${fullUrl}${body}${timestampHeader}`;
    const encodedSecret = new TextEncoder().encode(env.HUBSPOT_WEBHOOK_SECRET);
    const key = await crypto.subtle.importKey(
      'raw',
      encodedSecret,
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    const digest = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
    const computedBase64 = base64FromBytes(new Uint8Array(digest));
    return timingSafeEqual(computedBase64, signature);
  }

  if (provider === 'github') {
    const signatureHeader = request.headers.get('x-hub-signature-256');
    const secret = env.GITHUB_WEBHOOK_SECRET;
    if (!signatureHeader || !secret) return false;

    const body = await request.text();
    const digestHex = await hmacHex(secret, body);
    const expected = `sha256=${digestHex}`;
    return timingSafeEqual(expected, signatureHeader);
  }

  if (provider === 'stripe') {
    const signatureHeader = request.headers.get('stripe-signature');
    const secret = env.STRIPE_WEBHOOK_SECRET;
    if (!signatureHeader || !secret) return false;

    const body = await request.text();
    const parsed = parseStripeSignatureHeader(signatureHeader);
    if (!parsed.timestamp || !parsed.v1) return false;

    const signedPayload = `${parsed.timestamp}.${body}`;
    const expected = await hmacHex(secret, signedPayload);
    return timingSafeEqual(expected, parsed.v1);
  }

  if (provider === 'salesforce') {
    const signatureHeader = request.headers.get('x-salesforce-signature');
    const secret = env.SALESFORCE_WEBHOOK_SECRET;
    if (!signatureHeader || !secret) return false;

    const body = await request.text();
    // Generic HMAC SHA256 validation for custom Salesforce webhook relays.
    const expectedHex = await hmacHex(secret, body);
    const expectedBase64 = base64FromHex(expectedHex);
    return timingSafeEqual(expectedHex, signatureHeader.toLowerCase()) ||
      timingSafeEqual(expectedBase64, signatureHeader);
  }

  if (provider === 'razorpay') {
    const signatureHeader = request.headers.get('x-razorpay-signature');
    const secret = env.RAZORPAY_WEBHOOK_SECRET;
    if (!signatureHeader || !secret) return false;

    const body = await request.text();
    const expected = await hmacHex(secret, body);
    return timingSafeEqual(expected, signatureHeader.toLowerCase());
  }

  // Unknown providers are denied by default.
  return false;
}

function isSignalsEnabled(env: Env): boolean {
  return String(env.ENABLE_SIGNALS ?? 'true').toLowerCase() === 'true';
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

function base64FromBytes(bytes: Uint8Array): string {
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary);
}

function base64FromHex(hex: string): string {
  const bytes: number[] = [];
  for (let i = 0; i < hex.length; i += 2) {
    bytes.push(parseInt(hex.slice(i, i + 2), 16));
  }
  return base64FromBytes(new Uint8Array(bytes));
}

async function hmacHex(secret: string, payload: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const digest = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function parseStripeSignatureHeader(header: string): { timestamp?: string; v1?: string } {
  const out: { timestamp?: string; v1?: string } = {};
  for (const part of header.split(',')) {
    const [key, value] = part.trim().split('=');
    if (key === 't') out.timestamp = value;
    if (key === 'v1') out.v1 = value;
  }
  return out;
}

async function readRecentSignals(signalCache?: KVNamespace): Promise<any[]> {
  if (!signalCache) return [];
  const keyList = await signalCache.list({ prefix: 'signal:', limit: 50 });
  const values = await Promise.all(
    keyList.keys.map(async (k) => {
      try {
        const raw = await signalCache.get(k.name);
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    })
  );
  return values.filter(Boolean).sort((a: any, b: any) => {
    const at = new Date(a.timestamp || 0).getTime();
    const bt = new Date(b.timestamp || 0).getTime();
    return bt - at;
  });
}

async function readHitlPending(bff: Fetcher): Promise<any> {
  try {
    const res = await bff.fetch(new Request('http://bff/hitl/count'));
    if (!res.ok) return { pending: 0 };
    return await res.json();
  } catch {
    return { pending: 0 };
  }
}

function logGatewayEvent(event: string, details: Record<string, unknown>): void {
  console.log(JSON.stringify({
    ts: new Date().toISOString(),
    service: 'gateway',
    event,
    ...details,
  }));
}
