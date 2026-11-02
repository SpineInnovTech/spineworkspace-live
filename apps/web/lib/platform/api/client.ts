/**
 * SpineWorkspace platform API Client
 * Single entry point for all platform API calls
 * Gateway: environment-resolved origin + /api/v1
 */

import { defaultGatewayOrigin } from "@/lib/gateway/default-origin";

export interface PlatformConfig {
  baseUrl?: string;
  token: string;
  tenantId: string;
  userId?: string;
  userRole?: "owner" | "admin" | "manager" | "member" | "viewer";
}

export class PlatformClient {
  private baseUrl: string;
  private config: PlatformConfig;

  constructor(config: PlatformConfig) {
    this.config = config;
    this.baseUrl = config.baseUrl || `${defaultGatewayOrigin()}/api/v1`;
  }

  private getHeaders(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.config.token}`,
      "x-tenant-id": this.config.tenantId,
      ...(this.config.userId && { "x-user-id": this.config.userId }),
      ...(this.config.userRole && { "x-user-role": this.config.userRole }),
      "Content-Type": "application/json",
    };
  }

  private async request<T>(
    methodOrPath: string,
    pathOrBody?: any,
    bodyOrOptions?: any,
    options?: { params?: Record<string, any> }
  ): Promise<T> {
    let method = "GET";
    let path = methodOrPath;
    let body = pathOrBody;
    let opts = bodyOrOptions;

    if (["GET", "POST", "PUT", "PATCH", "DELETE"].includes(methodOrPath.toUpperCase())) {
      method = methodOrPath.toUpperCase();
      path = pathOrBody as string;
      body = bodyOrOptions;
      opts = options;
    }

    const url = new URL(`${this.baseUrl}${path}`);

    if (opts?.params) {
      Object.entries(opts.params).forEach(([key, value]) => {
        url.searchParams.append(key, String(value));
      });
    }

    const response = await fetch(url.toString(), {
      method,
      headers: this.getHeaders(),
      ...(body && { body: JSON.stringify(body) }),
    });

    if (!response.ok) {
      const error = (await response.json().catch(() => ({}))) as any;
      throw new Error(error.error || error.message || `API Error: ${response.status}`);
    }

    return response.json();
  }

  // === Workspace & Projection ===

  async getWorkspaceProjection(department: string) {
    return this.request("GET", `/workspace/projection/${department}`);
  }

  async getWorkspaceEntities(type?: string, limit?: number) {
    return this.request<{ entities?: unknown[] }>("GET", `/workspace/entities`, undefined, {
      params: { ...(type && { type }), ...(limit && { limit }) },
    });
  }

  async getWorkspaceReadiness() {
    return this.request("GET", `/workspace/readiness`);
  }

  async getWorkspaceMetadata() {
    return this.request("GET", `/workspace/metadata`);
  }

  // === Connectors ===

  async listConnectors() {
    return this.request<{ connectors?: unknown[] }>("GET", `/workspace/connectors`);
  }

  async getConnectorCatalog(department?: string) {
    return this.request("GET", `/workspace/connectors/catalog`, undefined, {
      params: { ...(department && { department }) },
    });
  }

  async registerConnector(provider: string, flowType: "A" | "B" | "C") {
    return this.request("POST", `/workspace/register-connector`, {
      provider,
      flowType,
    });
  }

  async disconnectConnector(connectorId: string) {
    return this.request("POST", `/workspace/connectors/${connectorId}/disconnect`);
  }

  async createNangoSession() {
    return this.request("POST", `/workspace/connectors/nango-session`);
  }

  // === Integrations ===

  async listIntegrations() {
    return this.request<unknown[]>("GET", `/integrations`);
  }

  async getIntegration(provider: string) {
    return this.request("GET", `/integrations/${provider}`);
  }

  async authorizeIntegration(provider: string) {
    return this.request("POST", `/integrations/${provider}/authorize`);
  }

  async disconnectIntegration(provider: string) {
    return this.request("DELETE", `/integrations/${provider}`);
  }

  // === Capabilities ===

  async listCapabilities() {
    return this.request<{ capabilities?: unknown[] }>("GET", `/capabilities`);
  }

  async resolveCapability(capability: string, params?: any) {
    return this.request("POST", `/capabilities/resolve`, {
      capability,
      params: params || {},
    });
  }

  async getWorkbenchCapabilities() {
    return this.request("GET", `/workbench/capabilities`);
  }

  /** Governed Workbench path: human approval then Govern → Hermes (not direct execute). */
  async approveCapabilityPlan(planId: string) {
    return this.request("POST", `/workbench/capability-plans/${planId}/approve`, {
      confirmation: "approve",
    });
  }

  /** @deprecated Use approveCapabilityPlan — Gateway has no ungoverned execute route. */
  async executeCapabilityPlan(planId: string, _params?: any) {
    return this.approveCapabilityPlan(planId);
  }

  // === Intelligence & Cognitive ===

  async brainstorm(query: string, context?: any) {
    return this.request("POST", `/brainstorm`, {
      query,
      context: context || {},
    });
  }

  async twinReasoning(query: string, context?: any) {
    return this.request("POST", `/cognitive/twin`, {
      query,
      context: context || {},
    });
  }

  async getInsights() {
    return this.request("GET", `/cognitive/insights`);
  }

  // === Twin & Proposals ===

  async handoffToHuman(proposal: any, context?: any) {
    return this.request("POST", `/twin/handoff`, {
      proposal,
      context: context || {},
    });
  }

  async approveTwinHandoff(handoffId: string, reason?: string) {
    return this.request("POST", `/twin/handoff/${handoffId}/approve`, {
      reason: reason || "Approved",
    });
  }

  async rejectTwinHandoff(handoffId: string, reason?: string) {
    return this.request("POST", `/twin/handoff/${handoffId}/reject`, {
      reason: reason || "Rejected",
    });
  }

  // === Onboarding ===

  async getOnboardingState() {
    return this.request<{ onboarding?: unknown }>("GET", `/workspace/onboarding-state`);
  }

  async initializeSpine(domain: string, industry: string, department: string, connectors: any[]) {
    return this.request("POST", `/workspace/initialize-spine`, {
      domain,
      industry,
      department,
      connectors,
    });
  }

  async completeOnboarding(preferences?: any) {
    return this.request("POST", `/workspace/complete-onboarding`, {
      preferences: preferences || {},
    });
  }

  async getOnboardingProgress() {
    return this.request("GET", `/workspace/progress`);
  }

  async getLoaderProgress(jobId: string) {
    return this.request("GET", `/loader/creamy/${jobId}`);
  }

  // === Metrics ===

  async getSignalMetrics() {
    return this.request("GET", `/metrics/signals`);
  }

  // === Pipeline ===

  async getDashboardEntities(limit?: number) {
    return this.request("GET", `/pipeline/entities`, undefined, {
      params: { ...(limit && { limit }) },
    });
  }

  // === Health ===

  async getHealth() {
    return fetch(`${defaultGatewayOrigin()}/health`).then((r) => r.json());
  }

  async getReadiness() {
    return fetch(`${defaultGatewayOrigin()}/health/ready`).then((r) => r.json());
  }
}

export function createPlatformClient(config: PlatformConfig): PlatformClient {
  return new PlatformClient(config);
}
