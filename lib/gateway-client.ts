/**
 * INTEGRATEWISE GATEWAY CLIENT SDK
 * 
 * Universal SDK for all frontends (web, mobile, desktop, CLI) to communicate
 * with the locked Gateway backend.
 * 
 * Usage:
 *   import { GatewayClient } from '@integratewise/gateway-client'
 *   
 *   const client = new GatewayClient({
 *     url: 'https://integratewise-gateway.workers.dev',
 *     token: 'jwt_token_here'
 *   })
 *   
 *   // Send chat message
 *   const response = await client.chat.sendMessage({
 *     threadId: 'thread-uuid',
 *     content: 'What are my top risks?'
 *   })
 *   
 *   // Query memory
 *   const memory = await client.memory.query({
 *     scope: 'org',
 *     query: 'renewal risks'
 *   })
 */

type GatewayResponse<T> = {
  data?: T
  error?: {
    code: string
    message: string
    details?: Record<string, unknown>
  }
  status: number
}

type RequestOptions = {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE'
  headers?: Record<string, string>
  body?: unknown
}

export class GatewayClient {
  private url: string
  private token: string
  private wsUrl: string
  private ws?: WebSocket

  constructor(options: { url: string; token: string }) {
    this.url = options.url.replace(/\/$/, '')
    this.token = options.token
    this.wsUrl = this.url.replace(/^https/, 'wss').replace(/^http/, 'ws')
  }

  /**
   * Make a request to the Gateway
   */
  private async request<T>(
    path: string,
    options: RequestOptions
  ): Promise<GatewayResponse<T>> {
    try {
      const response = await fetch(`${this.url}${path}`, {
        method: options.method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.token}`,
          ...options.headers,
        },
        body: options.body ? JSON.stringify(options.body) : undefined,
      })

      const data = await response.json()

      if (!response.ok) {
        return {
          error: data.error || { code: 'UNKNOWN_ERROR', message: 'Unknown error' },
          status: response.status,
        }
      }

      return { data, status: response.status }
    } catch (error) {
      return {
        error: {
          code: 'NETWORK_ERROR',
          message: error instanceof Error ? error.message : 'Network error',
        },
        status: 0,
      }
    }
  }

  /**
   * Connect to WebSocket for real-time updates
   */
  public connectWebSocket(onMessage: (data: unknown) => void): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(`${this.wsUrl}/api/v1/ws`)

        this.ws.onopen = () => {
          this.ws?.send(
            JSON.stringify({
              type: 'authenticate',
              token: this.token,
            })
          )
          resolve()
        }

        this.ws.onmessage = (event) => {
          const data = JSON.parse(event.data)
          onMessage(data)
        }

        this.ws.onerror = (error) => {
          reject(error)
        }
      } catch (error) {
        reject(error)
      }
    })
  }

  public disconnectWebSocket() {
    if (this.ws) {
      this.ws.close()
      this.ws = undefined
    }
  }

  // ============================================================================
  // AUTH
  // ============================================================================

  auth = {
    login: async (email: string, password: string) => {
      return this.request('/api/v1/auth/login', {
        method: 'POST',
        body: { email, password },
      })
    },

    logout: async () => {
      return this.request('/api/v1/auth/logout', {
        method: 'POST',
      })
    },

    me: async () => {
      return this.request('/api/v1/auth/me', {
        method: 'GET',
      })
    },
  }

  // ============================================================================
  // ENTITY 360
  // ============================================================================

  entity = {
    get: async (entityType: string, entityId: string) => {
      return this.request(`/api/v1/entity/${entityType}/${entityId}`, {
        method: 'GET',
      })
    },

    search: async (query: string) => {
      return this.request('/api/v1/entity/search', {
        method: 'POST',
        body: { query },
      })
    },
  }

  // ============================================================================
  // MEMORY
  // ============================================================================

  memory = {
    query: async (scope: 'org' | 'work' | 'personal' | 'audit', query: string, limit = 10) => {
      return this.request('/api/v1/memory/query', {
        method: 'POST',
        body: { scope, query, limit },
      })
    },

    save: async (item: {
      scope: 'org' | 'work' | 'personal' | 'audit'
      content: string
      classification: 'fact' | 'observation' | 'insight' | 'rule' | 'reminder'
    }) => {
      return this.request('/api/v1/memory/save', {
        method: 'POST',
        body: item,
      })
    },

    delete: async (id: string) => {
      return this.request(`/api/v1/memory/${id}`, {
        method: 'DELETE',
      })
    },
  }

  // ============================================================================
  // CONNECTORS (CONTINUITY BRIDGE)
  // ============================================================================

  connectors = {
    list: async () => {
      return this.request('/api/v1/connectors', {
        method: 'GET',
      })
    },

    get: async (connectorId: string) => {
      return this.request(`/api/v1/connectors/${connectorId}`, {
        method: 'GET',
      })
    },

    sync: async (connectorId: string, force = false) => {
      return this.request(`/api/v1/connectors/${connectorId}/sync`, {
        method: 'POST',
        body: { force },
      })
    },

    authorize: async (provider: string, code: string) => {
      return this.request('/api/v1/connectors/authorize', {
        method: 'POST',
        body: { provider, code },
      })
    },
  }

  // ============================================================================
  // SPINE EVENTS
  // ============================================================================

  spine = {
    query: async (filters: {
      source?: string
      type?: string
      startDate?: string
      endDate?: string
      limit?: number
    }) => {
      return this.request('/api/v1/spine/query', {
        method: 'POST',
        body: filters,
      })
    },

    get: async (eventId: string) => {
      return this.request(`/api/v1/spine/events/${eventId}`, {
        method: 'GET',
      })
    },
  }

  // ============================================================================
  // CAPABILITIES
  // ============================================================================

  capabilities = {
    list: async () => {
      return this.request('/api/v1/capabilities', {
        method: 'GET',
      })
    },

    get: async (capabilityId: string) => {
      return this.request(`/api/v1/capabilities/${capabilityId}`, {
        method: 'GET',
      })
    },

    execute: async (capabilityId: string, inputs: Record<string, unknown>, context?: Record<string, unknown>) => {
      return this.request(`/api/v1/capabilities/${capabilityId}/execute`, {
        method: 'POST',
        body: { inputs, context },
      })
    },

    getExecution: async (executionId: string) => {
      return this.request(`/api/v1/capabilities/execution/${executionId}`, {
        method: 'GET',
      })
    },
  }

  // ============================================================================
  // PROPOSALS & APPROVALS
  // ============================================================================

  proposals = {
    create: async (title: string, description: string, action: Record<string, unknown>, expiresIn?: number) => {
      return this.request('/api/v1/proposals', {
        method: 'POST',
        body: { title, description, action, expiresIn },
      })
    },

    get: async (proposalId: string) => {
      return this.request(`/api/v1/proposals/${proposalId}`, {
        method: 'GET',
      })
    },

    approve: async (proposalId: string, approved: boolean, reason?: string) => {
      return this.request(`/api/v1/proposals/${proposalId}/approve`, {
        method: 'POST',
        body: { approved, reason },
      })
    },
  }

  // ============================================================================
  // SIGNALS & INSIGHTS
  // ============================================================================

  insights = {
    query: async (filters: {
      entityType?: string
      entityId?: string
      type?: string
      limit?: number
    }) => {
      return this.request('/api/v1/insights/query', {
        method: 'POST',
        body: filters,
      })
    },

    get: async (insightId: string) => {
      return this.request(`/api/v1/insights/${insightId}`, {
        method: 'GET',
      })
    },
  }

  // ============================================================================
  // TASKS
  // ============================================================================

  tasks = {
    create: async (title: string, description: string, priority: 'low' | 'medium' | 'high' | 'critical', dueDate?: string) => {
      return this.request('/api/v1/tasks', {
        method: 'POST',
        body: { title, description, priority, dueDate },
      })
    },

    get: async (taskId: string) => {
      return this.request(`/api/v1/tasks/${taskId}`, {
        method: 'GET',
      })
    },

    complete: async (taskId: string) => {
      return this.request(`/api/v1/tasks/${taskId}/complete`, {
        method: 'POST',
      })
    },
  }

  // ============================================================================
  // CHAT (L1 Chat Shell)
  // ============================================================================

  chat = {
    createThread: async (title: string) => {
      return this.request('/api/v1/chat/threads', {
        method: 'POST',
        body: { title },
      })
    },

    sendMessage: async (threadId: string, content: string, context?: Record<string, unknown>) => {
      return this.request('/api/v1/chat/message', {
        method: 'POST',
        body: { threadId, content, context },
      })
    },

    getHistory: async (threadId: string, limit = 50, offset = 0) => {
      return this.request(
        `/api/v1/chat/history?threadId=${threadId}&limit=${limit}&offset=${offset}`,
        {
          method: 'GET',
        }
      )
    },

    deleteThread: async (threadId: string) => {
      return this.request(`/api/v1/chat/threads/${threadId}`, {
        method: 'DELETE',
      })
    },
  }
}

// Export for use in all frontends
export default GatewayClient
