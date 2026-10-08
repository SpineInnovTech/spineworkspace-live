/**
 * SpineWorkspace Gateway API Client
 * Handles all communication with the platform backend
 */

import type {
  LegacyClientWorkbench,
  Department,
  Connector,
  IntegrationConnection,
  OnboardingState,
  SyncJob,
  ApiResponse,
  SpineEntity,
  Capability,
  TenantConfig,
} from "./types";

export class SpineWorkspaceClient {
  private baseUrl: string;
  private token: string;
  private tenantId: string;
  private userId?: string;

  constructor(config: { baseUrl?: string; token: string; tenantId: string; userId?: string }) {
    this.baseUrl = config.baseUrl || process.env.NEXT_PUBLIC_GATEWAY_URL || "http://localhost:8787";
    this.token = config.token;
    this.tenantId = config.tenantId;
    this.userId = config.userId;
  }

  private async request<T = any>(method: string, path: string, body?: any): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${this.token}`,
    };
    if (this.tenantId) {
      headers["X-Tenant-ID"] = this.tenantId;
    }
    if (this.userId) {
      headers["X-User-ID"] = this.userId;
    }

    const response = await fetch(url, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error((error as any).message || `HTTP ${response.status}: ${response.statusText}`);
    }

    return response.json();
  }

  // Generic HTTP helpers
  async get<T = any>(path: string): Promise<T> {
    return this.request<T>("GET", path);
  }

  async post<T = any>(path: string, body?: any): Promise<T> {
    return this.request<T>("POST", path, body);
  }

  async put<T = any>(path: string, body?: any): Promise<T> {
    return this.request<T>("PUT", path, body);
  }

  async patch<T = any>(path: string, body?: any): Promise<T> {
    return this.request<T>("PATCH", path, body);
  }

  async delete<T = any>(path: string): Promise<T> {
    return this.request<T>("DELETE", path);
  }

  // Workspace & Projection
  async getWorkbench(department: Department): Promise<LegacyClientWorkbench> {
    return this.request("GET", `/api/v1/workspace/projection/${department}`);
  }

  async getEntities(type?: string, limit: number = 50): Promise<{ entities: SpineEntity[] }> {
    const params = new URLSearchParams();
    if (type) params.append("type", type);
    params.append("limit", limit.toString());

    return this.request("GET", `/api/v1/workspace/entities?${params.toString()}`);
  }

  async getReadiness(): Promise<{ readiness: any }> {
    return this.request("GET", "/api/v1/workspace/readiness");
  }

  // Connectors
  async getConnectors(): Promise<{ connectors: IntegrationConnection[] }> {
    return this.request("GET", "/api/v1/workspace/connectors");
  }

  async getConnectorCatalog(): Promise<{ connectors: Connector[]; total: number }> {
    return this.request("GET", "/api/v1/workspace/connectors/catalog");
  }

  async registerConnector(
    provider: string,
    flowType: "A" | "B" | "C"
  ): Promise<{ success: boolean; connector_id: string }> {
    return this.request("POST", "/api/v1/workspace/register-connector", {
      provider,
      flowType,
    });
  }

  async startConnectorAuth(provider: string): Promise<{ auth_url: string; state: string }> {
    return this.request("POST", `/api/v1/integrations/${provider}/authorize`);
  }

  async disconnectConnector(connectorId: string): Promise<{ success: boolean }> {
    return this.request("POST", `/api/v1/workspace/connectors/${connectorId}/disconnect`);
  }

  // Integrations
  async getIntegrations(): Promise<IntegrationConnection[]> {
    return this.request("GET", "/api/v1/integrations");
  }

  async getIntegration(provider: string): Promise<IntegrationConnection> {
    return this.request("GET", `/api/v1/integrations/${provider}`);
  }

  async disconnectIntegration(provider: string): Promise<{ success: boolean }> {
    return this.request("DELETE", `/api/v1/integrations/${provider}`);
  }

  // Capabilities
  async getCapabilities(): Promise<{ capabilities: Capability[] }> {
    return this.request("GET", "/api/v1/workbench/capabilities");
  }

  async executeCapability(
    capability: string,
    params: Record<string, any>
  ): Promise<{ resolved: boolean; result: any; governance: any }> {
    return this.request("POST", "/api/v1/capabilities/resolve", {
      capability,
      params,
    });
  }

  // Onboarding
  async getOnboardingState(): Promise<{ onboarding: OnboardingState }> {
    return this.request("GET", "/api/v1/workspace/onboarding-state");
  }

  async initializeSpine(config: {
    domain: string;
    industry: string;
    department: string;
    connectors: Array<{ provider: string; flowType: "A" | "B" | "C" }>;
  }): Promise<{ tenantConfig: TenantConfig; syncJobs: SyncJob[] }> {
    return this.request("POST", "/api/v1/workspace/initialize-spine", config);
  }

  async completeOnboarding(preferences?: any): Promise<{ success: boolean; redirectUrl: string }> {
    return this.request("POST", "/api/v1/workspace/complete-onboarding", { preferences });
  }

  async getProgress(): Promise<{ type: string; jobs: SyncJob[] }> {
    return this.request("GET", "/api/v1/workspace/progress");
  }

  async getExtractionProgress(jobId: string): Promise<{
    jobId: string;
    status: string;
    progress: { total: number; processed: number; percentage: number };
    extractedCount: number;
  }> {
    return this.request("GET", `/api/v1/loader/creamy/${jobId}`);
  }

  // Health
  async health(): Promise<{ status: string; service: string; ts: number }> {
    return this.request("GET", "/health");
  }

  async readiness(): Promise<{
    status: string;
    services: Array<{ name: string; healthy: boolean; latency_ms: number }>;
  }> {
    return this.request("GET", "/health/ready");
  }

  /**
   * Record a Workbench projection or capability event.
   * These events feed the Spine so that writes can be synced back to
   * source systems through webhooks, connector sync, pipelines, or workflows.
   */
  async recordWorkbenchEvent(event: {
    type: "projection.view" | "capability.invoke" | "capability.complete";
    projection?: string;
    capability?: string;
    entity?: string;
    entityId?: string;
    syncModes?: string[];
    sourceSystems?: string[];
    metadata?: Record<string, any>;
  }): Promise<{ recorded: boolean }> {
    return this.request("POST", "/api/v1/workbench/events", event);
  }
}

// Singleton instance
let clientInstance: SpineWorkspaceClient | null = null;

export function createClient(config: {
  baseUrl?: string;
  token: string;
  tenantId: string;
  userId?: string;
}): SpineWorkspaceClient {
  clientInstance = new SpineWorkspaceClient(config);
  return clientInstance;
}

export function getClient(): SpineWorkspaceClient {
  if (!clientInstance) {
    throw new Error("Client not initialized. Call createClient() first.");
  }
  return clientInstance;
}
