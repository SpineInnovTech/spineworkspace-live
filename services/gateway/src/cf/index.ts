/**
 * IntegrateWise Gateway - Cloudflare Workers Optimized
 * 
 * Architecture:
 *   - Durable Objects: Stateful services (reduce API calls)
 *   - Queues: Async processing (signals, proposals, events)
 *   - KV: Distributed cache (5-min TTL)
 *   - D1: SQLite at edge (instant reads)
 *   - Service Bindings: IW-MCP, ADK, Spine connectors
 *   - Workflows: Orchestration (reduce inter-service calls)
 */

import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { prettyJSON } from 'hono/pretty-json'
import { GatewayState } from './durable-objects'
import { ServiceConnector } from './service-bindings'
import { QueueConsumer } from './queue-consumers'

// ============================================================================
// TYPES & ENVIRONMENT
// ============================================================================

interface CloudflareEnv {
  // Durable Objects
  GATEWAY_STATE: DurableObjectNamespace
  AUTH_SESSION_STORE: DurableObjectNamespace
  MEMORY_STORE: DurableObjectNamespace
  PROPOSAL_ORCHESTRATOR: DurableObjectNamespace

  // Queues
  SIGNAL_QUEUE: Queue
  PROPOSAL_QUEUE: Queue
  EVENT_QUEUE: Queue

  // Storage
  KV_CACHE: KVNamespace
  DB: D1Database
  ASSETS: R2Bucket

  // Service Bindings (MCP, ADK, Spine)
  MCP_SERVICE: Service
  ADK_SERVICE: Service
  SPINE_SERVICE: Service

  // Analytics
  ANALYTICS: AnalyticsEngine

  // Environment
  ENVIRONMENT: 'production' | 'staging'
  TENANT_ID: string
  API_VERSION: string
}

// ============================================================================
// GATEWAY INITIALIZATION
// ============================================================================

const app = new Hono<{ Bindings: CloudflareEnv }>()

// CORS & Middleware
app.use('*', cors({
  origin: ['https://app.integratewise.ai', 'https://staging.integratewise.ai'],
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization', 'X-Tenant-ID'],
  credentials: true,
  maxAge: 600,
}))

app.use('*', prettyJSON())

// Request/Response logging
app.use('*', async (c, next) => {
  const start = Date.now()
  const method = c.req.method
  const path = c.req.path

  // Log to Analytics Engine (non-blocking)
  c.env.ANALYTICS?.writeDataPoint({
    indexes: [method, path],
    blobs: [c.req.header('Authorization')?.slice(0, 10) || 'no-auth'],
    doubles: [start],
  })

  await next()

  const duration = Date.now() - start
  console.log(`[${method}] ${path} - ${c.res.status} (${duration}ms)`)
})

// ============================================================================
// INITIALIZATION & HEALTH
// ============================================================================

app.get('/health', (c) => {
  return c.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: c.env.API_VERSION,
    tenant: c.env.TENANT_ID,
  })
})

app.get('/api/v1/status', (c) => {
  return c.json({
    gateway: 'operational',
    services: {
      mcp: 'connected',
      adk: 'connected',
      spine: 'connected',
    },
    storage: {
      kv: 'ready',
      d1: 'ready',
      r2: 'ready',
    },
    queues: {
      signals: 'active',
      proposals: 'active',
      events: 'active',
    },
  })
})

// ============================================================================
// AUTHENTICATION (Durable Objects - persistent sessions)
// ============================================================================

app.post('/api/v1/auth/login', async (c) => {
  const { email, password } = await c.req.json()

  // Get Durable Object for session storage
  const id = c.env.AUTH_SESSION_STORE.idFromName(`auth-${email}`)
  const obj = c.env.AUTH_SESSION_STORE.get(id)

  // Call DO to authenticate and store session
  const response = await obj.fetch(c.req.raw.clone())
  return response
})

app.post('/api/v1/auth/logout', async (c) => {
  const token = c.req.header('Authorization')?.replace('Bearer ', '')
  if (!token) return c.json({ error: 'No token' }, 401)

  // Invalidate session via DO
  const id = c.env.AUTH_SESSION_STORE.idFromName(`session-${token}`)
  const obj = c.env.AUTH_SESSION_STORE.get(id)

  await obj.fetch(new Request('https://localhost/invalidate', {
    method: 'POST',
  }))

  return c.json({ success: true })
})

app.get('/api/v1/auth/me', async (c) => {
  const token = c.req.header('Authorization')?.replace('Bearer ', '')
  if (!token) return c.json({ error: 'Unauthorized' }, 401)

  // Check cache first (KV)
  const cached = await c.env.KV_CACHE.get(`user-${token}`)
  if (cached) return c.json(JSON.parse(cached))

  // Validate via DO
  const id = c.env.AUTH_SESSION_STORE.idFromName(`session-${token}`)
  const obj = c.env.AUTH_SESSION_STORE.get(id)

  const userResp = await obj.fetch(new Request('https://localhost/validate'))
  const user = await userResp.json()

  // Cache for 5 minutes
  await c.env.KV_CACHE.put(`user-${token}`, JSON.stringify(user), {
    expirationTtl: 300,
  })

  return c.json(user)
})

// ============================================================================
// ENTITY360 (IW-MCP Service Binding)
// ============================================================================

app.get('/api/v1/entity/:type/:id', async (c) => {
  const { type, id } = c.req.param()
  const tenant = c.req.header('X-Tenant-ID') || c.env.TENANT_ID

  // Check cache first
  const cacheKey = `entity-${tenant}-${type}-${id}`
  const cached = await c.env.KV_CACHE.get(cacheKey)
  if (cached) return c.json(JSON.parse(cached))

  try {
    // Call IW-MCP via service binding
    const connector = new ServiceConnector(c.env.MCP_SERVICE)
    const entity = await connector.fetchEntity(type, id, tenant)

    // Cache the result
    await c.env.KV_CACHE.put(cacheKey, JSON.stringify(entity), {
      expirationTtl: 300,
    })

    return c.json(entity)
  } catch (error) {
    return c.json({ error: 'Failed to fetch entity' }, 500)
  }
})

app.post('/api/v1/entity/search', async (c) => {
  const { query, limit = 10 } = await c.req.json()
  const tenant = c.req.header('X-Tenant-ID') || c.env.TENANT_ID

  try {
    const connector = new ServiceConnector(c.env.MCP_SERVICE)
    const results = await connector.searchEntities(query, limit, tenant)

    return c.json({
      query,
      results,
      total: results.length,
    })
  } catch (error) {
    return c.json({ error: 'Search failed' }, 500)
  }
})

// ============================================================================
// MEMORY (Tenant Zero Spine via Service Binding)
// ============================================================================

app.post('/api/v1/memory/query', async (c) => {
  const { scope = 'global', filter, limit = 10 } = await c.req.json()
  const tenant = c.req.header('X-Tenant-ID') || c.env.TENANT_ID

  try {
    // Get memory DO for tenant
    const id = c.env.MEMORY_STORE.idFromName(`memory-${tenant}`)
    const obj = c.env.MEMORY_STORE.get(id)

    const response = await obj.fetch(new Request('https://localhost/query', {
      method: 'POST',
      body: JSON.stringify({ scope, filter, limit }),
    }))

    return response
  } catch (error) {
    return c.json({ error: 'Memory query failed' }, 500)
  }
})

app.post('/api/v1/memory/save', async (c) => {
  const body = await c.req.json()
  const tenant = c.req.header('X-Tenant-ID') || c.env.TENANT_ID

  try {
    // Queue for async persistence
    await c.env.SIGNAL_QUEUE.send({
      type: 'memory.save',
      tenant,
      payload: body,
      timestamp: Date.now(),
    })

    return c.json({
      id: `mem-${Date.now()}`,
      status: 'queued',
    }, 202)
  } catch (error) {
    return c.json({ error: 'Failed to save memory' }, 500)
  }
})

app.delete('/api/v1/memory/:id', async (c) => {
  const { id } = c.req.param()
  const tenant = c.req.header('X-Tenant-ID') || c.env.TENANT_ID

  try {
    // Queue for async deletion
    await c.env.SIGNAL_QUEUE.send({
      type: 'memory.delete',
      tenant,
      id,
      timestamp: Date.now(),
    })

    return c.json({ success: true })
  } catch (error) {
    return c.json({ error: 'Failed to delete memory' }, 500)
  }
})

// ============================================================================
// SIGNALS & PROPOSALS (Queues for async processing)
// ============================================================================

app.post('/api/v1/signals/query', async (c) => {
  const { tenant_id, entity_id, severity } = await c.req.json()
  const tenant = c.req.header('X-Tenant-ID') || c.env.TENANT_ID

  // Check cache
  const cacheKey = `signals-${tenant}-${entity_id}`
  const cached = await c.env.KV_CACHE.get(cacheKey)
  if (cached) return c.json(JSON.parse(cached))

  try {
    // Query via Spine service binding
    const connector = new ServiceConnector(c.env.SPINE_SERVICE)
    const signals = await connector.querySignals({
      tenant_id: tenant,
      entity_id,
      severity,
    })

    // Cache results
    await c.env.KV_CACHE.put(cacheKey, JSON.stringify(signals), {
      expirationTtl: 300,
    })

    return c.json(signals)
  } catch (error) {
    return c.json({ error: 'Signal query failed' }, 500)
  }
})

app.post('/api/v1/proposals/create', async (c) => {
  const body = await c.req.json()
  const tenant = c.req.header('X-Tenant-ID') || c.env.TENANT_ID

  try {
    // Queue proposal for async orchestration
    await c.env.PROPOSAL_QUEUE.send({
      type: 'proposal.create',
      tenant,
      payload: body,
      timestamp: Date.now(),
    })

    return c.json({
      id: `prop-${Date.now()}`,
      status: 'created',
    }, 201)
  } catch (error) {
    return c.json({ error: 'Failed to create proposal' }, 500)
  }
})

app.post('/api/v1/proposals/:id/approve', async (c) => {
  const { id } = c.req.param()
  const tenant = c.req.header('X-Tenant-ID') || c.env.TENANT_ID

  try {
    // Queue approval for async processing
    await c.env.PROPOSAL_QUEUE.send({
      type: 'proposal.approve',
      tenant,
      proposal_id: id,
      timestamp: Date.now(),
    })

    return c.json({ success: true })
  } catch (error) {
    return c.json({ error: 'Failed to approve proposal' }, 500)
  }
})

// ============================================================================
// EVENTS (Tenant Zero Spine stream)
// ============================================================================

app.post('/api/v1/events/query', async (c) => {
  const { entity_id, event_type, since } = await c.req.json()
  const tenant = c.req.header('X-Tenant-ID') || c.env.TENANT_ID

  try {
    // Query events via D1 (instant reads at edge)
    const result = await c.env.DB.prepare(`
      SELECT * FROM events
      WHERE tenant_id = ? AND entity_id = ? 
      AND event_type = ? AND created_at > ?
      ORDER BY created_at DESC
      LIMIT 100
    `).bind(tenant, entity_id, event_type, since || Date.now() - 604800000).all()

    return c.json({
      events: result.results,
      total: result.results.length,
    })
  } catch (error) {
    return c.json({ error: 'Event query failed' }, 500)
  }
})

app.post('/api/v1/events/stream', async (c) => {
  const tenant = c.req.header('X-Tenant-ID') || c.env.TENANT_ID

  // Queue event for stream processing
  try {
    await c.env.EVENT_QUEUE.send({
      type: 'event.create',
      tenant,
      timestamp: Date.now(),
    })

    return c.json({ success: true })
  } catch (error) {
    return c.json({ error: 'Failed to process event' }, 500)
  }
})

// ============================================================================
// DISCOVERY (cached in KV)
// ============================================================================

app.get('/api/v1/discovery', async (c) => {
  const tenant = c.req.header('X-Tenant-ID') || c.env.TENANT_ID

  // Check cache first
  const cached = await c.env.KV_CACHE.get(`discovery-${tenant}`)
  if (cached) return c.json(JSON.parse(cached))

  const discovery = {
    identity: {
      tenant_id: tenant,
      api_version: c.env.API_VERSION,
    },
    capabilities: {
      projections: ['workspace', 'customer-success', 'executive', 'twin-interface'],
      actions: ['entity360', 'query-memory', 'save-memory', 'create-proposal', 'approve-proposal'],
    },
    features: {
      timeline: true,
      signals: true,
      chat: true,
      search: true,
      audit: true,
      exports: true,
    },
    storage: {
      kv: 'enabled',
      d1: 'enabled',
      r2: 'enabled',
    },
    services: {
      mcp: 'connected',
      adk: 'connected',
      spine: 'connected',
    },
  }

  // Cache for 5 minutes
  await c.env.KV_CACHE.put(`discovery-${tenant}`, JSON.stringify(discovery), {
    expirationTtl: 300,
  })

  return c.json(discovery)
})

// ============================================================================
// ERROR HANDLING
// ============================================================================

app.onError((err, c) => {
  console.error('[Error]', err)
  return c.json({
    error: 'Internal Server Error',
    message: err.message,
  }, 500)
})

app.notFound((c) => {
  return c.json({
    error: 'Not Found',
    path: c.req.path,
  }, 404)
})

// ============================================================================
// EXPORT FOR CLOUDFLARE WORKERS
// ============================================================================

export default app
export { GatewayState }
