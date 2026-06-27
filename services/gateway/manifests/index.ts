/**
 * Feature Manifests
 * 
 * Each frontend declares what capabilities it needs.
 * The backend provides only what's requested.
 * 
 * Philosophy:
 * - Backend is capable of everything
 * - Frontend declares what it needs
 * - Gateway resolves what's allowed
 * - Only loaded layers are active
 */

export const featureManifests = {
  // Brainstorming Workspace
  // Human-centered collaborative space for ideas
  brainstorming: {
    frontendId: 'brainstorming',
    name: 'Human Layer - Brainstorming Workspace',
    capabilities: [
      'memory', // Save and retrieve ideas
      'entity360', // Understand context
      'chat', // Talk to AI
      'search', // Find related thoughts
      'notes', // Document ideas
      'tasks', // Create action items
      'signals', // Spot patterns
    ],
    projections: [
      'brainstorm-workbench',
      'memory-browser',
      'brainstorm-canvas',
    ],
    layers: ['memory', 'context', 'chat', 'search'],
    excludes: [
      'mcp',
      'adk',
      'workflow-runtime',
      'agent-runtime',
      'prediction-engine',
      'developer-tools',
      'executive-metrics',
    ],
    dataAccess: {
      canCreate: true,
      canRead: true,
      canUpdate: true,
      canDelete: true,
      scope: 'scoped:user', // Personal scope
    },
    rateLimits: {
      requestsPerSecond: 100,
      maxConcurrent: 50,
      quotaPerHour: 36000,
    },
  },

  // Customer Success Platform
  // Manage accounts, renewals, health, signals
  customerSuccess: {
    frontendId: 'customer-success',
    name: 'Customer Success - Account Management',
    capabilities: [
      'entity360', // Full customer context
      'signals', // Detect risks and opportunities
      'insights', // AI-generated recommendations
      'timeline', // Event history
      'renewal', // Renewal predictions
      'health-score', // Account health
      'approvals', // Workflow approvals
      'tasks', // Task management
      'connectors', // Sync external data
    ],
    projections: [
      'account-health',
      'renewal-forecast',
      'timeline-view',
      'health-dashboard',
    ],
    layers: ['entity', 'signals', 'governance', 'continuity-bridge'],
    excludes: [
      'mcp',
      'adk',
      'workflow-editor',
      'agent-development',
      'developer-console',
      'schema-discovery',
      'executive-dashboards',
    ],
    dataAccess: {
      canCreate: true,
      canRead: true,
      canUpdate: true,
      canDelete: false, // CSMs don't delete accounts
      scope: 'scoped:tenant', // Tenant-wide access
    },
    rateLimits: {
      requestsPerSecond: 100,
      maxConcurrent: 50,
      quotaPerHour: 36000,
    },
  },

  // Developer Console
  // Build with MCP, ADK, workflows
  developer: {
    frontendId: 'developer',
    name: 'Developer - Integration Console',
    capabilities: [
      'mcp', // Model Context Protocol
      'adk', // Agent Development Kit
      'workflow-runtime', // Build workflows
      'registry', // Discover capabilities
      'logs', // Debug and observe
      'schema-discovery', // Understand data models
      'capability-catalog', // Browse available capabilities
      'connectors', // Manage integrations
      'tasks', // Track development tasks
    ],
    projections: [
      'mcp-console',
      'workflow-editor',
      'schema-browser',
      'logs-viewer',
      'test-harness',
    ],
    layers: ['runtime', 'registry', 'logs', 'continuity-bridge'],
    excludes: [
      'customer-data',
      'customer-insights',
      'business-forecasting',
      'executive-metrics',
      'approval-workflows',
      'brainstorm-ideas',
    ],
    dataAccess: {
      canCreate: true,
      canRead: true,
      canUpdate: true,
      canDelete: true, // Developers can delete their own work
      scope: 'scoped:project', // Project-level access
    },
    rateLimits: {
      requestsPerSecond: 200, // Higher for testing
      maxConcurrent: 100,
      quotaPerHour: 72000,
    },
  },

  // Executive Dashboard
  // High-level metrics, goals, forecasts
  executive: {
    frontendId: 'executive',
    name: 'Executive - Business Dashboard',
    capabilities: [
      'metrics', // KPIs and metrics
      'goals', // Business goals
      'insights', // AI insights
      'predictions', // Forecasts
      'revenue-tracking', // Financial metrics
      'performance', // Team performance
      'approvals', // Strategic approvals
      'alerts', // Critical alerts
    ],
    projections: [
      'executive-dashboard',
      'goals-view',
      'forecast-view',
      'alerts-view',
      'metrics-deep-dive',
    ],
    layers: ['insights', 'metrics', 'governance'],
    excludes: [
      'mcp',
      'adk',
      'technical-logs',
      'schema-details',
      'developer-tools',
      'brainstorm-ideas',
      'customer-details',
      'connector-management',
    ],
    dataAccess: {
      canCreate: false, // Read-only
      canRead: true,
      canUpdate: false,
      canDelete: false,
      scope: 'tenant-wide', // Org-wide insights
    },
    rateLimits: {
      requestsPerSecond: 50,
      maxConcurrent: 20,
      quotaPerHour: 18000,
    },
  },

  // AI Twin
  // Full platform access, all capabilities
  twin: {
    frontendId: 'twin',
    name: 'AI Twin - Full Platform',
    capabilities: [
      'memory', // Complete memory access
      'entity360', // Full context
      'context', // Deep context assembly
      'chat', // Chat interface
      'capabilities', // Discover all capabilities
      'adk', // Agent Development Kit
      'mcp', // Model Context Protocol
      'workflows', // Workflow execution
      'agents', // Agent runtime
      'governance', // Approval workflows
      'signals', // Pattern detection
      'insights', // Insights generation
      'tasks', // Task management
      'timeline', // Complete timeline
      'connectors', // All connectors
      'logs', // Full observability
      'registry', // Full registry access
    ],
    projections: [
      'twin-interface',
      'ai-dashboard',
      'memory-browser',
      'capability-explorer',
    ],
    layers: [
      'memory',
      'context',
      'chat',
      'entity',
      'signals',
      'insights',
      'governance',
      'runtime',
      'registry',
      'continuity-bridge',
      'observability',
    ],
    excludes: [], // Nothing excluded - full access
    dataAccess: {
      canCreate: true,
      canRead: true,
      canUpdate: true,
      canDelete: true,
      scope: 'tenant-wide', // Full tenant access
    },
    rateLimits: {
      requestsPerSecond: 500, // High capacity
      maxConcurrent: 200,
      quotaPerHour: 1800000, // Basically unlimited for development
    },
  },

  // Custom Frontend
  // Can be assembled on-demand
  custom: {
    frontendId: 'custom',
    name: 'Custom - Flexible Assembly',
    capabilities: [], // Provided at runtime
    projections: [],
    layers: [],
    excludes: [],
    dataAccess: {
      canCreate: false,
      canRead: false,
      canUpdate: false,
      canDelete: false,
      scope: 'none', // Defined per request
    },
    rateLimits: {
      requestsPerSecond: 10, // Conservative
      maxConcurrent: 5,
      quotaPerHour: 3600,
    },
  },
}

/**
 * Get manifest for a frontend type
 */
export function getManifest(frontendType: keyof typeof featureManifests) {
  return featureManifests[frontendType]
}

/**
 * Create custom manifest
 */
export function createCustomManifest(
  frontendId: string,
  capabilities: string[]
) {
  return {
    frontendId,
    name: `Custom - ${frontendId}`,
    capabilities,
    projections: [],
    layers: [],
    excludes: [],
    dataAccess: {
      canCreate: true,
      canRead: true,
      canUpdate: true,
      canDelete: false,
      scope: 'scoped:project',
    },
    rateLimits: {
      requestsPerSecond: 100,
      maxConcurrent: 50,
      quotaPerHour: 36000,
    },
  }
}

/**
 * Merge manifests (for composite frontends)
 */
export function mergeManifests(...manifests: typeof featureManifests[keyof typeof featureManifests][]) {
  const merged = {
    frontendId: 'composite',
    capabilities: [...new Set(manifests.flatMap((m) => m.capabilities))],
    layers: [...new Set(manifests.flatMap((m) => m.layers))],
    excludes: manifests.reduce((acc, m) => [...acc, ...m.excludes], []),
    dataAccess: {
      canCreate: manifests.some((m) => m.dataAccess.canCreate),
      canRead: manifests.some((m) => m.dataAccess.canRead),
      canUpdate: manifests.some((m) => m.dataAccess.canUpdate),
      canDelete: manifests.some((m) => m.dataAccess.canDelete),
      scope: 'tenant-wide',
    },
    rateLimits: {
      requestsPerSecond: Math.min(...manifests.map((m) => m.rateLimits.requestsPerSecond)),
      maxConcurrent: Math.min(...manifests.map((m) => m.rateLimits.maxConcurrent)),
      quotaPerHour: Math.min(...manifests.map((m) => m.rateLimits.quotaPerHour)),
    },
  }

  return merged
}
