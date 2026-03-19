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
  flowType: 'A' | 'B' | 'C';
  enabled: boolean;
}

export interface TenantSchemaConfig {
  tenantId: string;
  domain: string;
  industry?: string;
  department?: string;
  allowedEntityTypes: string[];
  connectorConfigs: Record<string, ConnectorConfig>;
  depthMatrix: Record<string, any>;
}
