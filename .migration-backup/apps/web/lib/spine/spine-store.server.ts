import "server-only";
import { resolveGatewayFetcher } from "@/lib/server/gateway-transport";
import { defaultGatewayOrigin } from "@/lib/gateway/default-origin";

/**
 * SpineStore — provider-agnostic platform contract for the canonical Spine.
 *
 * ALL requests route through the Gateway (gateway.spineworkspace.com).
 * NEVER direct database access — that's the platform boundary.
 *
 * Frozen laws honored here:
 * - The Spine is the canonical source of operational truth.
 * - Provider choices stay behind stable platform contracts.
 * - Every meaningful mutation records provenance via spine_events.
 */

const GATEWAY_URL = process.env.NEXT_PUBLIC_IW_API_URL || defaultGatewayOrigin();

async function gatewayFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const url = `${GATEWAY_URL}${path}`;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  // Forward auth if present in the request context
  // In production this comes from Clerk session via middleware
  const authHeader = process.env.IW_INTERNAL_API_KEY;
  if (authHeader) {
    headers["Authorization"] = `Bearer ${authHeader}`;
  }

  const response = await (await resolveGatewayFetcher())(url, {
    ...options,
    headers,
    // Force fresh data for marketplace reads
    cache: options.method === "GET" ? "no-store" : undefined,
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Gateway error ${response.status}: ${text}`);
  }

  const payload = await response.json();

  if (payload && typeof payload === "object" && "success" in payload) {
    if ((payload as { success?: boolean }).success === false) {
      throw new Error(
        typeof (payload as { error?: unknown }).error === "string"
          ? (payload as unknown as { error: string }).error
          : "Gateway request failed"
      );
    }

    if ("data" in payload) {
      return (payload as { data: T }).data;
    }
  }

  return payload as T;
}

function withTenant<T extends object>(params: T, tenantId: string): T & { tenant_id: string } {
  return { ...params, tenant_id: tenantId };
}

export const spineStore = {
  // ──────────────────────────────────────────────────────────────────────────
  // MARKETPLACE APPS
  // ──────────────────────────────────────────────────────────────────────────

  async listMarketplaceApps(): Promise<MarketplaceApp[]> {
    return gatewayFetch<MarketplaceApp[]>("/api/v1/marketplace/apps");
  },

  async getMarketplaceApp(id: string): Promise<MarketplaceApp | null> {
    try {
      return await gatewayFetch<MarketplaceApp>(`/api/v1/marketplace/apps/${id}`);
    } catch {
      return null;
    }
  },

  // ──────────────────────────────────────────────────────────────────────────
  // CONNECTOR REGISTRY
  // ──────────────────────────────────────────────────────────────────────────

  async listConnectorRegistry(): Promise<ConnectorRegistryEntry[]> {
    return gatewayFetch<ConnectorRegistryEntry[]>("/api/v1/spine/connector_registry");
  },

  // ──────────────────────────────────────────────────────────────────────────
  // CONNECTIONS
  // ──────────────────────────────────────────────────────────────────────────

  async listConnections(tenantId: string): Promise<SpineConnection[]> {
    return gatewayFetch<SpineConnection[]>(
      `/api/v1/spine/connections?tenant_id=${encodeURIComponent(tenantId)}`
    );
  },

  async getConnection(tenantId: string, connectionId: string): Promise<SpineConnection | null> {
    try {
      return await gatewayFetch<SpineConnection>(
        `/api/v1/spine/connections/${connectionId}?tenant_id=${encodeURIComponent(tenantId)}`
      );
    } catch {
      return null;
    }
  },

  async createConnection(tenantId: string, input: CreateConnectionInput): Promise<SpineConnection> {
    return gatewayFetch<SpineConnection>("/api/v1/spine/connections", {
      method: "POST",
      body: JSON.stringify(withTenant(input, tenantId)),
    });
  },

  async activateApp(input: { tenantSlug: string; appId: string; actorId?: string }): Promise<{
    appId: string;
    install: AppInstall;
    onboardingTriggered: boolean;
  }> {
    let app: MarketplaceApp | null = null;
    try {
      app = await gatewayFetch<MarketplaceApp>(`/api/v1/marketplace/apps/${input.appId}`);
    } catch {
      app = null;
    }
    if (!app) {
      throw new Error(`Marketplace app not found: ${input.appId}`);
    }

    let connection: SpineConnection | null = null;
    if (app.connector_id) {
      connection = await gatewayFetch<SpineConnection>("/api/v1/spine/connections", {
        method: "POST",
        body: JSON.stringify(
          withTenant(
            {
              connector_id: app.connector_id,
              display_name: app.name,
              config: {},
              metadata: { marketplace_app_id: input.appId, installed_by: input.actorId },
            },
            input.tenantSlug
          )
        ),
      });
    }
    const now = new Date().toISOString();
    const install: AppInstall = {
      id: `install-${input.appId}`,
      tenant_id: input.tenantSlug,
      marketplace_app_id: input.appId,
      connection_id: connection?.id,
      status: connection ? "installed" : "pending",
      config: {},
      installed_by: input.actorId,
      created_at: now,
      updated_at: now,
    };

    return {
      appId: input.appId,
      install,
      onboardingTriggered: app.onboarding_trigger !== false,
    };
  },

  async activateConnector(input: {
    tenantSlug: string;
    connectorId: string;
    actorId?: string;
  }): Promise<SpineConnection> {
    return gatewayFetch<SpineConnection>("/api/v1/spine/connections", {
      method: "POST",
      body: JSON.stringify({
        tenant_id: input.tenantSlug,
        connector_id: input.connectorId,
        display_name: input.connectorId,
        config: {},
        installed_by: input.actorId,
      }),
    });
  },

  // ──────────────────────────────────────────────────────────────────────────
  // APP INSTALLS
  // ──────────────────────────────────────────────────────────────────────────

  async listAppInstalls(tenantId: string): Promise<AppInstall[]> {
    return gatewayFetch<AppInstall[]>(
      `/api/v1/marketplace/installations?tenant_id=${encodeURIComponent(tenantId)}`
    );
  },

  async getAppInstall(tenantId: string, installId: string): Promise<AppInstall | null> {
    try {
      return await gatewayFetch<AppInstall>(
        `/api/v1/marketplace/installations/${installId}?tenant_id=${encodeURIComponent(tenantId)}`
      );
    } catch {
      return null;
    }
  },

  async completeAppOnboarding(
    tenantId: string,
    input: CompleteOnboardingInput
  ): Promise<{ install: AppInstall; connection: SpineConnection | null }> {
    return gatewayFetch<{ install: AppInstall; connection: SpineConnection | null }>(
      "/api/v1/marketplace/installations",
      {
        method: "POST",
        body: JSON.stringify(withTenant(input, tenantId)),
      }
    );
  },
};

// ──────────────────────────────────────────────────────────────────────────
// TYPES
// ──────────────────────────────────────────────────────────────────────────

export interface MarketplaceApp {
  id: string;
  name: string;
  description: string;
  category: string;
  logo_url?: string;
  connector_id?: string;
  status: "available" | "preview" | "deprecated";
  required_scopes?: string[];
  config_schema?: Record<string, unknown>;
  version?: string;
  icon?: string;
  onboarding_trigger?: boolean;
  published?: boolean;
  tools?: string[];
  manifest?: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface ConnectorRegistryEntry {
  id: string;
  name: string;
  display_name: string;
  category: string;
  provider: string;
  auth_type: "oauth2" | "api_key" | "basic" | "custom";
  logo_url?: string;
  description?: string;
  capabilities?: string[];
  status: "active" | "inactive" | "deprecated";
  config_schema?: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface SpineConnection {
  id: string;
  tenant_id: string;
  connector_id: string;
  display_name: string;
  config: Record<string, unknown>;
  status: "connected" | "disconnected" | "error" | "pending";
  health_status?: "healthy" | "degraded" | "unhealthy";
  last_sync_at?: string;
  error_message?: string;
  metadata?: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface CreateConnectionInput {
  connector_id: string;
  display_name: string;
  config: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}

export interface AppInstall {
  id: string;
  tenant_id: string;
  marketplace_app_id: string;
  connection_id?: string;
  status: "installed" | "pending" | "failed" | "removed";
  config: Record<string, unknown>;
  installed_by?: string;
  created_at: string;
  updated_at: string;
}

export interface CompleteOnboardingInput {
  marketplace_app_id: string;
  connector_id: string;
  connection_config: Record<string, unknown>;
  connection_display_name: string;
  app_config?: Record<string, unknown>;
}
