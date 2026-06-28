/**
 * Projection Manifest
 * 
 * Defines what this frontend can do.
 * Every request flows through:
 * Projection Manifest → Gateway SDK → Backend
 */

export interface ProjectionManifest {
  id: string
  name: string
  description: string
  navigation: NavigationItem[]
  widgets: WidgetDefinition[]
  commands: CommandDefinition[]
  capabilities: string[]
  permissions: string[]
  platformUsage: number
}

export interface NavigationItem {
  id: string
  label: string
  href: string
  icon?: string
  children?: NavigationItem[]
  requiresPermission?: string
}

export interface WidgetDefinition {
  id: string
  name: string
  component: string
  requiredCapabilities: string[]
  defaultSize: 'small' | 'medium' | 'large' | 'full'
  configurable: boolean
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

/**
 * Customer Success Projection
 * 
 * Purpose: Account management and renewal prediction
 * Platform Usage: 45%
 * Capabilities: 8
 */
export const CUSTOMER_SUCCESS_PROJECTION: ProjectionManifest = {
  id: 'customer-success',
  name: 'Customer Success Platform',
  description: 'Account intelligence and lifecycle management',
  
  navigation: [
    {
      id: 'accounts',
      label: 'Accounts',
      href: '/accounts',
      icon: 'briefcase',
    },
    {
      id: 'health',
      label: 'Health Scores',
      href: '/health',
      icon: 'heart-handshake',
    },
    {
      id: 'renewals',
      label: 'Renewals',
      href: '/renewals',
      icon: 'refresh-cw',
    },
    {
      id: 'signals',
      label: 'Risk Signals',
      href: '/signals',
      icon: 'alert-circle',
    },
    {
      id: 'timeline',
      label: 'Timeline',
      href: '/timeline',
      icon: 'calendar',
    },
  ],
  
  widgets: [
    {
      id: 'health-score-card',
      name: 'Health Score Card',
      component: 'HealthScoreCard',
      requiredCapabilities: ['entity360', 'signals'],
      defaultSize: 'medium',
      configurable: true,
    },
    {
      id: 'renewal-forecast',
      name: 'Renewal Forecast',
      component: 'RenewalForecast',
      requiredCapabilities: ['entity360', 'insights'],
      defaultSize: 'large',
      configurable: true,
    },
    {
      id: 'risk-signals-panel',
      name: 'Risk Signals Panel',
      component: 'RiskSignalsPanel',
      requiredCapabilities: ['signals'],
      defaultSize: 'medium',
      configurable: false,
    },
    {
      id: 'account-timeline',
      name: 'Account Timeline',
      component: 'AccountTimeline',
      requiredCapabilities: ['entity360', 'memory'],
      defaultSize: 'full',
      configurable: true,
    },
  ],
  
  commands: [
    {
      id: 'schedule-qbr',
      name: 'Schedule QBR',
      icon: 'calendar-plus',
      action: 'schedule-qbr',
      requiredCapabilities: ['entity360', 'tasks'],
      confirmation: true,
      batchable: false,
    },
    {
      id: 'propose-renewal',
      name: 'Propose Renewal',
      icon: 'file-plus',
      action: 'propose-renewal',
      requiredCapabilities: ['entity360', 'approvals'],
      confirmation: true,
      batchable: true,
    },
    {
      id: 'create-task',
      name: 'Create Task',
      icon: 'plus-circle',
      action: 'create-task',
      requiredCapabilities: ['tasks'],
      confirmation: false,
      batchable: false,
    },
    {
      id: 'send-insight',
      name: 'Send Insight',
      icon: 'send',
      action: 'send-insight',
      requiredCapabilities: ['insights', 'handoff'],
      confirmation: false,
      batchable: true,
    },
  ],
  
  capabilities: [
    'entity360',      // Entity context
    'signals',        // Risk detection
    'timeline',       // Event history
    'health',         // Account health
    'renewal',        // Forecast outcomes
    'insights',       // AI recommendations
    'approvals',      // Workflow approvals
    'tasks',          // Task management
  ],
  
  permissions: ['csm', 'ae', 'admin'],
  
  platformUsage: 45,
}

/**
 * Executive Dashboard Projection
 * 
 * Purpose: Business metrics and strategic decisions
 * Platform Usage: 25% (Most efficient!)
 * Capabilities: 5
 */
export const EXECUTIVE_PROJECTION: ProjectionManifest = {
  id: 'executive',
  name: 'Executive Dashboard',
  description: 'Business metrics and strategic intelligence',
  
  navigation: [
    {
      id: 'metrics',
      label: 'Metrics',
      href: '/metrics',
      icon: 'bar-chart-3',
    },
    {
      id: 'goals',
      label: 'Goals',
      href: '/goals',
      icon: 'target',
    },
    {
      id: 'insights',
      label: 'Insights',
      href: '/insights',
      icon: 'lightbulb',
    },
    {
      id: 'forecast',
      label: 'Forecast',
      href: '/forecast',
      icon: 'trending-up',
    },
  ],
  
  widgets: [
    {
      id: 'kpi-cards',
      name: 'KPI Cards',
      component: 'KPICards',
      requiredCapabilities: ['metrics'],
      defaultSize: 'medium',
      configurable: true,
    },
    {
      id: 'revenue-chart',
      name: 'Revenue Chart',
      component: 'RevenueChart',
      requiredCapabilities: ['metrics', 'predictions'],
      defaultSize: 'large',
      configurable: false,
    },
    {
      id: 'ai-insights',
      name: 'AI Insights',
      component: 'AIInsights',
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
      action: 'export-report',
      requiredCapabilities: ['metrics'],
      confirmation: false,
      batchable: false,
    },
    {
      id: 'approve-decision',
      name: 'Approve Decision',
      icon: 'check-circle',
      action: 'approve-decision',
      requiredCapabilities: ['approvals'],
      confirmation: true,
      batchable: false,
    },
  ],
  
  capabilities: [
    'metrics',        // KPIs
    'goals',          // Business objectives
    'insights',       // AI analysis
    'predictions',    // Forecasts
    'approvals',      // Strategic decisions
  ],
  
  permissions: ['executive', 'admin'],
  
  platformUsage: 25,
}

/**
 * Developer Console Projection
 * 
 * Purpose: Integration building and agent development
 * Platform Usage: 40%
 * Capabilities: 8
 */
export const DEVELOPER_PROJECTION: ProjectionManifest = {
  id: 'developer',
  name: 'Developer Console',
  description: 'Integration building and platform extensions',
  
  navigation: [
    {
      id: 'connectors',
      label: 'Connectors',
      href: '/connectors',
      icon: 'plug',
    },
    {
      id: 'agents',
      label: 'Agents',
      href: '/agents',
      icon: 'bot',
    },
    {
      id: 'workflows',
      label: 'Workflows',
      href: '/workflows',
      icon: 'git-branch',
    },
    {
      id: 'schema',
      label: 'Schema',
      href: '/schema',
      icon: 'database',
    },
    {
      id: 'logs',
      label: 'Logs',
      href: '/logs',
      icon: 'terminal',
    },
  ],
  
  widgets: [
    {
      id: 'connector-card',
      name: 'Connector Card',
      component: 'ConnectorCard',
      requiredCapabilities: ['registry', 'mcp'],
      defaultSize: 'medium',
      configurable: true,
    },
    {
      id: 'agent-debugger',
      name: 'Agent Debugger',
      component: 'AgentDebugger',
      requiredCapabilities: ['adk', 'logs'],
      defaultSize: 'full',
      configurable: false,
    },
    {
      id: 'schema-browser',
      name: 'Schema Browser',
      component: 'SchemaBrowser',
      requiredCapabilities: ['schema'],
      defaultSize: 'large',
      configurable: true,
    },
  ],
  
  commands: [
    {
      id: 'test-connector',
      name: 'Test Connector',
      icon: 'play-circle',
      action: 'test-connector',
      requiredCapabilities: ['mcp'],
      confirmation: false,
      batchable: false,
    },
    {
      id: 'deploy-agent',
      name: 'Deploy Agent',
      icon: 'upload-cloud',
      action: 'deploy-agent',
      requiredCapabilities: ['adk'],
      confirmation: true,
      batchable: false,
    },
    {
      id: 'view-logs',
      name: 'View Logs',
      icon: 'eye',
      action: 'view-logs',
      requiredCapabilities: ['logs'],
      confirmation: false,
      batchable: false,
    },
  ],
  
  capabilities: [
    'mcp',            // 200+ data sources
    'adk',            // Agent development
    'workflows',      // Orchestration
    'registry',       // Capability discovery
    'logs',           // Debugging
    'schema',         // Data models
    'connectors',     // Integration management
    'tasks',          // Track dev work
  ],
  
  permissions: ['developer', 'admin'],
  
  platformUsage: 40,
}

/**
 * Get projection for current user
 */
export function getProjectionForUser(userRole: string): ProjectionManifest {
  switch (userRole) {
    case 'executive':
    case 'cfo':
    case 'ceo':
      return EXECUTIVE_PROJECTION
    
    case 'developer':
    case 'engineer':
    case 'platform':
      return DEVELOPER_PROJECTION
    
    case 'csm':
    case 'ae':
    case 'customer-success':
    default:
      return CUSTOMER_SUCCESS_PROJECTION
  }
}

/**
 * Get all available projections
 */
export function getAllProjections(): ProjectionManifest[] {
  return [
    CUSTOMER_SUCCESS_PROJECTION,
    EXECUTIVE_PROJECTION,
    DEVELOPER_PROJECTION,
  ]
}
