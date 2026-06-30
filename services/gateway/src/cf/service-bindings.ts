/**
 * Service Bindings: Call other Cloudflare Workers without HTTP overhead
 * 
 * Connections:
 * - IW-MCP: Multi-platform Component Protocol
 * - ADK: Application Development Kit
 * - Tenant Zero Spine: Canonical truth source
 */

export interface ServiceBindings {
  MCP_SERVICE: Fetcher
  ADK_SERVICE: Fetcher
  SPINE_SERVICE: Fetcher
}

// ============================================================================
// IW-MCP: Multi-platform Component Protocol Connector
// ============================================================================

export class MCPConnector {
  private fetcher: Fetcher

  constructor(fetcher: Fetcher) {
    this.fetcher = fetcher
  }

  /**
   * Get MCP schema for a component type
   * Reduces: Schema lookup database calls
   */
  async getComponentSchema(componentType: string) {
    const response = await this.fetcher.fetch(`http://mcp/schema/${componentType}`, {
      method: 'GET',
      headers: { 'X-Internal-Call': 'true' }
    })
    return response.json()
  }

  /**
   * List all available MCP components
   * Reduces: Registry database calls
   */
  async listComponents(filter?: { type?: string; platform?: string }) {
    const query = new URLSearchParams()
    if (filter?.type) query.append('type', filter.type)
    if (filter?.platform) query.append('platform', filter.platform)

    const response = await this.fetcher.fetch(`http://mcp/components?${query}`, {
      method: 'GET',
      headers: { 'X-Internal-Call': 'true' }
    })
    return response.json()
  }

  /**
   * Execute MCP component action
   * Reduces: Async task database + queue calls
   */
  async executeComponent(componentId: string, action: string, payload: any) {
    const response = await this.fetcher.fetch(`http://mcp/execute`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Internal-Call': 'true'
      },
      body: JSON.stringify({
        componentId,
        action,
        payload
      })
    })
    return response.json()
  }

  /**
   * Subscribe to MCP component events
   * Reduces: Event polling, webhook management
   */
  async subscribeToEvents(componentId: string, eventTypes: string[]) {
    const response = await this.fetcher.fetch(`http://mcp/subscribe`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Internal-Call': 'true'
      },
      body: JSON.stringify({
        componentId,
        eventTypes
      })
    })
    return response.json()
  }
}

// ============================================================================
// ADK: Application Development Kit
// ============================================================================

export class ADKClient {
  private fetcher: Fetcher

  constructor(fetcher: Fetcher) {
    this.fetcher = fetcher
  }

  /**
   * Get application state from ADK
   * Reduces: State service database calls
   */
  async getAppState(appId: string, stateKey: string) {
    const response = await this.fetcher.fetch(`http://adk/state/${appId}/${stateKey}`, {
      method: 'GET',
      headers: { 'X-Internal-Call': 'true' }
    })
    return response.json()
  }

  /**
   * Set application state
   * Reduces: State mutation service calls
   */
  async setAppState(appId: string, stateKey: string, value: any) {
    const response = await this.fetcher.fetch(`http://adk/state/${appId}/${stateKey}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-Internal-Call': 'true'
      },
      body: JSON.stringify(value)
    })
    return response.json()
  }

  /**
   * Get application configuration
   * Reduces: Config service calls
   */
  async getConfig(appId: string) {
    const response = await this.fetcher.fetch(`http://adk/config/${appId}`, {
      method: 'GET',
      headers: { 'X-Internal-Call': 'true' }
    })
    return response.json()
  }

  /**
   * Execute application action
   * Reduces: Action service calls
   */
  async executeAction(appId: string, actionName: string, params: any) {
    const response = await this.fetcher.fetch(`http://adk/action/${appId}/${actionName}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Internal-Call': 'true'
      },
      body: JSON.stringify(params)
    })
    return response.json()
  }

  /**
   * List all available actions for an app
   * Reduces: Action registry database calls
   */
  async listActions(appId: string) {
    const response = await this.fetcher.fetch(`http://adk/actions/${appId}`, {
      method: 'GET',
      headers: { 'X-Internal-Call': 'true' }
    })
    return response.json()
  }
}

// ============================================================================
// TENANT ZERO SPINE: Canonical Truth Source
// ============================================================================

export class SpineConnector {
  private fetcher: Fetcher

  constructor(fetcher: Fetcher) {
    this.fetcher = fetcher
  }

  /**
   * Get entity from Spine (canonical truth)
   * Reduces: Entity database round-trips
   */
  async getEntity(entityId: string, entityType: string) {
    const response = await this.fetcher.fetch(
      `http://spine/entity/${entityType}/${entityId}`,
      {
        method: 'GET',
        headers: { 'X-Internal-Call': 'true' }
      }
    )
    return response.json()
  }

  /**
   * Update entity in Spine (writes canonical truth)
   * Reduces: Multiple database writes, event re-emission
   */
  async updateEntity(entityId: string, entityType: string, updates: any) {
    const response = await this.fetcher.fetch(
      `http://spine/entity/${entityType}/${entityId}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-Internal-Call': 'true'
        },
        body: JSON.stringify(updates)
      }
    )
    return response.json()
  }

  /**
   * Get entity relationships from Spine
   * Reduces: Relationship lookup database calls
   */
  async getRelationships(entityId: string, entityType: string, relationshipType?: string) {
    const query = relationshipType ? `?type=${relationshipType}` : ''
    const response = await this.fetcher.fetch(
      `http://spine/entity/${entityType}/${entityId}/relationships${query}`,
      {
        method: 'GET',
        headers: { 'X-Internal-Call': 'true' }
      }
    )
    return response.json()
  }

  /**
   * Query entities in Spine
   * Reduces: Entity search database queries
   */
  async queryEntities(entityType: string, filter: any) {
    const response = await this.fetcher.fetch(
      `http://spine/entities/${entityType}/query`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Internal-Call': 'true'
        },
        body: JSON.stringify(filter)
      }
    )
    return response.json()
  }

  /**
   * Get entity timeline (historical changes)
   * Reduces: Timeline/audit log database calls
   */
  async getTimeline(entityId: string, entityType: string, limit = 50) {
    const response = await this.fetcher.fetch(
      `http://spine/entity/${entityType}/${entityId}/timeline?limit=${limit}`,
      {
        method: 'GET',
        headers: { 'X-Internal-Call': 'true' }
      }
    )
    return response.json()
  }

  /**
   * Get all signals for an entity
   * Reduces: Signal aggregation database queries
   */
  async getSignals(entityId: string, entityType: string) {
    const response = await this.fetcher.fetch(
      `http://spine/entity/${entityType}/${entityId}/signals`,
      {
        method: 'GET',
        headers: { 'X-Internal-Call': 'true' }
      }
    )
    return response.json()
  }

  /**
   * Emit signal to Spine
   * Reduces: Signal service calls
   */
  async emitSignal(entityId: string, entityType: string, signal: any) {
    const response = await this.fetcher.fetch(
      `http://spine/entity/${entityType}/${entityId}/signal`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Internal-Call': 'true'
        },
        body: JSON.stringify(signal)
      }
    )
    return response.json()
  }

  /**
   * Get tenant context (multi-tenancy aware)
   * Reduces: Tenant context lookup calls
   */
  async getTenantContext(tenantId: string) {
    const response = await this.fetcher.fetch(`http://spine/tenant/${tenantId}`, {
      method: 'GET',
      headers: { 'X-Internal-Call': 'true' }
    })
    return response.json()
  }

  /**
   * Batch get entities (atomic read)
   * Reduces: Multiple entity lookup round-trips
   */
  async getEntities(entityIds: { id: string; type: string }[]) {
    const response = await this.fetcher.fetch(`http://spine/entities/batch`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Internal-Call': 'true'
      },
      body: JSON.stringify({ entities: entityIds })
    })
    return response.json()
  }
}

// ============================================================================
// FACTORY: Create all service connectors
// ============================================================================

export function createServiceConnectors(bindings: ServiceBindings) {
  return {
    mcp: new MCPConnector(bindings.MCP_SERVICE),
    adk: new ADKClient(bindings.ADK_SERVICE),
    spine: new SpineConnector(bindings.SPINE_SERVICE)
  }
}

export type ServiceConnectors = ReturnType<typeof createServiceConnectors>
