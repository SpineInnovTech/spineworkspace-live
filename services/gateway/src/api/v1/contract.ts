/**
 * INTEGRATEWISE CONTINUITY BRIDGE v1.0
 * Gateway API Contract - The Single Public Interface
 * 
 * Everything below the Gateway is owned (locked).
 * Everything above the Gateway is replaceable (frontends).
 * 
 * All communication flows through these endpoints ONLY.
 */

import { z } from 'zod'

// ============================================================================
// 1. IDENTITY & AUTHENTICATION
// ============================================================================

export const IdentitySchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  tenantId: z.string().uuid(),
  roles: z.array(z.string()),
  permissions: z.array(z.string()),
})

export type Identity = z.infer<typeof IdentitySchema>

export const AuthRequestSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
})

export const AuthResponseSchema = z.object({
  token: z.string(),
  identity: IdentitySchema,
  tenant: z.object({
    id: z.string().uuid(),
    name: z.string(),
    plan: z.enum(['free', 'pro', 'enterprise']),
  }),
})

// ============================================================================
// 2. ENTITY 360 (Accounts, Contacts, Companies, etc.)
// ============================================================================

export const Entity360RequestSchema = z.object({
  entityType: z.enum(['account', 'contact', 'company', 'opportunity', 'activity']),
  entityId: z.string(),
})

export const Entity360ResponseSchema = z.object({
  id: z.string(),
  type: z.string(),
  name: z.string(),
  data: z.record(z.unknown()),
  relationships: z.array(z.object({
    type: z.string(),
    count: z.number(),
  })),
  signals: z.array(z.object({
    type: z.string(),
    value: z.number(),
    timestamp: z.string().datetime(),
  })),
  memory: z.array(z.object({
    scope: z.enum(['org', 'work', 'personal', 'audit']),
    content: z.string(),
    createdAt: z.string().datetime(),
  })),
})

// ============================================================================
// 3. MEMORY ACCESS (Shared, Scoped, Adaptive)
// ============================================================================

export const MemoryQueryRequestSchema = z.object({
  scope: z.enum(['org', 'work', 'personal', 'audit']),
  query: z.string(),
  limit: z.number().default(10),
  context: z.record(z.unknown()).optional(),
})

export const MemoryItemSchema = z.object({
  id: z.string().uuid(),
  scope: z.enum(['org', 'work', 'personal', 'audit']),
  content: z.string(),
  classification: z.enum(['fact', 'observation', 'insight', 'rule', 'reminder']),
  decay: z.number().default(1.0), // 1.0 = no decay, <1.0 = fading
  links: z.array(z.string()).default([]),
  createdAt: z.string().datetime(),
  lastRetrieved: z.string().datetime().optional(),
  promotionScore: z.number().default(0),
})

export const MemoryQueryResponseSchema = z.object({
  items: z.array(MemoryItemSchema),
  totalCount: z.number(),
  hasMore: z.boolean(),
})

// ============================================================================
// 4. CONTINUITY BRIDGE (Connector Pool, Discovery, Sync)
// ============================================================================

export const ConnectorStatusSchema = z.object({
  connectorId: z.string(),
  provider: z.string(), // stripe, slack, github, hubspot, etc.
  status: z.enum(['connected', 'disconnected', 'error', 'syncing']),
  lastSync: z.string().datetime().optional(),
  nextSync: z.string().datetime().optional(),
  errorMessage: z.string().optional(),
})

export const SyncRequestSchema = z.object({
  connectorId: z.string(),
  force: z.boolean().default(false),
})

export const ConnectorDiscoveryResponseSchema = z.object({
  connectors: z.array(ConnectorStatusSchema),
  totalCount: z.number(),
  lastSync: z.string().datetime().optional(),
})

// ============================================================================
// 5. SPINE INTEGRATION (Adaptive Spine - System of Record)
// ============================================================================

export const SpineEventSchema = z.object({
  id: z.string().uuid(),
  source: z.string(), // stripe, slack, github, etc.
  type: z.string(),
  timestamp: z.string().datetime(),
  payload: z.record(z.unknown()),
  metadata: z.record(z.unknown()).optional(),
})

export const SpineQueryRequestSchema = z.object({
  source: z.string().optional(),
  type: z.string().optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  limit: z.number().default(50),
})

export const SpineQueryResponseSchema = z.object({
  events: z.array(SpineEventSchema),
  totalCount: z.number(),
  hasMore: z.boolean(),
})

// ============================================================================
// 6. CAPABILITY ENGINE (What can be done)
// ============================================================================

export const CapabilitySchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  category: z.string(),
  inputs: z.record(z.object({
    type: z.string(),
    required: z.boolean(),
    description: z.string(),
  })),
  outputs: z.record(z.object({
    type: z.string(),
    description: z.string(),
  })),
  runtimeType: z.enum(['mcp', 'adk', 'workflow', 'agent', 'tool']),
})

export const CapabilityExecuteRequestSchema = z.object({
  capabilityId: z.string(),
  inputs: z.record(z.unknown()),
  context: z.record(z.unknown()).optional(),
})

export const CapabilityExecuteResponseSchema = z.object({
  id: z.string().uuid(),
  capabilityId: z.string(),
  status: z.enum(['queued', 'running', 'completed', 'failed']),
  outputs: z.record(z.unknown()).optional(),
  error: z.string().optional(),
  startedAt: z.string().datetime(),
  completedAt: z.string().datetime().optional(),
})

export const CapabilityDiscoveryResponseSchema = z.object({
  capabilities: z.array(CapabilitySchema),
  totalCount: z.number(),
})

// ============================================================================
// 7. PROPOSALS & APPROVALS (Governance)
// ============================================================================

export const ProposalSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  description: z.string(),
  action: z.record(z.unknown()),
  status: z.enum(['pending', 'approved', 'rejected', 'executed']),
  requestedBy: z.string(),
  createdAt: z.string().datetime(),
  expiresAt: z.string().datetime(),
})

export const ProposalCreateRequestSchema = z.object({
  title: z.string(),
  description: z.string(),
  action: z.record(z.unknown()),
  expiresIn: z.number().default(3600), // seconds
})

export const ProposalApprovalRequestSchema = z.object({
  proposalId: z.string().uuid(),
  approved: z.boolean(),
  reason: z.string().optional(),
})

// ============================================================================
// 8. SIGNALS & INSIGHTS (Context Assembly)
// ============================================================================

export const SignalSchema = z.object({
  id: z.string().uuid(),
  type: z.string(), // renewal_risk, churn_probability, growth_opportunity, etc.
  entityType: z.string(),
  entityId: z.string(),
  value: z.number(),
  confidence: z.number(), // 0-1
  source: z.string(),
  createdAt: z.string().datetime(),
})

export const InsightSchema = z.object({
  id: z.string().uuid(),
  type: z.string(), // pattern, trend, anomaly, recommendation
  title: z.string(),
  description: z.string(),
  relatedSignals: z.array(z.string().uuid()),
  suggestedActions: z.array(z.object({
    capability: z.string(),
    inputs: z.record(z.unknown()),
    priority: z.enum(['low', 'medium', 'high', 'critical']),
  })),
  createdAt: z.string().datetime(),
})

export const InsightQueryRequestSchema = z.object({
  entityType: z.string().optional(),
  entityId: z.string().optional(),
  type: z.string().optional(),
  limit: z.number().default(20),
})

export const InsightQueryResponseSchema = z.object({
  insights: z.array(InsightSchema),
  totalCount: z.number(),
  hasMore: z.boolean(),
})

// ============================================================================
// 9. TASK GENERATION (Automated Task Creation)
// ============================================================================

export const TaskSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  description: z.string(),
  priority: z.enum(['low', 'medium', 'high', 'critical']),
  dueDate: z.string().datetime().optional(),
  status: z.enum(['open', 'in_progress', 'completed', 'cancelled']),
  source: z.string(), // which AI model generated this
  relatedEntity: z.object({
    type: z.string(),
    id: z.string(),
  }).optional(),
  createdAt: z.string().datetime(),
})

export const TaskCreateRequestSchema = z.object({
  title: z.string(),
  description: z.string(),
  priority: z.enum(['low', 'medium', 'high', 'critical']),
  dueDate: z.string().datetime().optional(),
  relatedEntity: z.object({
    type: z.string(),
    id: z.string(),
  }).optional(),
})

// ============================================================================
// 10. CHAT INTERFACE (L1 Chat Shell Communication)
// ============================================================================

export const ChatMessageSchema = z.object({
  id: z.string().uuid(),
  threadId: z.string().uuid(),
  role: z.enum(['user', 'assistant']),
  content: z.string(),
  sources: z.array(z.object({
    type: z.string(),
    data: z.record(z.unknown()),
  })).optional(),
  suggestedActions: z.array(z.object({
    type: z.string(),
    label: z.string(),
    inputs: z.record(z.unknown()),
  })).optional(),
  createdAt: z.string().datetime(),
})

export const ChatThreadSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  messageCount: z.number(),
})

export const ChatSendMessageRequestSchema = z.object({
  threadId: z.string().uuid(),
  content: z.string(),
  context: z.record(z.unknown()).optional(),
})

export const ChatSendMessageResponseSchema = z.object({
  message: ChatMessageSchema,
  updatedThread: ChatThreadSchema,
})

export const ChatHistoryRequestSchema = z.object({
  threadId: z.string().uuid(),
  limit: z.number().default(50),
  offset: z.number().default(0),
})

export const ChatHistoryResponseSchema = z.object({
  messages: z.array(ChatMessageSchema),
  thread: ChatThreadSchema,
  totalCount: z.number(),
  hasMore: z.boolean(),
})

// ============================================================================
// 11. CONNECTORS (Configuration & Status)
// ============================================================================

export const ConnectorConfigSchema = z.object({
  id: z.string(),
  provider: z.string(),
  status: z.enum(['idle', 'authorized', 'failed']),
  authorizeUrl: z.string().optional(),
  config: z.record(z.unknown()).optional(),
})

export const ConnectorConnectRequestSchema = z.object({
  provider: z.string(),
  code: z.string(), // OAuth code from provider
})

// ============================================================================
// 12. ERROR RESPONSES (All Endpoints)
// ============================================================================

export const ErrorResponseSchema = z.object({
  code: z.string(),
  message: z.string(),
  details: z.record(z.unknown()).optional(),
  timestamp: z.string().datetime(),
})

// ============================================================================
// 13. WEBSOCKET MESSAGES (Real-time Sync)
// ============================================================================

export const WebSocketMessageSchema = z.object({
  type: z.enum(['sync', 'signal', 'task', 'memory_update', 'proposal', 'chat']),
  data: z.record(z.unknown()),
  timestamp: z.string().datetime(),
})

// ============================================================================
// 14. API ROUTE EXPORTS (What frontends can call)
// ============================================================================

export const GatewayRoutes = {
  // Auth
  'POST /api/v1/auth/login': { request: AuthRequestSchema, response: AuthResponseSchema },
  'POST /api/v1/auth/logout': { request: z.object({}), response: z.object({}) },
  'GET /api/v1/auth/me': { response: IdentitySchema },

  // Entity 360
  'GET /api/v1/entity/:entityType/:entityId': { response: Entity360ResponseSchema },
  'POST /api/v1/entity/search': { request: z.object({ query: z.string() }), response: z.array(z.record(z.unknown())) },

  // Memory
  'POST /api/v1/memory/query': { request: MemoryQueryRequestSchema, response: MemoryQueryResponseSchema },
  'POST /api/v1/memory/save': { request: MemoryItemSchema.omit({ id: true, createdAt: true, lastRetrieved: true }), response: MemoryItemSchema },
  'DELETE /api/v1/memory/:id': { response: z.object({}) },

  // Continuity Bridge
  'GET /api/v1/connectors': { response: ConnectorDiscoveryResponseSchema },
  'GET /api/v1/connectors/:connectorId': { response: ConnectorStatusSchema },
  'POST /api/v1/connectors/:connectorId/sync': { request: SyncRequestSchema, response: z.object({ syncing: z.boolean() }) },
  'POST /api/v1/connectors/authorize': { request: ConnectorConnectRequestSchema, response: ConnectorConfigSchema },

  // Spine Events
  'POST /api/v1/spine/query': { request: SpineQueryRequestSchema, response: SpineQueryResponseSchema },
  'GET /api/v1/spine/events/:eventId': { response: SpineEventSchema },

  // Capabilities
  'GET /api/v1/capabilities': { response: CapabilityDiscoveryResponseSchema },
  'GET /api/v1/capabilities/:capabilityId': { response: CapabilitySchema },
  'POST /api/v1/capabilities/:capabilityId/execute': { request: CapabilityExecuteRequestSchema, response: CapabilityExecuteResponseSchema },
  'GET /api/v1/capabilities/execution/:executionId': { response: CapabilityExecuteResponseSchema },

  // Proposals & Approvals
  'POST /api/v1/proposals': { request: ProposalCreateRequestSchema, response: ProposalSchema },
  'GET /api/v1/proposals/:proposalId': { response: ProposalSchema },
  'POST /api/v1/proposals/:proposalId/approve': { request: ProposalApprovalRequestSchema, response: ProposalSchema },

  // Signals & Insights
  'POST /api/v1/insights/query': { request: InsightQueryRequestSchema, response: InsightQueryResponseSchema },
  'GET /api/v1/insights/:insightId': { response: InsightSchema },

  // Tasks
  'POST /api/v1/tasks': { request: TaskCreateRequestSchema, response: TaskSchema },
  'GET /api/v1/tasks/:taskId': { response: TaskSchema },
  'POST /api/v1/tasks/:taskId/complete': { response: TaskSchema },

  // Chat
  'POST /api/v1/chat/threads': { request: z.object({ title: z.string() }), response: ChatThreadSchema },
  'POST /api/v1/chat/message': { request: ChatSendMessageRequestSchema, response: ChatSendMessageResponseSchema },
  'GET /api/v1/chat/history': { request: ChatHistoryRequestSchema, response: ChatHistoryResponseSchema },
  'DELETE /api/v1/chat/threads/:threadId': { response: z.object({}) },

  // WebSocket
  'WS /api/v1/ws': { message: WebSocketMessageSchema },
} as const

export type GatewayRoutes = typeof GatewayRoutes
