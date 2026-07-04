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
  baseUrl: string;
  projectId: string;
  sessionToken?: string;
}

export interface Integration {
  id: string
  provider: string
  status: 'active' | 'pending' | 'revoked' | 'expired' | 'not_connected'
  created_by?: string
  metadata?: Record<string, unknown>
  created_at?: string
  updated_at?: string
}

export interface IntegrationStatus {
  provider: string
  status: 'connected' | 'expired' | 'not_connected' | 'pending' | 'revoked'
  connection_id: string
  created_at?: string
  metadata?: Record<string, unknown>
}

export class GatewaySDK {
  private baseUrl: string;
  private projectId: string;
  private sessionToken?: string;

  constructor(config: GatewayConfig) {
    this.baseUrl = config.baseUrl;
    this.projectId = config.projectId;
    this.sessionToken = config.sessionToken;
  }

  /**
   * Entity360: Get complete entity context
   */
  async getEntity(entityId: string) {
    return this.fetch(`/api/v1/entity360/${entityId}`);
  }

  async listEntities(type: string, filters?: Record<string, unknown>) {
    const params = new URLSearchParams();
    params.set("type", type);
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        params.set(key, String(value));
      });
    }
    return this.fetch(`/api/v1/entity360?${params}`);
  }

  /**
   * Memory: Retrieve and store adaptive memory
   */
  async getMemory(contextId: string) {
    return this.fetch(`/api/v1/memory/${contextId}`);
  }

  async updateMemory(contextId: string, data: Record<string, unknown>) {
    return this.fetch(`/api/v1/memory/${contextId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  /**
   * Twin: AI capabilities
   */
  async chat(message: string, context?: Record<string, unknown>) {
    return this.fetch(`/api/v1/twin/chat`, {
      method: "POST",
      body: JSON.stringify({ message, context }),
    });
  }

  async reason(task: string, context?: Record<string, unknown>) {
    return this.fetch(`/api/v1/twin/reason`, {
      method: "POST",
      body: JSON.stringify({ task, context }),
    });
  }

  /**
   * Signals: Risk detection
   */
  async getSignals(entityId: string) {
    return this.fetch(`/api/v1/signals/${entityId}`);
  }

  async listSignals(filters?: Record<string, unknown>) {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        params.set(key, String(value));
      });
    }
    return this.fetch(`/api/v1/signals?${params}`);
  }

  /**
   * Insights: AI analysis
   */
  async getInsights(entityId: string) {
    return this.fetch(`/api/v1/insights/${entityId}`);
  }

  async generateInsight(entityId: string, context?: Record<string, unknown>) {
    return this.fetch(`/api/v1/insights/${entityId}/generate`, {
      method: "POST",
      body: JSON.stringify(context),
    });
  }

  /**
   * Predictions: Forecasts
   */
  async getPredictions(entityId: string) {
    return this.fetch(`/api/v1/predictions/${entityId}`);
  }

  async predictOutcome(entityId: string, scenario: Record<string, unknown>) {
    return this.fetch(`/api/v1/predictions/${entityId}/predict`, {
      method: "POST",
      body: JSON.stringify(scenario),
    });
  }

  /**
   * Handoff: Multi-agent coordination
   */
  async createHandoff(fromAgent: string, toAgent: string, context: Record<string, unknown>) {
    return this.fetch(`/api/v1/handoff`, {
      method: "POST",
      body: JSON.stringify({ fromAgent, toAgent, context }),
    });
  }

  async getHandoff(handoffId: string) {
    return this.fetch(`/api/v1/handoff/${handoffId}`);
  }

  /**
   * Stream: Real-time data
   */
  async createStream(entityId: string, eventTypes: string[]) {
    return this.fetch(`/api/v1/stream`, {
      method: "POST",
      body: JSON.stringify({ entityId, eventTypes }),
    });
  }

  async subscribeToStream(streamId: string, callback: (data: unknown) => void) {
    const eventSource = new EventSource(`${this.baseUrl}/api/v1/stream/${streamId}`);
    eventSource.onmessage = (event) => {
      callback(JSON.parse(event.data));
    };
    return eventSource;
  }

  /**
   * MCP: Multi-connector protocol (200+ data sources)
   */
  async listConnectors() {
    return this.fetch(`/api/v1/mcp/connectors`);
  }

  async getConnector(connectorId: string) {
    return this.fetch(`/api/v1/mcp/connectors/${connectorId}`);
  }

  async testConnector(connectorId: string, config: Record<string, unknown>) {
    return this.fetch(`/api/v1/mcp/connectors/${connectorId}/test`, {
      method: "POST",
      body: JSON.stringify(config),
    });
  }

  async queryConnector(connectorId: string, query: Record<string, unknown>) {
    return this.fetch(`/api/v1/mcp/connectors/${connectorId}/query`, {
      method: "POST",
      body: JSON.stringify(query),
    });
  }

  /**
<<<<<<< HEAD:apps/web-backup-1782830336/lib/gateway-sdk.ts
   * Integrations: Nango-backed external connections
   */
  integrations = {
    list: async (): Promise<{ integrations: Integration[] }> => {
      return this.fetch('/api/v1/integrations') as Promise<{ integrations: Integration[] }>
    },

    getStatus: async (provider: string): Promise<IntegrationStatus> => {
      return this.fetch(`/api/v1/integrations/${provider}`) as Promise<IntegrationStatus>
    },

    authorize: async (
      provider: string,
      extraParams?: Record<string, string>
    ): Promise<{ authorization_url: string; connection_id: string }> => {
      return this.fetch(`/api/v1/integrations/${provider}/authorize`, {
        method: 'POST',
        body: JSON.stringify({ extra_params: extraParams }),
      }) as Promise<{ authorization_url: string; connection_id: string }>
    },

    disconnect: async (provider: string): Promise<{ success: boolean }> => {
      return this.fetch(`/api/v1/integrations/${provider}`, {
        method: 'DELETE',
      }) as Promise<{ success: boolean }>
    },
  }

  /**
   * Workspace: Dashboard & projection
   */
  workspace = {
    dashboard: async (): Promise<any> => {
      return this.fetch(`/api/v1/workspace/dashboard`)
    },

    info: async (): Promise<any> => {
      return this.fetch(`/api/v1/workspace`)
    },
  }
=======
   * Projection: Load workspace-specific projection (single request)
   */
  async loadProjection(projectionId: string) {
    return this.fetch(`/api/v1/projection/${projectionId}`);
  }

  /**
   * Workspace: Load complete dashboard for workspace
   */
  workspace = {
    dashboard: async () => {
      return this.fetch(`/api/v1/workspace/dashboard`);
    },
    load: async () => {
      return this.fetch(`/api/v1/workspace`);
    },
    getContext: async () => {
      return this.fetch(`/api/v1/workspace/context`);
    },
  };
>>>>>>> origin/claude/projection-facade-layer-o3yg9o:apps/web/lib/gateway-sdk.ts

  /**
   * Health: System health
   */
  async getHealth() {
    return this.fetch(`/api/v1/health`);
  }

  async getMetrics() {
    return this.fetch(`/api/v1/health/metrics`);
  }

  /**
   * Internal fetch helper
   */
  private async fetch(path: string, options: RequestInit = {}): Promise<unknown> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "X-Project-ID": this.projectId,
    };

    if (this.sessionToken) {
      headers["Authorization"] = `Bearer ${this.sessionToken}`;
    }

    const response = await fetch(`${this.baseUrl}${path}`, {
      ...options,
      headers: {
        ...headers,
        ...options.headers,
      },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || `API Error: ${response.status}`);
    }

    return response.json();
  }

  /**
   * Set session token (when user authenticates)
   */
  setSessionToken(token: string) {
    this.sessionToken = token;
  }

  /**
   * Clear session token (when user logs out)
   */
  clearSessionToken() {
    this.sessionToken = undefined;
  }
}

/**
 * Singleton instance
 */
let gatewayInstance: GatewaySDK | null = null;

export function initializeGateway(config: GatewayConfig): GatewaySDK {
  gatewayInstance = new GatewaySDK(config);
  return gatewayInstance;
}

export function getGateway(): GatewaySDK {
  if (!gatewayInstance) {
    throw new Error("Gateway SDK not initialized. Call initializeGateway() first.");
  }
  return gatewayInstance;
}
