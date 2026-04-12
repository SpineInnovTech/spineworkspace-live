/**
 * Connector Service Types
 */

export interface Env {
  DATABASE_URL: string;
  SPINE: ServiceBinding;
  LOADER: ServiceBinding;
}

export interface ServiceBinding {
  fetch(request: Request): Promise<Response>;
}

export interface ConnectorConfig {
  entityTypes: string[];
  flowType: "A" | "B" | "C";
  enabled: boolean;
}

export interface TenantSpineConfig {
  tenantId: string;
  domains: string[];
  industry?: string;
  schemaVersion: string;
  allowedEntityTypes: string[];
  connectorConfigs: Record<string, ConnectorConfig>;
  connectedConnectors?: string[];
  depthMatrixSnapshot?: Record<string, any>;
}
