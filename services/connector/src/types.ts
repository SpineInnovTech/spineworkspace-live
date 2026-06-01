/**
 * Connector Service Types
 */

export interface Env {
  DATABASE_URL: string;
  SUPABASE_URL: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
  TOKEN_ENCRYPTION_KEY?: string;
  NANGO_SECRET_KEY?: string;
  NANGO_WEBHOOK_SECRET?: string;
  PIPELINE_QUEUE: Queue;
  KNOWLEDGE_QUEUE?: Queue;
  MCP_IDEMPOTENCY?: KVNamespace;
  CONNECTOR_STATUS?: KVNamespace;
  EDGE_DB?: D1Database;
  FILES?: R2Bucket;
  KNOWLEDGE?: Fetcher;
  CONNECTOR_SYNC?: Fetcher;
  ENVIRONMENT?: string;
  /** @deprecated use SUPABASE bindings */
  SPINE?: ServiceBinding;
  /** @deprecated use loader routes directly */
  LOADER?: ServiceBinding;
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
