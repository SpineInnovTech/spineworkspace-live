/**
 * Capability Resolver Service
 * 
 * Sits between Gateway and Platform
 * Determines which capabilities a frontend needs
 * Provides selective access to backend capabilities
 * 
 * Key Insight: Not every frontend needs every capability
 * - Brainstorming workspace: Memory, Entity360, Chat
 * - Customer Success: Entity360, Signals, Timeline, Approvals
 * - Developer: MCP, ADK, Workflows, Logs
 * - Executive: Metrics, Insights, Goals, Predictions
 * - AI Twin: Everything
 * 
 * The backend is capable of everything.
 * The frontend declares what it needs.
 * The resolver makes it efficient.
 */

import { Hono } from 'hono'
import { z } from 'zod'

// Feature Manifest: Declares what capabilities a frontend needs
const FeatureManifestSchema = z.object({
  projectId: z.string(),
  frontendId: z.string(),
  frontendType: z.enum([
    'brainstorming',
    'customer-success',
    'developer',
    'executive',
    'twin',
    'custom'
  ]),
  capabilities: z.array(z.string()), // e.g., ['entity360', 'memory', 'chat']
  projections: z.array(z.string()).optional(), // e.g., ['workbench', 'timeline']
  metadata: z.record(z.string(), z.any()).optional(),
})

type FeatureManifest = z.infer<typeof FeatureManifestSchema>

// Predefined Feature Manifests for known frontends
const FEATURE_MANIFESTS: Record<string, FeatureManifest> = {
  'brainstorming': {
    projectId: 'default',
    frontendId: 'brainstorming',
    frontendType: 'brainstorming',
    capabilities: [
      'memory',
      'entity360',
      'search',
      'notes',
      'tasks',
      'chat',
      'signals',
    ],
    projections: ['workbench', 'brainstorm-canvas', 'memory-browser'],
    metadata: {
      description: 'Human-centered brainstorming workspace',
      layers: ['memory', 'context', 'chat'],
    },
  },

  'customer-success': {
    projectId: 'default',
    frontendId: 'customer-success',
    frontendType: 'customer-success',
    capabilities: [
      'entity360',
      'signals',
      'insights',
      'timeline',
      'renewal',
      'health-score',
      'approvals',
      'tasks',
    ],
    projections: ['account-view', 'timeline-view', 'health-dashboard', 'renewal-forecast'],
    metadata: {
      description: 'Customer Success management interface',
      layers: ['entity', 'signals', 'governance'],
      excludes: ['mcp', 'adk', 'workflows', 'agents'],
    },
  },

  'developer': {
    projectId: 'default',
    frontendId: 'developer',
    frontendType: 'developer',
    capabilities: [
      'mcp',
      'adk',
      'workflow-runtime',
      'registry',
      'logs',
      'schema-discovery',
      'capability-catalog',
      'connectors',
    ],
    projections: ['workspace', 'logs-viewer', 'schema-browser', 'test-harness'],
    metadata: {
      description: 'Developer console for MCP, ADK, and integrations',
      layers: ['runtime', 'registry', 'logs'],
      excludes: ['customer-data', 'forecasting', 'executive-metrics'],
    },
  },

  'executive': {
    projectId: 'default',
    frontendId: 'executive',
    frontendType: 'executive',
    capabilities: [
      'metrics',
      'goals',
      'insights',
      'predictions',
      'revenue-tracking',
      'performance',
      'approvals',
      'alerts',
    ],
    projections: ['dashboard', 'goals-view', 'forecast-view', 'alerts-view'],
    metadata: {
      description: 'Executive dashboard and metrics',
      layers: ['insights', 'metrics', 'governance'],
      excludes: ['mcp', 'adk', 'technical-logs', 'developer-tools'],
    },
  },

  'twin': {
    projectId: 'default',
    frontendId: 'twin',
    frontendType: 'twin',
    capabilities: [
      'memory',
      'entity360',
      'context',
      'capabilities',
      'adk',
      'mcp',
      'workflows',
      'agents',
      'governance',
      'signals',
      'insights',
      'chat',
      'tasks',
      'timeline',
      'connectors',
    ],
    projections: ['twin-interface', 'ai-dashboard', 'memory-browser', 'capability-explorer'],
    metadata: {
      description: 'AI Twin with full platform access',
      layers: ['everything'],
      note: 'Accesses most of the platform - the full experience',
    },
  },
}

// Capability Registry: Defines what each capability requires
const CAPABILITY_REGISTRY: Record<string, {
  name: string
  description: string
  layers: string[]
  requires: string[]
  optional: string[]
  rateLimit: number // requests per second
}> = {
  memory: {
    name: 'Adaptive Memory',
    description: 'Query, save, and manage scoped memory',
    layers: ['memory'],
    requires: ['auth'],
    optional: ['entity360'],
    rateLimit: 100,
  },
  entity360: {
    name: 'Entity 360',
    description: 'Full entity context with signals and relationships',
    layers: ['entity', 'context', 'signals'],
    requires: ['auth'],
    optional: ['memory', 'timeline'],
    rateLimit: 50,
  },
  chat: {
    name: 'Chat Interface',
    description: 'AI-powered chat with context awareness',
    layers: ['chat', 'context', 'ai-router'],
    requires: ['auth', 'entity360'],
    optional: ['memory', 'connectors'],
    rateLimit: 100,
  },
  signals: {
    name: 'Signals Engine',
    description: 'Detect patterns and anomalies in events',
    layers: ['signals', 'spine'],
    requires: ['auth'],
    optional: ['entity360', 'memory'],
    rateLimit: 200,
  },
  insights: {
    name: 'Insights Engine',
    description: 'Generate actionable insights from data',
    layers: ['insights', 'context', 'ai-router'],
    requires: ['auth', 'signals'],
    optional: ['memory', 'entity360'],
    rateLimit: 50,
  },
  mcp: {
    name: 'Model Context Protocol',
    description: 'Access to 200+ data sources via MCP',
    layers: ['runtime', 'connectors'],
    requires: ['auth'],
    optional: ['schema-discovery'],
    rateLimit: 100,
  },
  adk: {
    name: 'Agent Development Kit',
    description: 'Build and test agents',
    layers: ['runtime', 'adk'],
    requires: ['auth'],
    optional: ['mcp', 'workflows'],
    rateLimit: 50,
  },
  workflows: {
    name: 'Workflow Runtime',
    description: 'Execute multi-step workflows',
    layers: ['runtime', 'workflows'],
    requires: ['auth', 'governance'],
    optional: ['adk', 'mcp'],
    rateLimit: 50,
  },
  approvals: {
    name: 'Governance & Approvals',
    description: 'Human-in-the-loop approvals and proposals',
    layers: ['governance'],
    requires: ['auth'],
    optional: ['entity360', 'tasks'],
    rateLimit: 100,
  },
  timeline: {
    name: 'Timeline & History',
    description: 'Event history and timeline visualization',
    layers: ['spine', 'timeline'],
    requires: ['auth'],
    optional: ['entity360', 'signals'],
    rateLimit: 100,
  },
  logs: {
    name: 'Logs & Observability',
    description: 'Access to platform and execution logs',
    layers: ['observability'],
    requires: ['auth'],
    optional: ['schema-discovery'],
    rateLimit: 200,
  },
  registry: {
    name: 'Capability Registry',
    description: 'Discovery of capabilities, connectors, schemas',
    layers: ['registry'],
    requires: ['auth'],
    optional: [],
    rateLimit: 500,
  },
  connectors: {
    name: 'Connector Management',
    description: 'Connect and manage 100+ data sources',
    layers: ['continuity-bridge'],
    requires: ['auth'],
    optional: [],
    rateLimit: 50,
  },
  tasks: {
    name: 'Task Management',
    description: 'Create, track, and complete tasks',
    layers: ['tasks'],
    requires: ['auth'],
    optional: ['entity360', 'approvals'],
    rateLimit: 100,
  },
  search: {
    name: 'Unified Search',
    description: 'Full-text search across all data',
    layers: ['spine', 'search'],
    requires: ['auth'],
    optional: ['entity360', 'memory'],
    rateLimit: 100,
  },
}

const app = new Hono()

/**
 * POST /resolve
 * 
 * Resolve which capabilities a frontend needs based on:
 * 1. Frontend type (brainstorming, customer-success, etc.)
 * 2. Custom capability list
 * 3. User permissions
 * 
 * Returns a Projection Manifest with:
 * - Allowed capabilities
 * - Required layers
 * - Rate limits
 * - API routes to call
 */
app.post('/resolve', async (c) => {
  try {
    const body = await c.req.json()
    const {
      frontendType,
      customCapabilities,
      userId,
      projectId,
    } = body

    // Get the base feature manifest
    let manifest = FEATURE_MANIFESTS[frontendType] || FEATURE_MANIFESTS['custom']

    // Allow custom capability overrides
    if (customCapabilities) {
      manifest = {
        ...manifest,
        capabilities: customCapabilities,
      }
    }

    // Validate each capability
    const resolvedCapabilities = manifest.capabilities.map((cap) => {
      const capability = CAPABILITY_REGISTRY[cap]
      if (!capability) {
        return {
          name: cap,
          status: 'unknown',
          available: false,
        }
      }

      return {
        name: cap,
        description: capability.description,
        layers: capability.layers,
        rateLimit: capability.rateLimit,
        status: 'available',
        available: true,
        gateway_endpoints: getEndpointsForCapability(cap),
      }
    })

    // Calculate required layers (deduplicated)
    const requiredLayers = Array.from(
      new Set(
        resolvedCapabilities
          .filter((c) => c.available)
          .flatMap((c) => c.layers)
      )
    )

    // Calculate aggregate rate limit (minimum across all capabilities)
    const aggregateRateLimit = Math.min(
      ...resolvedCapabilities
        .filter((c) => c.available)
        .map((c) => c.rateLimit)
    )

    const projectionManifest = {
      frontendType,
      frontendId: manifest.frontendId,
      projectId,
      userId,
      capabilities: resolvedCapabilities,
      projections: manifest.projections,
      layers: {
        required: requiredLayers,
        total: requiredLayers.length,
      },
      rateLimit: {
        perSecond: aggregateRateLimit,
        globalQuota: aggregateRateLimit * 60 * 60, // per hour
      },
      metadata: manifest.metadata,
      timestamp: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24h TTL
    }

    return c.json(projectionManifest)
  } catch (error) {
    console.error('[CapabilityResolver] Error:', error)
    return c.json(
      { error: 'Failed to resolve capabilities' },
      { status: 400 }
    )
  }
})

/**
 * GET /manifest/:frontendType
 * Get a predefined feature manifest for a frontend type
 */
app.get('/manifest/:frontendType', (c) => {
  const frontendType = c.req.param('frontendType')
  const manifest = FEATURE_MANIFESTS[frontendType]

  if (!manifest) {
    return c.json(
      { error: 'Unknown frontend type' },
      { status: 404 }
    )
  }

  return c.json(manifest)
})

/**
 * GET /capabilities
 * List all available capabilities with their requirements
 */
app.get('/capabilities', (c) => {
  return c.json({
    total: Object.keys(CAPABILITY_REGISTRY).length,
    capabilities: Object.entries(CAPABILITY_REGISTRY).map(([key, value]) => ({
      id: key,
      ...value,
    })),
  })
})

/**
 * POST /validate
 * Validate a feature manifest against current platform state
 */
app.post('/validate', async (c) => {
  try {
    const manifest = await c.req.json() as FeatureManifest
    FeatureManifestSchema.parse(manifest)

    const issues: string[] = []

    // Check each capability
    for (const cap of manifest.capabilities) {
      if (!CAPABILITY_REGISTRY[cap]) {
        issues.push(`Unknown capability: ${cap}`)
      }
    }

    return c.json({
      valid: issues.length === 0,
      issues,
      manifest,
    })
  } catch (error) {
    return c.json(
      { error: 'Invalid manifest', details: error },
      { status: 400 }
    )
  }
})

/**
 * Helper: Map capability to Gateway endpoints
 */
function getEndpointsForCapability(capability: string): string[] {
  const endpointMap: Record<string, string[]> = {
    memory: [
      'POST /api/v1/memory/query',
      'POST /api/v1/memory/save',
      'DELETE /api/v1/memory/:id',
    ],
    entity360: [
      'GET /api/v1/entity/:type/:id',
      'POST /api/v1/entity/search',
    ],
    chat: [
      'POST /api/v1/chat/threads',
      'POST /api/v1/chat/message',
      'GET /api/v1/chat/history',
      'DELETE /api/v1/chat/threads/:id',
    ],
    signals: [
      'POST /api/v1/insights/query',
      'GET /api/v1/insights/:id',
    ],
    insights: [
      'POST /api/v1/insights/query',
      'GET /api/v1/insights/:id',
    ],
    mcp: [
      'GET /api/v1/capabilities',
      'GET /api/v1/capabilities/:id',
      'POST /api/v1/capabilities/:id/execute',
    ],
    approvals: [
      'POST /api/v1/proposals',
      'GET /api/v1/proposals/:id',
      'POST /api/v1/proposals/:id/approve',
    ],
    tasks: [
      'POST /api/v1/tasks',
      'GET /api/v1/tasks/:id',
      'POST /api/v1/tasks/:id/complete',
    ],
    connectors: [
      'GET /api/v1/connectors',
      'GET /api/v1/connectors/:id',
      'POST /api/v1/connectors/:id/sync',
      'POST /api/v1/connectors/authorize',
    ],
    timeline: [
      'POST /api/v1/spine/query',
      'GET /api/v1/spine/events/:id',
    ],
  }

  return endpointMap[capability] || []
}

export default app
