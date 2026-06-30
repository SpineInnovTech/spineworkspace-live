/**
 * Service Bindings: Call other Cloudflare Workers without HTTP overhead
 * 
 * Benefits:
 * - No HTTP latency (inter-worker calls are instant)
 * - Reduces external API calls
 * - Enables batching & caching
 * - Maintains tenant isolation
 * 
 * Connections:
 * - IW-MCP: Knowledge base, memory, spine queries
 * - ADK: Application development kit, capabilities, actions
 * - Tenant Zero Spine: Canonical entity truth, signals, events
 */

export interface CloudflareEnv {
  MCP_SERVICE: Service
  ADK_SERVICE: Service
  SPINE_SERVICE: Service
  KV_CACHE: KVNamespace
  ANALYTICS: AnalyticsEngine
}

// ============================================================================
// IW-MCP: Knowledge Base, Memory, Spine Queries
// ============================================================================

export class MCPConnector {
  private service: Service
  private kv: KVNamespace

  constructor(service: Service, kv: KVNamespace) {
    this.service = service
    this.kv = kv
  }

  async fetchEntity(type: string, id: string, tenant: string) {
    // Check cache first
    const cacheKey = `entity-${tenant}-${type}-${id}`
    const cached = await this.kv.get(cacheKey)
    if (cached) return JSON.parse(cached)

    const request = new Request(`https://mcp.internal/entity`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Tenant-ID': tenant,
        'X-Service-Binding': 'true',
      },
      body: JSON.stringify({ entity_type: type, entity_id: id }),
    })

    const response = await this.service.fetch(request)
    const entity = await response.json()

    // Cache for 5 minutes
    await this.kv.put(cacheKey, JSON.stringify(entity), { expirationTtl: 300 })
    return entity
  }

  async searchEntities(query: string, limit: number, tenant: string) {
    const request = new Request(`https://mcp.internal/search`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Tenant-ID': tenant,
        'X-Service-Binding': 'true',
      },
      body: JSON.stringify({ q: query, limit }),
    })

    const response = await this.service.fetch(request)
    return await response.json()
  }

  async queryMemory(scope: string, filter?: any, tenant?: string) {
    const request = new Request(`https://mcp.internal/memory/query`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Tenant-ID': tenant || 'default',
        'X-Service-Binding': 'true',
      },
      body: JSON.stringify({ scope, filter }),
    })

    const response = await this.service.fetch(request)
    return await response.json()
  }

  async saveMemory(content: string, scope: string, tenant?: string) {
    const request = new Request(`https://mcp.internal/memory/save`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Tenant-ID': tenant || 'default',
        'X-Service-Binding': 'true',
      },
      body: JSON.stringify({ content, scope }),
    })

    const response = await this.service.fetch(request)
    return await response.json()
  }
}

// ============================================================================
// ADK: Capabilities, Actions, Execution
// ============================================================================

export class ADKConnector {
  private service: Service
  private kv: KVNamespace

  constructor(service: Service, kv: KVNamespace) {
    this.service = service
    this.kv = kv
  }

  async getCapabilities(tenant: string) {
    // Check cache
    const cacheKey = `capabilities-${tenant}`
    const cached = await this.kv.get(cacheKey)
    if (cached) return JSON.parse(cached)

    const request = new Request(`https://adk.internal/capabilities`, {
      method: 'GET',
      headers: {
        'X-Tenant-ID': tenant,
        'X-Service-Binding': 'true',
      },
    })

    const response = await this.service.fetch(request)
    const capabilities = await response.json()

    // Cache for 5 minutes
    await this.kv.put(cacheKey, JSON.stringify(capabilities), { expirationTtl: 300 })
    return capabilities
  }

  async executeCapability(capabilityId: string, payload: any, tenant: string) {
    const request = new Request(
      `https://adk.internal/capabilities/${capabilityId}/execute`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-ID': tenant,
          'X-Service-Binding': 'true',
        },
        body: JSON.stringify(payload),
      }
    )

    const response = await this.service.fetch(request)
    return await response.json()
  }

  async getSchema(capabilityId: string, tenant: string) {
    const cacheKey = `capability-schema-${capabilityId}`
    const cached = await this.kv.get(cacheKey)
    if (cached) return JSON.parse(cached)

    const request = new Request(
      `https://adk.internal/capabilities/${capabilityId}/schema`,
      {
        method: 'GET',
        headers: {
          'X-Tenant-ID': tenant,
          'X-Service-Binding': 'true',
        },
      }
    )

    const response = await this.service.fetch(request)
    const schema = await response.json()

    // Cache for 1 hour
    await this.kv.put(cacheKey, JSON.stringify(schema), { expirationTtl: 3600 })
    return schema
  }
}

// ============================================================================
// TENANT ZERO SPINE: Canonical entity truth, signals, events
// ============================================================================

export class SpineConnector {
  private service: Service
  private kv: KVNamespace

  constructor(service: Service, kv: KVNamespace) {
    this.service = service
    this.kv = kv
  }

  async querySignals(params: {
    tenant_id: string
    entity_id?: string
    severity?: string
    limit?: number
  }) {
    const request = new Request(`https://spine.internal/signals/query`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Tenant-ID': params.tenant_id,
        'X-Service-Binding': 'true',
      },
      body: JSON.stringify({
        entity_id: params.entity_id,
        severity: params.severity,
        limit: params.limit || 10,
      }),
    })

    const response = await this.service.fetch(request)
    return await response.json()
  }

  async queryEvents(params: {
    tenant_id: string
    entity_id: string
    event_type?: string
    since?: number
    limit?: number
  }) {
    const request = new Request(`https://spine.internal/events/query`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Tenant-ID': params.tenant_id,
        'X-Service-Binding': 'true',
      },
      body: JSON.stringify({
        entity_id: params.entity_id,
        event_type: params.event_type,
        since: params.since,
        limit: params.limit || 100,
      }),
    })

    const response = await this.service.fetch(request)
    return await response.json()
  }

  async createEvent(params: {
    tenant_id: string
    entity_id: string
    event_type: string
    data: any
  }) {
    const request = new Request(`https://spine.internal/events/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Tenant-ID': params.tenant_id,
        'X-Service-Binding': 'true',
      },
      body: JSON.stringify({
        entity_id: params.entity_id,
        event_type: params.event_type,
        data: params.data,
      }),
    })

    const response = await this.service.fetch(request)
    return await response.json()
  }

  async streamEvents(tenant: string) {
    const request = new Request(`https://spine.internal/events/stream`, {
      method: 'GET',
      headers: {
        'X-Tenant-ID': tenant,
        'X-Service-Binding': 'true',
      },
    })

    return await this.service.fetch(request)
  }
}

// ============================================================================
// FACTORY: Create all service connectors with KV caching
// ============================================================================

export function createServiceConnectors(env: CloudflareEnv) {
  return {
    mcp: new MCPConnector(env.MCP_SERVICE, env.KV_CACHE),
    adk: new ADKConnector(env.ADK_SERVICE, env.KV_CACHE),
    spine: new SpineConnector(env.SPINE_SERVICE, env.KV_CACHE),
  }
}

export type ServiceConnectors = ReturnType<typeof createServiceConnectors>
