/**
 * Projection Registry Service
 * 
 * Manages how capabilities are presented to frontends
 * A Projection is a curated view of capabilities
 * 
 * Different frontends see different projections:
 * - Brainstorming workspace uses: Memory, Entity360, Chat projections
 * - Customer Success uses: Health, Renewal, Timeline projections
 * - Developer uses: MCP, Schema, Registry projections
 * - Executive uses: Metrics, Goals, Forecast projections
 * 
 * Same backend capabilities, different presentations.
 */

import { Hono } from 'hono'
import { z } from 'zod'

// Projection schema
const ProjectionSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  type: z.string(), // e.g., 'workbench', 'dashboard', 'console'
  capabilities: z.array(z.string()), // Capabilities this projection uses
  navigation: z.array(z.object({
    label: z.string(),
    route: z.string(),
    icon: z.string().optional(),
  })),
  permissions: z.array(z.string()).optional(), // Required permissions
  widgets: z.array(z.object({
    id: z.string(),
    component: z.string(),
    capabilities: z.array(z.string()),
    configuration: z.record(z.any()).optional(),
  })).optional(),
  commands: z.array(z.object({
    id: z.string(),
    name: z.string(),
    capabilities: z.array(z.string()),
    handler: z.string().optional(),
  })).optional(),
  theme: z.object({
    colors: z.record(z.string()).optional(),
    layout: z.string().optional(),
  }).optional(),
})

type Projection = z.infer<typeof ProjectionSchema>

// Predefined Projections
const PROJECTIONS: Record<string, Projection> = {
  // Brainstorming Workspace Projections
  'brainstorm-workbench': {
    id: 'brainstorm-workbench',
    name: 'Brainstorm Workbench',
    description: 'Collaborative brainstorming and ideation canvas',
    type: 'workbench',
    capabilities: ['memory', 'entity360', 'chat', 'notes', 'tasks'],
    navigation: [
      { label: 'Canvas', route: '/canvas', icon: 'canvas' },
      { label: 'Memory', route: '/memory', icon: 'brain' },
      { label: 'Chat', route: '/chat', icon: 'message' },
      { label: 'Notes', route: '/notes', icon: 'notepad' },
      { label: 'Tasks', route: '/tasks', icon: 'checklist' },
    ],
    widgets: [
      {
        id: 'canvas-widget',
        component: 'BrainstormCanvas',
        capabilities: ['memory', 'tasks'],
        configuration: { gridSize: 20, maxItems: 500 },
      },
      {
        id: 'memory-sidebar',
        component: 'MemorySidebar',
        capabilities: ['memory', 'search'],
      },
      {
        id: 'chat-widget',
        component: 'ChatPanel',
        capabilities: ['chat', 'entity360'],
      },
    ],
  },

  // Customer Success Projections
  'account-health': {
    id: 'account-health',
    name: 'Account Health Dashboard',
    description: 'Overview of account health, signals, and risks',
    type: 'dashboard',
    capabilities: ['entity360', 'signals', 'health-score', 'timeline'],
    navigation: [
      { label: 'Health', route: '/health', icon: 'activity' },
      { label: 'Signals', route: '/signals', icon: 'radar' },
      { label: 'Timeline', route: '/timeline', icon: 'history' },
      { label: 'Tasks', route: '/tasks', icon: 'checklist' },
    ],
    permissions: ['view:accounts', 'view:signals'],
    widgets: [
      {
        id: 'health-card',
        component: 'HealthCard',
        capabilities: ['health-score'],
      },
      {
        id: 'signals-timeline',
        component: 'SignalsTimeline',
        capabilities: ['signals', 'timeline'],
      },
      {
        id: 'entity-summary',
        component: 'EntitySummary',
        capabilities: ['entity360'],
      },
    ],
  },

  'renewal-forecast': {
    id: 'renewal-forecast',
    name: 'Renewal Forecast',
    description: 'Predict renewal outcomes and create action plans',
    type: 'dashboard',
    capabilities: ['entity360', 'insights', 'renewal', 'approvals'],
    navigation: [
      { label: 'Forecast', route: '/forecast', icon: 'chart' },
      { label: 'Actions', route: '/actions', icon: 'lightning' },
      { label: 'Approvals', route: '/approvals', icon: 'check' },
    ],
    widgets: [
      {
        id: 'renewal-score',
        component: 'RenewalScore',
        capabilities: ['renewal', 'insights'],
      },
      {
        id: 'action-planner',
        component: 'ActionPlanner',
        capabilities: ['tasks', 'approvals'],
      },
    ],
  },

  // Developer Projections
  'mcp-console': {
    id: 'mcp-console',
    name: 'MCP Console',
    description: 'Manage and test Model Context Protocol connections',
    type: 'console',
    capabilities: ['mcp', 'connectors', 'logs', 'schema-discovery'],
    navigation: [
      { label: 'Sources', route: '/sources', icon: 'database' },
      { label: 'Schema', route: '/schema', icon: 'brackets' },
      { label: 'Test', route: '/test', icon: 'flask' },
      { label: 'Logs', route: '/logs', icon: 'terminal' },
    ],
    permissions: ['admin:mcp', 'admin:connectors'],
    widgets: [
      {
        id: 'source-manager',
        component: 'SourceManager',
        capabilities: ['mcp', 'connectors'],
      },
      {
        id: 'schema-viewer',
        component: 'SchemaViewer',
        capabilities: ['schema-discovery'],
      },
      {
        id: 'logs-viewer',
        component: 'LogsViewer',
        capabilities: ['logs'],
      },
    ],
    commands: [
      {
        id: 'test-connection',
        name: 'Test Connection',
        capabilities: ['mcp'],
      },
      {
        id: 'discover-schema',
        name: 'Discover Schema',
        capabilities: ['schema-discovery'],
      },
    ],
  },

  'workflow-editor': {
    id: 'workflow-editor',
    name: 'Workflow Editor',
    description: 'Build and test workflows using ADK and MCP',
    type: 'console',
    capabilities: ['adk', 'workflows', 'mcp', 'logs'],
    navigation: [
      { label: 'Editor', route: '/editor', icon: 'edit' },
      { label: 'Test', route: '/test', icon: 'play' },
      { label: 'Logs', route: '/logs', icon: 'terminal' },
      { label: 'Gallery', route: '/gallery', icon: 'gallery' },
    ],
    widgets: [
      {
        id: 'canvas',
        component: 'WorkflowCanvas',
        capabilities: ['workflows', 'adk'],
      },
      {
        id: 'config-panel',
        component: 'ConfigPanel',
        capabilities: ['adk'],
      },
    ],
  },

  // Executive Projections
  'executive-dashboard': {
    id: 'executive-dashboard',
    name: 'Executive Dashboard',
    description: 'High-level metrics, goals, and business intelligence',
    type: 'dashboard',
    capabilities: ['metrics', 'goals', 'insights', 'predictions'],
    navigation: [
      { label: 'Dashboard', route: '/', icon: 'chart' },
      { label: 'Goals', route: '/goals', icon: 'target' },
      { label: 'Forecasts', route: '/forecasts', icon: 'trend' },
      { label: 'Alerts', route: '/alerts', icon: 'bell' },
    ],
    permissions: ['view:metrics', 'view:goals'],
    widgets: [
      {
        id: 'kpi-cards',
        component: 'KPICards',
        capabilities: ['metrics'],
      },
      {
        id: 'forecast-chart',
        component: 'ForecastChart',
        capabilities: ['predictions', 'insights'],
      },
      {
        id: 'goals-tracker',
        component: 'GoalsTracker',
        capabilities: ['goals', 'metrics'],
      },
    ],
  },

  // AI Twin Projections
  'twin-interface': {
    id: 'twin-interface',
    name: 'AI Twin Interface',
    description: 'Full AI Twin experience with all capabilities',
    type: 'workbench',
    capabilities: [
      'memory',
      'entity360',
      'context',
      'chat',
      'mcp',
      'adk',
      'workflows',
      'signals',
      'insights',
      'approvals',
    ],
    navigation: [
      { label: 'Twin', route: '/', icon: 'robot' },
      { label: 'Memory', route: '/memory', icon: 'brain' },
      { label: 'Capabilities', route: '/capabilities', icon: 'zap' },
      { label: 'Governance', route: '/governance', icon: 'shield' },
      { label: 'Logs', route: '/logs', icon: 'terminal' },
    ],
    widgets: [
      {
        id: 'twin-chat',
        component: 'TwinChat',
        capabilities: ['chat', 'memory', 'context'],
      },
      {
        id: 'capability-explorer',
        component: 'CapabilityExplorer',
        capabilities: ['mcp', 'adk', 'workflows'],
      },
      {
        id: 'memory-browser',
        component: 'MemoryBrowser',
        capabilities: ['memory', 'context'],
      },
    ],
  },
}

const app = new Hono()

/**
 * GET /projections
 * List all available projections
 */
app.get('/projections', (c) => {
  return c.json({
    total: Object.keys(PROJECTIONS).length,
    projections: Object.entries(PROJECTIONS).map(([key, proj]) => ({
      id: proj.id,
      name: proj.name,
      description: proj.description,
      type: proj.type,
      capabilities: proj.capabilities,
    })),
  })
})

/**
 * GET /projections/:id
 * Get a specific projection with full details
 */
app.get('/projections/:id', (c) => {
  const id = c.req.param('id')
  const projection = PROJECTIONS[id]

  if (!projection) {
    return c.json(
      { error: 'Projection not found' },
      { status: 404 }
    )
  }

  return c.json(projection)
})

/**
 * GET /projections/for/:frontendType
 * Get projections recommended for a frontend type
 */
app.get('/projections/for/:frontendType', (c) => {
  const frontendType = c.req.param('frontendType')

  const projectionsByType: Record<string, string[]> = {
    'brainstorming': ['brainstorm-workbench'],
    'customer-success': ['account-health', 'renewal-forecast'],
    'developer': ['mcp-console', 'workflow-editor'],
    'executive': ['executive-dashboard'],
    'twin': ['twin-interface'],
  }

  const projectionIds = projectionsByType[frontendType] || []
  const projections = projectionIds
    .map((id) => PROJECTIONS[id])
    .filter(Boolean)

  return c.json({
    frontendType,
    projections,
  })
})

/**
 * POST /render
 * Get a fully rendered projection manifest for a frontend
 * 
 * Input:
 *   - projectionId: The projection to render
 *   - userId: User ID (for personalization)
 *   - theme: Optional theme overrides
 * 
 * Output:
 *   - Full projection with resolved capabilities
 *   - Navigation structure
 *   - Widgets configuration
 *   - Commands available
 */
app.post('/render', async (c) => {
  try {
    const { projectionId, userId, theme: customTheme } = await c.req.json()
    const projection = PROJECTIONS[projectionId]

    if (!projection) {
      return c.json(
        { error: 'Projection not found' },
        { status: 404 }
      )
    }

    const rendered = {
      ...projection,
      theme: {
        ...projection.theme,
        ...customTheme,
      },
      metadata: {
        renderedAt: new Date().toISOString(),
        userId,
        version: '1.0',
      },
    }

    return c.json(rendered)
  } catch (error) {
    console.error('[ProjectionRegistry] Render error:', error)
    return c.json(
      { error: 'Failed to render projection' },
      { status: 400 }
    )
  }
})

/**
 * POST /custom
 * Create a custom projection for a frontend
 */
app.post('/custom', async (c) => {
  try {
    const customProjection = await c.req.json()
    ProjectionSchema.parse(customProjection)

    // In production, save to database
    // For now, return validated projection

    return c.json({
      saved: true,
      projection: customProjection,
      message: 'Custom projection created. Save to database before use.',
    })
  } catch (error) {
    console.error('[ProjectionRegistry] Custom projection error:', error)
    return c.json(
      { error: 'Invalid projection schema', details: error },
      { status: 400 }
    )
  }
})

export default app
