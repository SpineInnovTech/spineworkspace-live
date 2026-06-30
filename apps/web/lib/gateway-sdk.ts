/**
 * Gateway SDK
 * 
 * The only way the frontend talks to the backend.
 * 
 * Provides access to:
 * - Entity360: Entity context
 * - Memory: Adaptive memory
 * - Twin: AI capabilities
 * - Signals: Risk detection
 * - Insights: AI analysis
 * - Predictions: Forecasts
 * - Handoff: Multi-agent coordination
 * - Stream: Real-time data
 * - MCP: Multi-connector protocol
 * - Health: System health
 */

interface GatewayConfig {
  baseUrl: string
  projectId: string
  sessionToken?: string
}

export class GatewaySDK {
  private baseUrl: string
  private projectId: string
  private sessionToken?: string

  constructor(config: GatewayConfig) {
    this.baseUrl = config.baseUrl
    this.projectId = config.projectId
    this.sessionToken = config.sessionToken
  }

  /**
   * Entity360: Get complete entity context
   */
  async getEntity(entityId: string) {
    return this.fetch(`/api/v1/entity360/${entityId}`)
  }

  async listEntities(type: string, filters?: Record<string, unknown>) {
    const params = new URLSearchParams()
    params.set('type', type)
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        params.set(key, String(value))
      })
    }
    return this.fetch(`/api/v1/entity360?${params}`)
  }

  /**
   * Memory: Retrieve and store adaptive memory
   */
  async getMemory(contextId: string) {
    return this.fetch(`/api/v1/cognitive/memory/${contextId}`)
  }

  async updateMemory(contextId: string, data: Record<string, unknown>) {
    return this.fetch(`/api/v1/cognitive/memory/${contextId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  /**
   * Twin: AI capabilities
   */
  async chat(message: string, context?: Record<string, unknown>) {
    return this.fetch(`/api/v1/twin/chat`, {
      method: 'POST',
      body: JSON.stringify({ message, context }),
    })
  }

  async reason(task: string, context?: Record<string, unknown>) {
    return this.fetch(`/api/v1/twin/reason`, {
      method: 'POST',
      body: JSON.stringify({ task, context }),
    })
  }

  /**
   * Signals: Risk detection
   */
  async getSignals(entityId: string) {
    return this.fetch(`/api/v1/cognitive/signals/${entityId}`)
  }

  async listSignals(filters?: Record<string, unknown>) {
    const params = new URLSearchParams()
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        params.set(key, String(value))
      })
    }
    return this.fetch(`/api/v1/cognitive/signals?${params}`)
  }

  /**
   * Insights: AI analysis
   */
  async getInsights(entityId: string) {
    return this.fetch(`/api/v1/cognitive/insights/${entityId}`)
  }

  async generateInsight(entityId: string, context?: Record<string, unknown>) {
    return this.fetch(`/api/v1/cognitive/insights/${entityId}/generate`, {
      method: 'POST',
      body: JSON.stringify(context),
    })
  }

  /**
   * Predictions: Forecasts (routed via intelligence worker)
   */
  async getPredictions(entityId: string) {
    return this.fetch(`/api/v1/intelligence/predictions/${entityId}`)
  }

  async predictOutcome(
    entityId: string,
    scenario: Record<string, unknown>
  ) {
    return this.fetch(`/api/v1/intelligence/predictions/${entityId}/predict`, {
      method: 'POST',
      body: JSON.stringify(scenario),
    })
  }

  /**
   * Handoff: Multi-agent coordination (twin handoff endpoint)
   */
  async createHandoff(fromAgent: string, toAgent: string, context: Record<string, unknown>) {
    return this.fetch(`/api/v1/twin/handoff`, {
      method: 'POST',
      body: JSON.stringify({ fromAgent, toAgent, context }),
    })
  }

  async getHandoff(handoffId: string) {
    return this.fetch(`/api/v1/twin/handoff/${handoffId}`)
  }

  /**
   * Stream: Real-time data (SSE via BFF)
   */
  async createStream(entityId: string, eventTypes: string[]) {
    return this.fetch(`/sse`, {
      method: 'POST',
      body: JSON.stringify({ entityId, eventTypes }),
    })
  }

  async subscribeToStream(streamId: string, callback: (data: unknown) => void) {
    const eventSource = new EventSource(`${this.baseUrl}/sse/${streamId}`)
    eventSource.onmessage = (event) => {
      callback(JSON.parse(event.data))
    }
    return eventSource
  }

  /**
   * MCP: Multi-connector protocol (200+ data sources)
   */
  async listConnectors() {
    return this.fetch(`/api/v1/connectors`)
  }

  async getConnector(connectorId: string) {
    return this.fetch(`/api/v1/connectors/${connectorId}`)
  }

  async testConnector(connectorId: string, config: Record<string, unknown>) {
    return this.fetch(`/api/v1/connectors/${connectorId}/test`, {
      method: 'POST',
      body: JSON.stringify(config),
    })
  }

  async queryConnector(connectorId: string, query: Record<string, unknown>) {
    return this.fetch(`/api/v1/connectors/${connectorId}/query`, {
      method: 'POST',
      body: JSON.stringify(query),
    })
  }

  /**
   * Projection: Load workspace-specific projection (single request)
   */
  async loadProjection(projectionId: string) {
    return this.fetch(`/api/v1/projections/${projectionId}`)
  }

  /**
   * Workspace: Load complete dashboard for workspace
   */
  workspace = {
    dashboard: async () => {
      return this.fetch(`/api/v1/workspace/dashboard`)
    },
    load: async () => {
      return this.fetch(`/api/v1/workspace`)
    },
    getContext: async () => {
      return this.fetch(`/api/v1/workspace/context`)
    },
  }

  /**
   * Health: System health (gateway built-in)
   */
  async getHealth() {
    return this.fetch(`/health`)
  }

  async getMetrics() {
    return this.fetch(`/health/ready`)
  }

  /**
   * Internal fetch helper
   */
  private async fetch(
    path: string,
    options: RequestInit = {}
  ): Promise<unknown> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Project-ID': this.projectId,
    }

    if (this.sessionToken) {
      headers['Authorization'] = `Bearer ${this.sessionToken}`
    }

    const response = await fetch(`${this.baseUrl}${path}`, {
      ...options,
      headers: {
        ...headers,
        ...options.headers,
      },
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || `API Error: ${response.status}`)
    }

    return response.json()
  }

  /**
   * Set session token (when user authenticates)
   */
  setSessionToken(token: string) {
    this.sessionToken = token
  }

  /**
   * Clear session token (when user logs out)
   */
  clearSessionToken() {
    this.sessionToken = undefined
  }
}

/**
 * Singleton instance
 */
let gatewayInstance: GatewaySDK | null = null

export function initializeGateway(config: GatewayConfig): GatewaySDK {
  gatewayInstance = new GatewaySDK(config)
  return gatewayInstance
}

export function getGateway(): GatewaySDK {
  if (!gatewayInstance) {
    throw new Error(
      'Gateway SDK not initialized. Call initializeGateway() first.'
    )
  }
  return gatewayInstance
}
