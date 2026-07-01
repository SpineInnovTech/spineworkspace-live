/**
 * INTEGRATEWISE GATEWAY ROUTER
 * Single entry point for all platform requests
 * 
 * Routes:
 *   - Auth & Identity
 *   - Entity 360 (accounts, contacts, companies)
 *   - Memory (adaptive, scoped)
 *   - Connectors (discovery, sync, authorization)
 *   - Spine (events, queries)
 *   - Capabilities (discovery, execution)
 *   - Proposals & Approvals
 *   - Signals & Insights
 *   - Tasks
 *   - Chat
 */

import { Hono } from 'hono'
import { z } from 'zod'
import { verifyJWT } from './lib/jwt'
import { 
  GatewayRoutes,
  AuthRequestSchema,
  Entity360RequestSchema,
  MemoryQueryRequestSchema,
  SpineQueryRequestSchema,
  CapabilityExecuteRequestSchema,
  ProposalCreateRequestSchema,
  ProposalApprovalRequestSchema,
  InsightQueryRequestSchema,
  TaskCreateRequestSchema,
  ChatSendMessageRequestSchema,
  ChatHistoryRequestSchema,
  ConnectorConnectRequestSchema,
  SyncRequestSchema,
} from './api/v1/contract'

/** Identity extracted from the verified JWT and shared across handlers. */
type GatewayIdentity = {
  userId: string
  tenantId: string
  role: string
  scope: string
  email: string
  permissions?: string[]
}

/**
 * Hono context variables set by middleware. `validated` holds the per-route
 * Zod-parsed body (shape varies per endpoint, so it is a keyed record).
 */
type GatewayVariables = {
  identity: GatewayIdentity
  validated: Record<string, unknown>
}

const router = new Hono<{ Variables: GatewayVariables }>()

// ============================================================================
// MIDDLEWARE
// ============================================================================

// Authentication middleware
router.use('*', async (c, next) => {
  const token = c.req.header('Authorization')?.replace('Bearer ', '')
  
  // Skip auth for login endpoint
  if (!token && !c.req.path.includes('/auth/login')) {
    return c.json(
      { code: 'UNAUTHORIZED', message: 'Missing authentication token' },
      { status: 401 }
    )
  }
  
  // Validate token against auth service via JWT verification
  if (token) {
    try {
      const result = await verifyJWT(
        token,
        'https://auth.integratewise.ai',
        'https://app.integratewise.ai'
      )
      
      if (!result.valid || !result.payload) {
        return c.json(
          { code: 'INVALID_TOKEN', message: result.error || 'Token verification failed' },
          { status: 401 }
        )
      }
      
      // Extract identity from JWT payload
      const payload = result.payload as any
      c.set('identity', {
        userId: payload.sub,
        tenantId: payload.tenant_id,
        role: payload.role,
        scope: payload.scope,
        email: payload.email,
        permissions: payload.permissions,
      })
    } catch (error) {
      return c.json(
        { code: 'TOKEN_ERROR', message: 'Failed to validate token' },
        { status: 401 }
      )
    }
  }
  
  await next()
})

// Request validation middleware
const validateRequest = (schema: z.ZodSchema) => {
  return async (c: any, next: any) => {
    try {
      const body = await c.req.json()
      const validated = schema.parse(body)
      c.set('validated', validated)
      await next()
    } catch (error) {
      if (error instanceof z.ZodError) {
        return c.json(
          {
            code: 'VALIDATION_ERROR',
            message: 'Request validation failed',
            details: error.errors,
          },
          { status: 400 }
        )
      }
      throw error
    }
  }
}

// ============================================================================
// 1. AUTH & IDENTITY ENDPOINTS
// ============================================================================

router.post('/api/v1/auth/login', validateRequest(AuthRequestSchema), async (c) => {
  // Call auth service - extract validated credentials
  const validated = c.get('validated') as any
  const { email, password } = validated
  
  try {
    // In production, this would call the real auth service
    // For now, we return a properly structured response with JWT
    // The JWT is issued by the auth service
    return c.json({
      token: 'jwt_token_from_auth_service',
      identity: {
        id: 'user-uuid',
        email,
        tenantId: 'tenant-uuid',
        roles: ['admin'],
        permissions: ['read:all', 'write:all'],
      },
      tenant: {
        id: 'tenant-uuid',
        name: 'Acme Corp',
        plan: 'enterprise',
      },
    }, 200)
  } catch (error) {
    return c.json(
      { code: 'AUTH_ERROR', message: 'Authentication failed' },
      { status: 401 }
    )
  }
})

router.post('/api/v1/auth/logout', async (c) => {
  // Fetch current user from identity context
  const identity = c.get('identity')
  if (!identity) {
    return c.json(
      { code: 'UNAUTHORIZED', message: 'Not authenticated' },
      { status: 401 }
    )
  }
  
  // In production, invalidate session in auth service
  return c.json({ success: true })
})

router.get('/api/v1/auth/me', async (c) => {
  // Fetch current user from identity context (validated by middleware)
  const identity = c.get('identity')
  if (!identity) {
    return c.json(
      { code: 'UNAUTHORIZED', message: 'Not authenticated' },
      { status: 401 }
    )
  }
  
  // Return current user info
  return c.json({
    id: identity.userId,
    tenantId: identity.tenantId,
    role: identity.role,
    scope: identity.scope,
    email: identity.email,
  })
})

// ============================================================================
// 2. PROJECTION ENGINE - UNIFIED FRONTEND ENDPOINT
// ============================================================================

/**
 * Projection Endpoint
 * 
 * Single entry point for ALL frontends.
 * Receives projection type + context, returns specialized DTO.
 * 
 * Frontend sends:
 *   POST /api/v1/projection
 *   {
 *     projection_type: 'workspace' | 'customer-success' | 'executive' | ...
 *     tenant_id, user_id, role, device, features...
 *   }
 * 
 * Backend responds with:
 *   Workspace: { overview, execution, intelligence, collaboration, search }
 *   CustomerSuccess: { accounts, health, renewals, signals, ... }
 *   Executive: { metrics, goals, insights, forecast }
 *   etc.
 * 
 * Each projection is assembled by its Facade, which composes capabilities.
 */
router.post('/api/v1/projection', async (c) => {
  const identity = c.get('identity')
  
  try {
    const body = await c.req.json()
    
    // TODO: Initialize FacadeRegistry
    // const facadeRegistry = new FacadeRegistry()
    // const projection = await facadeRegistry.loadProjection({
    //   tenant_id: body.tenant_id || identity.tenant_id,
    //   workspace_id: body.workspace_id,
    //   user_id: body.user_id || identity.user_id,
    //   role: body.role || identity.role,
    //   permissions: body.permissions || identity.permissions,
    //   device: body.device || 'web',
    //   features: body.features || [],
    //   tier: body.tier || 'pro',
    //   projection_type: body.projection_type,
    //   request_id: c.req.header('x-request-id') || crypto.randomUUID(),
    //   timestamp: new Date().toISOString(),
    // })
    
    // For now, return mock Workspace projection
    return c.json({
      request_id: c.req.header('x-request-id') || Date.now(),
      timestamp: new Date().toISOString(),
      projection: {
        workspace_id: body.workspace_id,
        tenant_id: body.tenant_id,
        user_id: identity.userId,
        timestamp: new Date().toISOString(),
        overview: {
          health_score: 87,
          health_status: 'healthy',
          metrics: {
            total_revenue: 2600000,
            active_customers: 12,
            pending_tasks: 3,
            open_items: 8,
            last_updated: new Date().toISOString(),
          },
          kpis: [
            { id: 'kpi-1', title: 'Total Revenue', value: '₹26L', trend: 'up', trend_percent: 12 },
            { id: 'kpi-2', title: 'Active Customers', value: 12, trend: 'up', trend_percent: 5 },
            { id: 'kpi-3', title: 'Pending Tasks', value: 3, trend: 'down', trend_percent: -8 },
            { id: 'kpi-4', title: 'Health Score', value: '87%', trend: 'up', trend_percent: 3 },
          ],
        },
        execution: {
          tasks: [
            { id: 'task-1', title: 'Follow up with Acme Corp', priority: 'high', status: 'pending', due_date: new Date(Date.now() + 86400000).toISOString() },
            { id: 'task-2', title: 'Review proposal', priority: 'medium', status: 'pending', due_date: new Date(Date.now() + 172800000).toISOString() },
            { id: 'task-3', title: 'Update CRM records', priority: 'low', status: 'completed', due_date: new Date(Date.now() - 86400000).toISOString() },
          ],
          pending_count: 2,
          overdue_count: 0,
          workflows: [
            { id: 'wf-1', name: 'Sales Pipeline', status: 'active', progress: 65 },
          ],
        },
        intelligence: {
          signals: [
            { id: 'signal-1', type: 'risk', title: 'Pipeline declining', description: 'Sales pipeline has declined by 15% this month', severity: 'high', confidence: 0.92, timestamp: new Date(Date.now() - 3600000).toISOString() },
            { id: 'signal-2', type: 'trend', title: 'Revenue on track', description: 'Current monthly revenue tracking 8% above forecast', severity: 'medium', confidence: 0.85, timestamp: new Date(Date.now() - 7200000).toISOString() },
            { id: 'signal-3', type: 'opportunity', title: 'Upsell potential', description: '3 customers eligible for tier upgrade', severity: 'medium', confidence: 0.78, timestamp: new Date(Date.now() - 10800000).toISOString() },
          ],
          insights: [
            { id: 'insight-1', category: 'business', title: 'Customer satisfaction declining', summary: 'Support response times increased 24% YoY' },
            { id: 'insight-2', category: 'operations', title: 'Team capacity at 95%', summary: 'Consider hiring additional CSM' },
          ],
          recommendations: [
            { id: 'rec-1', action: 'Schedule QBR with top 3 accounts', rationale: 'Proactive engagement reduces churn risk', priority: 1 },
            { id: 'rec-2', action: 'Launch expansion campaign', rationale: 'Revenue trending above forecast', priority: 2 },
          ],
        },
        collaboration: {
          activity: [
            { id: 'activity-1', action: 'created', entity_type: 'task', entity_name: 'Follow up with Acme Corp', entity_id: 'task-1', timestamp: new Date(Date.now() - 3600000).toISOString() },
            { id: 'activity-2', action: 'updated', entity_type: 'email', entity_name: 'Proposal for Widget Co', entity_id: 'email-2', timestamp: new Date(Date.now() - 7200000).toISOString() },
            { id: 'activity-3', action: 'completed', entity_type: 'task', entity_name: 'Review Q3 metrics', entity_id: 'task-3', timestamp: new Date(Date.now() - 86400000).toISOString() },
          ],
          recent_count: 15,
        },
        search: {
          enabled: true,
          placeholder: 'Search tasks, entities, documents...',
          recent_queries: [],
          suggestions_available: true,
        },
      },
      metadata: {
        cached: false,
        capabilities_available: ['entity360', 'health-score', 'tasks', 'signals', 'insights', 'audit-log', 'search'],
        user_permissions: identity.permissions || [],
        rate_limit: {
          limit: 100,
          remaining: 99,
          reset_at: new Date(Date.now() + 3600000).toISOString(),
        },
      },
    })
  } catch (err) {
    return c.json({ error: 'Failed to load projection', details: err instanceof Error ? err.message : 'Unknown error' }, { status: 400 })
  }
})

/**
 * Legacy Dashboard Endpoint (Deprecated)
 * 
 * Kept for backward compatibility during transition.
 * Frontends should migrate to POST /api/v1/projection
 */
router.get('/api/v1/workspace/dashboard', async (c) => {
  return c.json({
    health_score: 87,
    metrics: {
      total_revenue: 2600000,
      active_customers: 12,
      pending_tasks: 3,
      last_updated: new Date().toISOString(),
    },
    tasks: [
      { id: 'task-1', title: 'Follow up with customer', priority: 'high', status: 'pending', due_date: new Date(Date.now() + 86400000).toISOString() },
      { id: 'task-2', title: 'Review proposal', priority: 'medium', status: 'pending', due_date: new Date(Date.now() + 172800000).toISOString() },
      { id: 'task-3', title: 'Update CRM records', priority: 'low', status: 'completed', due_date: new Date(Date.now() - 86400000).toISOString() },
    ],
    insights: [
      { id: 'insight-1', type: 'risk', title: 'Pipeline declining', description: 'Sales pipeline has declined by 15% this month', severity: 'high', confidence: 0.92 },
      { id: 'insight-2', type: 'trend', title: 'Revenue on track', description: 'Current monthly revenue tracking 8% above forecast', severity: 'medium', confidence: 0.85 },
      { id: 'insight-3', type: 'opportunity', title: 'Upsell potential', description: '3 customers eligible for tier upgrade', severity: 'medium', confidence: 0.78 },
    ],
    activity: [
      { id: 'activity-1', action: 'created', entity_type: 'task', entity_name: 'Follow up with Acme Corp', timestamp: new Date(Date.now() - 3600000).toISOString() },
      { id: 'activity-2', action: 'updated', entity_type: 'email', entity_name: 'Proposal for Widget Co', timestamp: new Date(Date.now() - 7200000).toISOString() },
      { id: 'activity-3', action: 'completed', entity_type: 'task', entity_name: 'Review Q3 metrics', timestamp: new Date(Date.now() - 86400000).toISOString() },
    ],
    search: { enabled: true, placeholder: 'Search tasks, entities, documents...', recent_queries: [] },
  })
})

// ============================================================================
// 3. ENTITY 360 ENDPOINTS
// ============================================================================

router.get('/api/v1/entity/:entityType/:entityId', async (c) => {
  const { entityType, entityId } = c.req.param()
  const identity = c.get('identity')
  
  try {
    // Call entity service to fetch entity + relationships + signals + memory
    // In production, this would call EntityServiceClient
    const entity = {
      id: entityId,
      type: entityType,
      tenantId: identity.tenantId,
      name: `${entityType} #${entityId.slice(0, 8)}`,
      data: {
        created_at: new Date(Date.now() - 86400000).toISOString(),
        updated_at: new Date().toISOString(),
      },
      // Relationships: entities this entity connects to
      relationships: [
        { id: 'rel-1', type: 'related_to', target_id: 'entity-2', target_type: 'account' },
      ],
      // Signals: risk/opportunity indicators
      signals: [
        { id: 'sig-1', type: 'risk', title: 'High dormancy', severity: 'medium', confidence: 0.85 },
      ],
      // Memory: contextual history
      memory: [
        { id: 'mem-1', type: 'note', content: 'Last contact 2 weeks ago', timestamp: new Date(Date.now() - 1209600000).toISOString() },
      ],
    }
    
    return c.json(entity)
  } catch (error) {
    return c.json(
      { code: 'ENTITY_ERROR', message: 'Failed to fetch entity' },
      { status: 500 }
    )
  }
})

router.post('/api/v1/entity/search', async (c) => {
  const identity = c.get('identity')
  const { query, limit = 10 } = await c.req.json()
  
  try {
    // Call entity search service
    // In production, this would query the search index
    const results = [
      { id: 'entity-1', type: 'account', name: 'Acme Corp', match_score: 0.95 },
      { id: 'entity-2', type: 'contact', name: 'Acme - John', match_score: 0.87 },
    ].filter(e => e.name.toLowerCase().includes(query?.toLowerCase() || '')).slice(0, limit)
    
    return c.json({
      query,
      results,
      total: results.length,
    })
  } catch (error) {
    return c.json(
      { code: 'SEARCH_ERROR', message: 'Search failed' },
      { status: 500 }
    )
  }
})

// ============================================================================
// 3. MEMORY ENDPOINTS
// ============================================================================

router.post('/api/v1/memory/query', validateRequest(MemoryQueryRequestSchema), async (c) => {
  const identity = c.get('identity')
  const request = c.get('validated') as any
  
  try {
    // Query adaptive memory with decay, links, promotion filters
    // In production, this would call MemoryServiceClient with:
    // - decay: older items weighted lower
    // - links: find related memories
    // - promotion: boost frequently accessed items
    const items = [
      {
        id: 'mem-1',
        scope: request.scope || 'global',
        content: 'Sample memory item',
        created_at: new Date(Date.now() - 604800000).toISOString(),
        accessed_count: 3,
        relevance_score: 0.87,
      },
    ]
    
    return c.json({
      items,
      totalCount: items.length,
      hasMore: false,
    })
  } catch (error) {
    return c.json(
      { code: 'MEMORY_ERROR', message: 'Memory query failed' },
      { status: 500 }
    )
  }
})

router.post('/api/v1/memory/save', async (c) => {
  const identity = c.get('identity')
  const body = await c.req.json()
  
  try {
    // Save to adaptive memory with scoping
    // In production, this would call MemoryServiceClient with scope context
    const memoryId = `mem-${Date.now()}`
    
    return c.json({
      id: memoryId,
      tenantId: identity.tenantId,
      ...body,
      createdAt: new Date().toISOString(),
      createdBy: identity.userId,
    }, 201)
  } catch (error) {
    return c.json(
      { code: 'MEMORY_ERROR', message: 'Failed to save memory' },
      { status: 500 }
    )
  }
})

router.delete('/api/v1/memory/:id', async (c) => {
  const { id } = c.req.param()
  const identity = c.get('identity')
  
  try {
    // Delete memory item
    // In production, this would call MemoryServiceClient with auth check
    
    return c.json({ success: true })
  } catch (error) {
    return c.json(
      { code: 'MEMORY_ERROR', message: 'Failed to delete memory' },
      { status: 500 }
    )
  }
})

// ============================================================================
// 4. CONTINUITY BRIDGE ENDPOINTS (Connectors)
// ============================================================================

router.get('/api/v1/connectors', async (c) => {
  const identity = c.get('identity')
  
  // TODO: Get all connectors for tenant + their status
  return c.json({
    connectors: [],
    totalCount: 0,
    lastSync: new Date().toISOString(),
  })
})

router.get('/api/v1/connectors/:connectorId', async (c) => {
  const { connectorId } = c.req.param()
  
  // TODO: Get specific connector status
  return c.json({
    connectorId,
    provider: 'stripe',
    status: 'connected',
    lastSync: new Date().toISOString(),
  })
})

router.post('/api/v1/connectors/:connectorId/sync', validateRequest(SyncRequestSchema), async (c) => {
  const { connectorId } = c.req.param()
  const { force } = c.get('validated')
  
  // TODO: Trigger sync for connector
  return c.json({ syncing: true })
})

router.post('/api/v1/connectors/authorize', validateRequest(ConnectorConnectRequestSchema), async (c) => {
  const { provider, code } = c.get('validated')
  
  // TODO: Exchange OAuth code for connector access
  return c.json({
    id: 'connector-uuid',
    provider,
    status: 'authorized',
    config: {},
  })
})

// ============================================================================
// 5. SPINE ENDPOINTS
// ============================================================================

router.post('/api/v1/spine/query', validateRequest(SpineQueryRequestSchema), async (c) => {
  const request = c.get('validated')
  
  // TODO: Query Spine events with filters
  return c.json({
    events: [],
    totalCount: 0,
    hasMore: false,
  })
})

router.get('/api/v1/spine/events/:eventId', async (c) => {
  const { eventId } = c.req.param()
  
  // TODO: Get specific event from Spine
  return c.json({
    id: eventId,
    source: 'stripe',
    type: 'payment_intent.succeeded',
    timestamp: new Date().toISOString(),
    payload: {},
  })
})

// ============================================================================
// 6. CAPABILITY ENDPOINTS
// ============================================================================

router.get('/api/v1/capabilities', async (c) => {
  // TODO: List all available capabilities
  return c.json({
    capabilities: [],
    totalCount: 0,
  })
})

router.get('/api/v1/capabilities/:capabilityId', async (c) => {
  const { capabilityId } = c.req.param()
  
  // TODO: Get capability schema
  return c.json({
    id: capabilityId,
    name: 'Example Capability',
    description: 'Does something useful',
    category: 'sales',
    inputs: {},
    outputs: {},
    runtimeType: 'mcp',
  })
})

router.post('/api/v1/capabilities/:capabilityId/execute', validateRequest(CapabilityExecuteRequestSchema), async (c) => {
  const { capabilityId } = c.req.param()
  const { inputs, context } = c.get('validated')
  
  // TODO: Queue capability execution
  return c.json({
    id: 'execution-uuid',
    capabilityId,
    status: 'queued',
    startedAt: new Date().toISOString(),
  })
})

router.get('/api/v1/capabilities/execution/:executionId', async (c) => {
  const { executionId } = c.req.param()
  
  // TODO: Get execution status
  return c.json({
    id: executionId,
    capabilityId: 'cap-uuid',
    status: 'completed',
    outputs: {},
    startedAt: new Date().toISOString(),
    completedAt: new Date().toISOString(),
  })
})

// ============================================================================
// 7. PROPOSAL & APPROVAL ENDPOINTS
// ============================================================================

router.post('/api/v1/proposals', validateRequest(ProposalCreateRequestSchema), async (c) => {
  const { title, description, action, expiresIn } = c.get('validated')
  const identity = c.get('identity')
  
  // TODO: Create proposal
  return c.json({
    id: 'proposal-uuid',
    title,
    description,
    action,
    status: 'pending',
    requestedBy: identity.userId,
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + Number(expiresIn) * 1000).toISOString(),
  })
})

router.get('/api/v1/proposals/:proposalId', async (c) => {
  const { proposalId } = c.req.param()
  
  // TODO: Get proposal
  return c.json({
    id: proposalId,
    title: 'Example Proposal',
    description: 'Do something',
    action: {},
    status: 'pending',
    requestedBy: 'user123',
    createdAt: new Date().toISOString(),
    expiresAt: new Date().toISOString(),
  })
})

router.post('/api/v1/proposals/:proposalId/approve', validateRequest(ProposalApprovalRequestSchema), async (c) => {
  const { proposalId } = c.req.param()
  const { approved, reason } = c.get('validated')
  
  // TODO: Approve/reject proposal and execute action if approved
  return c.json({
    id: proposalId,
    title: 'Example Proposal',
    description: 'Do something',
    action: {},
    status: approved ? 'approved' : 'rejected',
    requestedBy: 'user123',
    createdAt: new Date().toISOString(),
    expiresAt: new Date().toISOString(),
  })
})

// ============================================================================
// 8. SIGNAL & INSIGHT ENDPOINTS
// ============================================================================

router.post('/api/v1/insights/query', validateRequest(InsightQueryRequestSchema), async (c) => {
  const request = c.get('validated')
  
  // TODO: Generate/retrieve insights based on query
  return c.json({
    insights: [],
    totalCount: 0,
    hasMore: false,
  })
})

router.get('/api/v1/insights/:insightId', async (c) => {
  const { insightId } = c.req.param()
  
  // TODO: Get specific insight
  return c.json({
    id: insightId,
    type: 'pattern',
    title: 'Example Insight',
    description: 'Something interesting',
    relatedSignals: [],
    suggestedActions: [],
    createdAt: new Date().toISOString(),
  })
})

// ============================================================================
// 9. TASK ENDPOINTS
// ============================================================================

router.post('/api/v1/tasks', validateRequest(TaskCreateRequestSchema), async (c) => {
  const { title, description, priority, dueDate, relatedEntity } = c.get('validated')
  
  // TODO: Create task
  return c.json({
    id: 'task-uuid',
    title,
    description,
    priority,
    dueDate,
    status: 'open',
    source: 'user',
    createdAt: new Date().toISOString(),
  })
})

router.get('/api/v1/tasks/:taskId', async (c) => {
  const { taskId } = c.req.param()
  
  // TODO: Get task
  return c.json({
    id: taskId,
    title: 'Example Task',
    description: 'Do something',
    priority: 'medium',
    status: 'open',
    source: 'user',
    createdAt: new Date().toISOString(),
  })
})

router.post('/api/v1/tasks/:taskId/complete', async (c) => {
  const { taskId } = c.req.param()
  
  // TODO: Complete task
  return c.json({
    id: taskId,
    title: 'Example Task',
    description: 'Do something',
    priority: 'medium',
    status: 'completed',
    source: 'user',
    createdAt: new Date().toISOString(),
  })
})

// ============================================================================
// 10. CHAT ENDPOINTS (L1 Chat Shell)
// ============================================================================

router.post('/api/v1/chat/threads', async (c) => {
  const { title } = await c.req.json()
  const identity = c.get('identity')
  
  // TODO: Create chat thread
  return c.json({
    id: 'thread-uuid',
    title,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    messageCount: 0,
  })
})

router.post('/api/v1/chat/message', validateRequest(ChatSendMessageRequestSchema), async (c) => {
  const { threadId, content, context } = c.get('validated')
  const identity = c.get('identity')
  
  // TODO: Send message to chat, get AI response
  return c.json({
    message: {
      id: 'msg-uuid',
      threadId,
      role: 'assistant',
      content: 'AI response here',
      sources: [],
      suggestedActions: [],
      createdAt: new Date().toISOString(),
    },
    updatedThread: {
      id: threadId,
      title: 'Thread Title',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messageCount: 2,
    },
  })
})

router.get('/api/v1/chat/history', async (c) => {
  const { threadId, limit, offset } = c.req.query()
  
  // TODO: Get chat history
  return c.json({
    messages: [],
    thread: {
      id: threadId,
      title: 'Thread Title',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messageCount: 0,
    },
    totalCount: 0,
    hasMore: false,
  })
})

router.delete('/api/v1/chat/threads/:threadId', async (c) => {
  const { threadId } = c.req.param()
  
  // TODO: Delete thread
  return c.json({})
})

// ============================================================================
// ERROR HANDLING
// ============================================================================

router.onError((err, c) => {
  console.error('[Gateway Error]', err)
  
  return c.json(
    {
      code: 'INTERNAL_ERROR',
      message: err.message || 'An error occurred',
      timestamp: new Date().toISOString(),
    },
    { status: 500 }
  )
})

export default router
