/**
 * Projection Engine Service
 * ========================
 * 
 * The single point of orchestration for all frontend experiences.
 * After authentication, every frontend talks ONLY to the Projection Engine.
 * 
 * The Projection Engine:
 * - Resolves the requested projection (Brainstorm, CSM, Executive, Developer, Twin)
 * - Queries the Capability Resolver for available capabilities
 * - Loads the Layout Resolver for UI structure
 * - Loads the Navigation Resolver for routing
 * - Loads the Widget Resolver for component definitions
 * - Loads the Command Resolver for actions
 * - Returns a complete operational projection
 * 
 * Frontend never knows backend topology.
 * Frontend only asks: "What is my projection?"
 * 
 * Architecture: Continuity Platform → Projection Engine → Products
 */

import { Router } from 'itty-router'

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

export interface ProjectionRequest {
  frontendType: 'brainstorm' | 'customer-success' | 'executive' | 'developer' | 'twin' | 'custom'
  userId: string
  customProjectionId?: string
}

export interface LayoutDefinition {
  id: string
  type: 'grid' | 'flex' | 'tabs' | 'sidebar' | 'canvas'
  sections: LayoutSection[]
  responsive: ResponsiveConfig
}

export interface LayoutSection {
  id: string
  name: string
  component: string
  position: 'header' | 'sidebar' | 'main' | 'footer'
  width?: string
  height?: string
}

export interface ResponsiveConfig {
  mobile: Breakpoint
  tablet: Breakpoint
  desktop: Breakpoint
}

export interface Breakpoint {
  gridCols: number
  stackDirection: 'horizontal' | 'vertical'
}

export interface NavigationDefinition {
  id: string
  projectionId: string
  primary: NavItem[]
  secondary?: NavItem[]
  contextMenu?: NavItem[]
}

export interface NavItem {
  id: string
  label: string
  route: string
  icon?: string
  badge?: string
  children?: NavItem[]
  requiredCapabilities?: string[]
}

export interface WidgetDefinition {
  id: string
  name: string
  component: string
  requiredCapabilities: string[]
  defaultSize: 'small' | 'medium' | 'large' | 'full'
  configurable: boolean
  props?: Record<string, unknown>
}

export interface CommandDefinition {
  id: string
  name: string
  icon?: string
  action: string
  requiredCapabilities: string[]
  confirmation?: boolean
  batchable?: boolean
}

export interface ProjectionDefinition {
  id: string
  name: string
  description: string
  capabilities: string[]
  layout: LayoutDefinition
  navigation: NavigationDefinition
  widgets: WidgetDefinition[]
  commands: CommandDefinition[]
  permissions: string[]
  routes: string[]
  platformUsage: number // percentage
  icon?: string
  color?: string
}

export interface ProjectionResponse {
  projection: ProjectionDefinition
  capabilityStatus: CapabilityStatus[]
  rateLimit: RateLimitConfig
  user: {
    id: string
    permissions: string[]
  }
}

export interface CapabilityStatus {
  name: string
  available: boolean
  endpoint: string
  rateLimit: number
}

export interface RateLimitConfig {
  requestsPerSecond: number
  requestsPerHour: number
  burstLimit: number
}

// ============================================================================
// PROJECTION DEFINITIONS
// ============================================================================

const PROJECTIONS: Record<string, ProjectionDefinition> = {
  brainstorm: {
    id: 'brainstorm',
    name: 'Brainstorming Workspace',
    description: 'Collaborative ideation and note-taking',
    capabilities: ['memory', 'chat', 'entity360', 'search', 'tasks'],
    layout: {
      id: 'brainstorm-layout',
      type: 'flex',
      sections: [
        {
          id: 'header',
          name: 'Workspace Header',
          component: 'BrainstormHeader',
          position: 'header',
        },
        {
          id: 'sidebar',
          name: 'Memory Browser',
          component: 'MemoryBrowser',
          position: 'sidebar',
          width: '300px',
        },
        {
          id: 'main',
          name: 'Ideation Canvas',
          component: 'IdeationCanvas',
          position: 'main',
        },
      ],
      responsive: {
        mobile: { gridCols: 1, stackDirection: 'vertical' },
        tablet: { gridCols: 2, stackDirection: 'vertical' },
        desktop: { gridCols: 3, stackDirection: 'horizontal' },
      },
    },
    navigation: {
      id: 'brainstorm-nav',
      projectionId: 'brainstorm',
      primary: [
        { id: 'ideas', label: 'Ideas', route: '/brainstorm/ideas' },
        { id: 'memory', label: 'Memory', route: '/brainstorm/memory' },
        { id: 'chat', label: 'Chat', route: '/brainstorm/chat' },
        { id: 'tasks', label: 'Tasks', route: '/brainstorm/tasks' },
      ],
    },
    widgets: [
      {
        id: 'idea-card',
        name: 'Idea Card',
        component: 'IdeaCard',
        requiredCapabilities: ['memory'],
        defaultSize: 'medium',
        configurable: true,
      },
      {
        id: 'chat-widget',
        name: 'AI Chat',
        component: 'ChatWidget',
        requiredCapabilities: ['chat'],
        defaultSize: 'large',
        configurable: true,
      },
      {
        id: 'memory-timeline',
        name: 'Memory Timeline',
        component: 'MemoryTimeline',
        requiredCapabilities: ['memory'],
        defaultSize: 'full',
        configurable: false,
      },
    ],
    commands: [
      {
        id: 'save-idea',
        name: 'Save Idea',
        icon: 'save',
        action: 'memory.save',
        requiredCapabilities: ['memory'],
      },
      {
        id: 'create-task',
        name: 'Create Task',
        icon: 'plus',
        action: 'tasks.create',
        requiredCapabilities: ['tasks'],
      },
      {
        id: 'search-ideas',
        name: 'Search Ideas',
        icon: 'search',
        action: 'search.query',
        requiredCapabilities: ['search'],
      },
    ],
    permissions: ['brainstorm-user'],
    routes: ['/brainstorm', '/brainstorm/ideas', '/brainstorm/memory', '/brainstorm/chat', '/brainstorm/tasks'],
    platformUsage: 20,
    icon: 'lightbulb',
    color: '#FFB84D',
  },

  'customer-success': {
    id: 'customer-success',
    name: 'Customer Success Platform',
    description: 'Account management and renewal prediction',
    capabilities: ['entity360', 'signals', 'timeline', 'health-score', 'renewal', 'insights', 'approvals', 'tasks'],
    layout: {
      id: 'csm-layout',
      type: 'grid',
      sections: [
        {
          id: 'header',
          name: 'CSM Header',
          component: 'CSMHeader',
          position: 'header',
        },
        {
          id: 'sidebar',
          name: 'Account Navigation',
          component: 'AccountNav',
          position: 'sidebar',
          width: '280px',
        },
        {
          id: 'main',
          name: 'Account Details',
          component: 'AccountDetails',
          position: 'main',
        },
      ],
      responsive: {
        mobile: { gridCols: 1, stackDirection: 'vertical' },
        tablet: { gridCols: 2, stackDirection: 'vertical' },
        desktop: { gridCols: 3, stackDirection: 'horizontal' },
      },
    },
    navigation: {
      id: 'csm-nav',
      projectionId: 'customer-success',
      primary: [
        { id: 'accounts', label: 'Accounts', route: '/csm/accounts' },
        { id: 'health', label: 'Health', route: '/csm/health' },
        { id: 'renewals', label: 'Renewals', route: '/csm/renewals' },
        { id: 'signals', label: 'Signals', route: '/csm/signals' },
        { id: 'timeline', label: 'Timeline', route: '/csm/timeline' },
      ],
    },
    widgets: [
      {
        id: 'health-card',
        name: 'Health Score',
        component: 'HealthCard',
        requiredCapabilities: ['health-score'],
        defaultSize: 'medium',
        configurable: true,
      },
      {
        id: 'renewal-forecast',
        name: 'Renewal Forecast',
        component: 'RenewalForecast',
        requiredCapabilities: ['renewal', 'insights'],
        defaultSize: 'large',
        configurable: true,
      },
      {
        id: 'signals-panel',
        name: 'Risk Signals',
        component: 'SignalsPanel',
        requiredCapabilities: ['signals'],
        defaultSize: 'large',
        configurable: true,
      },
    ],
    commands: [
      {
        id: 'create-qbr',
        name: 'Schedule QBR',
        icon: 'calendar',
        action: 'qbr.schedule',
        requiredCapabilities: ['entity360', 'timeline'],
      },
      {
        id: 'propose-renewal',
        name: 'Propose Renewal',
        icon: 'send',
        action: 'renewal.propose',
        requiredCapabilities: ['renewal', 'approvals'],
        confirmation: true,
      },
      {
        id: 'create-task',
        name: 'Create Task',
        icon: 'plus',
        action: 'tasks.create',
        requiredCapabilities: ['tasks'],
      },
    ],
    permissions: ['csm', 'ae', 'admin'],
    routes: ['/csm', '/csm/accounts', '/csm/health', '/csm/renewals', '/csm/signals', '/csm/timeline'],
    platformUsage: 45,
    icon: 'users',
    color: '#4A90E2',
  },

  executive: {
    id: 'executive',
    name: 'Executive Dashboard',
    description: 'Business metrics and strategic decisions',
    capabilities: ['metrics', 'goals', 'insights', 'predictions', 'approvals'],
    layout: {
      id: 'exec-layout',
      type: 'grid',
      sections: [
        {
          id: 'header',
          name: 'Executive Header',
          component: 'ExecutiveHeader',
          position: 'header',
        },
        {
          id: 'main',
          name: 'KPI Dashboard',
          component: 'KPIDashboard',
          position: 'main',
        },
      ],
      responsive: {
        mobile: { gridCols: 1, stackDirection: 'vertical' },
        tablet: { gridCols: 2, stackDirection: 'vertical' },
        desktop: { gridCols: 4, stackDirection: 'horizontal' },
      },
    },
    navigation: {
      id: 'exec-nav',
      projectionId: 'executive',
      primary: [
        { id: 'metrics', label: 'Metrics', route: '/exec/metrics' },
        { id: 'goals', label: 'Goals', route: '/exec/goals' },
        { id: 'insights', label: 'Insights', route: '/exec/insights' },
        { id: 'forecast', label: 'Forecast', route: '/exec/forecast' },
      ],
    },
    widgets: [
      {
        id: 'kpi-card',
        name: 'KPI Card',
        component: 'KPICard',
        requiredCapabilities: ['metrics'],
        defaultSize: 'small',
        configurable: true,
      },
      {
        id: 'revenue-chart',
        name: 'Revenue Chart',
        component: 'RevenueChart',
        requiredCapabilities: ['metrics', 'predictions'],
        defaultSize: 'large',
        configurable: true,
      },
      {
        id: 'insight-summary',
        name: 'AI Insights',
        component: 'InsightSummary',
        requiredCapabilities: ['insights'],
        defaultSize: 'large',
        configurable: true,
      },
    ],
    commands: [
      {
        id: 'export-report',
        name: 'Export Report',
        icon: 'download',
        action: 'metrics.export',
        requiredCapabilities: ['metrics'],
      },
      {
        id: 'approve-decision',
        name: 'Approve Decision',
        icon: 'check',
        action: 'approvals.approve',
        requiredCapabilities: ['approvals'],
        confirmation: true,
      },
    ],
    permissions: ['executive', 'admin'],
    routes: ['/exec', '/exec/metrics', '/exec/goals', '/exec/insights', '/exec/forecast'],
    platformUsage: 25,
    icon: 'chart-bar',
    color: '#50C878',
  },

  developer: {
    id: 'developer',
    name: 'Developer Console',
    description: 'Integration building and agent development',
    capabilities: ['mcp', 'adk', 'workflows', 'registry', 'logs', 'schema', 'connectors', 'tasks'],
    layout: {
      id: 'dev-layout',
      type: 'flex',
      sections: [
        {
          id: 'header',
          name: 'Developer Header',
          component: 'DeveloperHeader',
          position: 'header',
        },
        {
          id: 'sidebar',
          name: 'Project Explorer',
          component: 'ProjectExplorer',
          position: 'sidebar',
          width: '320px',
        },
        {
          id: 'main',
          name: 'Editor',
          component: 'EditorPanel',
          position: 'main',
        },
      ],
      responsive: {
        mobile: { gridCols: 1, stackDirection: 'vertical' },
        tablet: { gridCols: 2, stackDirection: 'vertical' },
        desktop: { gridCols: 3, stackDirection: 'horizontal' },
      },
    },
    navigation: {
      id: 'dev-nav',
      projectionId: 'developer',
      primary: [
        { id: 'connectors', label: 'Connectors', route: '/dev/connectors' },
        { id: 'agents', label: 'Agents', route: '/dev/agents' },
        { id: 'workflows', label: 'Workflows', route: '/dev/workflows' },
        { id: 'schema', label: 'Schema', route: '/dev/schema' },
        { id: 'logs', label: 'Logs', route: '/dev/logs' },
      ],
    },
    widgets: [
      {
        id: 'connector-card',
        name: 'Connector Card',
        component: 'ConnectorCard',
        requiredCapabilities: ['mcp', 'connectors'],
        defaultSize: 'medium',
        configurable: true,
      },
      {
        id: 'agent-debugger',
        name: 'Agent Debugger',
        component: 'AgentDebugger',
        requiredCapabilities: ['adk', 'logs'],
        defaultSize: 'large',
        configurable: true,
      },
      {
        id: 'schema-browser',
        name: 'Schema Browser',
        component: 'SchemaBrowser',
        requiredCapabilities: ['schema', 'registry'],
        defaultSize: 'large',
        configurable: true,
      },
    ],
    commands: [
      {
        id: 'test-connector',
        name: 'Test Connector',
        icon: 'play',
        action: 'connectors.test',
        requiredCapabilities: ['mcp'],
      },
      {
        id: 'deploy-agent',
        name: 'Deploy Agent',
        icon: 'rocket',
        action: 'adk.deploy',
        requiredCapabilities: ['adk'],
        confirmation: true,
      },
      {
        id: 'view-logs',
        name: 'View Logs',
        icon: 'terminal',
        action: 'logs.query',
        requiredCapabilities: ['logs'],
      },
    ],
    permissions: ['developer', 'admin'],
    routes: ['/dev', '/dev/connectors', '/dev/agents', '/dev/workflows', '/dev/schema', '/dev/logs'],
    platformUsage: 40,
    icon: 'code',
    color: '#9B59B6',
  },

  twin: {
    id: 'twin',
    name: 'AI Twin Platform',
    description: 'Full platform access with all capabilities',
    capabilities: ['memory', 'entity360', 'chat', 'signals', 'insights', 'mcp', 'adk', 'workflows', 'metrics', 'approvals', 'timeline', 'renewal', 'health-score', 'registry', 'logs', 'schema'],
    layout: {
      id: 'twin-layout',
      type: 'flex',
      sections: [
        {
          id: 'header',
          name: 'Twin Header',
          component: 'TwinHeader',
          position: 'header',
        },
        {
          id: 'sidebar',
          name: 'Twin Navigation',
          component: 'TwinNav',
          position: 'sidebar',
          width: '350px',
        },
        {
          id: 'main',
          name: 'Twin Canvas',
          component: 'TwinCanvas',
          position: 'main',
        },
      ],
      responsive: {
        mobile: { gridCols: 1, stackDirection: 'vertical' },
        tablet: { gridCols: 2, stackDirection: 'vertical' },
        desktop: { gridCols: 4, stackDirection: 'horizontal' },
      },
    },
    navigation: {
      id: 'twin-nav',
      projectionId: 'twin',
      primary: [
        { id: 'brainstorm', label: 'Brainstorm', route: '/twin/brainstorm' },
        { id: 'accounts', label: 'Accounts', route: '/twin/accounts' },
        { id: 'analytics', label: 'Analytics', route: '/twin/analytics' },
        { id: 'agents', label: 'Agents', route: '/twin/agents' },
        { id: 'marketplace', label: 'Marketplace', route: '/twin/marketplace' },
      ],
    },
    widgets: [
      // All available widgets from all projections
      {
        id: 'universal-widget',
        name: 'Universal Widget',
        component: 'UniversalWidget',
        requiredCapabilities: ['entity360'],
        defaultSize: 'full',
        configurable: true,
      },
    ],
    commands: [
      // All available commands
      {
        id: 'universal-action',
        name: 'Execute Action',
        icon: 'bolt',
        action: 'universal.execute',
        requiredCapabilities: [],
      },
    ],
    permissions: ['twin', 'admin'],
    routes: ['/twin'],
    platformUsage: 100,
    icon: 'star',
    color: '#FF6B6B',
  },
}

// ============================================================================
// PROJECTION ENGINE IMPLEMENTATION
// ============================================================================

export class ProjectionEngine {
  private capabilityResolver: any
  private projectionRegistry: Map<string, ProjectionDefinition>
  private layoutResolver: Map<string, LayoutDefinition>
  private navigationResolver: Map<string, NavigationDefinition>
  private widgetResolver: Map<string, WidgetDefinition>
  private commandResolver: Map<string, CommandDefinition>

  constructor() {
    this.projectionRegistry = new Map(Object.entries(PROJECTIONS))
    this.layoutResolver = new Map()
    this.navigationResolver = new Map()
    this.widgetResolver = new Map()
    this.commandResolver = new Map()
    this.initializeResolvers()
  }

  private initializeResolvers() {
    // Initialize layout, navigation, widget, and command resolvers from projections
    for (const projection of this.projectionRegistry.values()) {
      this.layoutResolver.set(projection.id, projection.layout)
      this.navigationResolver.set(projection.id, projection.navigation)
      for (const widget of projection.widgets) {
        this.widgetResolver.set(`${projection.id}:${widget.id}`, widget)
      }
      for (const command of projection.commands) {
        this.commandResolver.set(`${projection.id}:${command.id}`, command)
      }
    }
  }

  /**
   * Resolve a projection request
   * This is the main entry point for all frontends
   */
  async resolveProjection(request: ProjectionRequest): Promise<ProjectionResponse> {
    const projection = this.projectionRegistry.get(request.frontendType)

    if (!projection) {
      throw new Error(`Unknown projection: ${request.frontendType}`)
    }

    // In real implementation, would query capability resolver here
    const capabilityStatus = this.getCapabilityStatus(projection)

    const rateLimitConfig = this.calculateRateLimit(projection)

    return {
      projection,
      capabilityStatus,
      rateLimit: rateLimitConfig,
      user: {
        id: request.userId,
        permissions: projection.permissions,
      },
    }
  }

  private getCapabilityStatus(projection: ProjectionDefinition): CapabilityStatus[] {
    return projection.capabilities.map(cap => ({
      name: cap,
      available: true, // In real implementation, would check actual availability
      endpoint: `/api/v1/${cap}`,
      rateLimit: this.getRateLimitForCapability(cap),
    }))
  }

  private getRateLimitForCapability(capability: string): number {
    // Different capabilities have different rate limits
    const rateLimits: Record<string, number> = {
      'memory': 100,
      'entity360': 50,
      'chat': 200,
      'signals': 50,
      'insights': 30,
      'mcp': 100,
      'adk': 50,
      'workflows': 100,
      'metrics': 100,
      'approvals': 50,
      'timeline': 100,
      'renewal': 50,
      'health-score': 100,
      'registry': 200,
      'logs': 500,
      'schema': 200,
      'search': 300,
      'tasks': 100,
    }
    return rateLimits[capability] || 100
  }

  private calculateRateLimit(projection: ProjectionDefinition): RateLimitConfig {
    // Calculate combined rate limit for the projection
    const capabilityRateLimits = projection.capabilities
      .map(cap => this.getRateLimitForCapability(cap))
      .sort((a, b) => a - b)

    const minRateLimit = capabilityRateLimits[0]

    return {
      requestsPerSecond: minRateLimit,
      requestsPerHour: minRateLimit * 3600,
      burstLimit: minRateLimit * 5,
    }
  }

  /**
   * Get projection definition
   */
  getProjection(projectionId: string): ProjectionDefinition | undefined {
    return this.projectionRegistry.get(projectionId)
  }

  /**
   * List all available projections
   */
  listProjections(): ProjectionDefinition[] {
    return Array.from(this.projectionRegistry.values())
  }

  /**
   * Get layout for a projection
   */
  getLayout(projectionId: string): LayoutDefinition | undefined {
    return this.layoutResolver.get(projectionId)
  }

  /**
   * Get navigation for a projection
   */
  getNavigation(projectionId: string): NavigationDefinition | undefined {
    return this.navigationResolver.get(projectionId)
  }

  /**
   * Get widgets for a projection
   */
  getWidgets(projectionId: string): WidgetDefinition[] {
    const projection = this.projectionRegistry.get(projectionId)
    if (!projection) return []
    return projection.widgets
  }

  /**
   * Get commands for a projection
   */
  getCommands(projectionId: string): CommandDefinition[] {
    const projection = this.projectionRegistry.get(projectionId)
    if (!projection) return []
    return projection.commands
  }
}

// ============================================================================
// ROUTER / API ENDPOINTS
// ============================================================================

const router = Router()
const engine = new ProjectionEngine()

/**
 * POST /resolve
 * Main endpoint: resolve a projection after authentication
 */
router.post('/resolve', async (request: any) => {
  try {
    const body = await request.json()
    const projectionRequest: ProjectionRequest = {
      frontendType: body.frontendType,
      userId: body.userId,
      customProjectionId: body.customProjectionId,
    }

    const response = await engine.resolveProjection(projectionRequest)

    return new Response(JSON.stringify(response), {
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'max-age=300',
      },
    })
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }
})

/**
 * GET /projections
 * List all available projections
 */
router.get('/projections', () => {
  const projections = engine.listProjections()
  return new Response(JSON.stringify(projections), {
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'max-age=3600',
    },
  })
})

/**
 * GET /projections/:id
 * Get a specific projection
 */
router.get('/projections/:id', (request: any) => {
  const { id } = request.params
  const projection = engine.getProjection(id)

  if (!projection) {
    return new Response(JSON.stringify({ error: 'Projection not found' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  return new Response(JSON.stringify(projection), {
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'max-age=3600',
    },
  })
})

/**
 * GET /layouts/:projectionId
 * Get layout for a projection
 */
router.get('/layouts/:projectionId', (request: any) => {
  const { projectionId } = request.params
  const layout = engine.getLayout(projectionId)

  if (!layout) {
    return new Response(JSON.stringify({ error: 'Layout not found' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  return new Response(JSON.stringify(layout), {
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'max-age=3600',
    },
  })
})

/**
 * GET /navigation/:projectionId
 * Get navigation for a projection
 */
router.get('/navigation/:projectionId', (request: any) => {
  const { projectionId } = request.params
  const navigation = engine.getNavigation(projectionId)

  if (!navigation) {
    return new Response(JSON.stringify({ error: 'Navigation not found' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  return new Response(JSON.stringify(navigation), {
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'max-age=3600',
    },
  })
})

/**
 * GET /widgets/:projectionId
 * Get widgets for a projection
 */
router.get('/widgets/:projectionId', (request: any) => {
  const { projectionId } = request.params
  const widgets = engine.getWidgets(projectionId)

  return new Response(JSON.stringify(widgets), {
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'max-age=3600',
    },
  })
})

/**
 * GET /commands/:projectionId
 * Get commands for a projection
 */
router.get('/commands/:projectionId', (request: any) => {
  const { projectionId } = request.params
  const commands = engine.getCommands(projectionId)

  return new Response(JSON.stringify(commands), {
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'max-age=3600',
    },
  })
})

/**
 * GET /health
 * Health check
 */
router.get('/health', () => {
  return new Response(JSON.stringify({ status: 'ok' }), {
    headers: { 'Content-Type': 'application/json' },
  })
})

// 404
router.all('*', () => {
  return new Response(JSON.stringify({ error: 'Not found' }), {
    status: 404,
    headers: { 'Content-Type': 'application/json' },
  })
})

export default {
  fetch: (request: Request) => router.handle(request),
}
