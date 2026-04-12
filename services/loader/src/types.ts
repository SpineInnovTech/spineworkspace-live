/**
 * Loader Service Types
 *
 * The Loader runs embedded inside the Connector worker (v3.6 consolidated architecture).
 * At runtime, `env` is the Connector worker's Env, which provides all bindings below.
 */

export interface Env {
  [key: string]: unknown;

  /** Neon Postgres connection string (Supabase pooler) */
  DATABASE_URL: string;

  /** Supabase URL — used for connectors table reads */
  SUPABASE_URL: string;

  /** Supabase service-role key — server-side auth */
  SUPABASE_SERVICE_ROLE_KEY: string;

  /** AES-256-GCM key for token encryption/decryption */
  TOKEN_ENCRYPTION_KEY?: string;

  /** Pipeline queue — normalized records go here for 8-stage processing */
  PIPELINE_QUEUE: Queue<PipelineMessage>;

  /** Legacy loader queue (unused in v3.6) */
  LOADER_QUEUE?: Queue<LoaderMessage>;

  /** Spine service binding (Pipeline self-binding) */
  SPINE?: ServiceBinding;

  /** Connector-Sync service binding — used by scheduled() to trigger syncs */
  CONNECTOR_SYNC?: Fetcher;

  /** KV namespace for connector status + job tracking */
  CONNECTOR_STATUS?: KVNamespace;

  /** D1 edge DB for cursors and dedup */
  EDGE_DB?: D1Database;
}

export interface PipelineMessage {
  job_id: string;
  tenant_id: string;
  connector: string;
  entity_types: string[];
  phase: "creamy" | "needed" | "delta";
  records: Array<Record<string, any>>;
  metadata: {
    extracted_at?: string;
    count?: number;
    [key: string]: any;
  };
}

export interface LoaderMessage {
  tenant_id: string;
  connector: string;
  phase: "needed" | "delta";
  job_id: string;
}

export interface ServiceBinding {
  fetch(request: Request): Promise<Response>;
}

/**
 * Schema config row from `tenant_schema_configs` table.
 * Stores allowed entity types and connector configs per tenant.
 */
export interface TenantSchemaConfig {
  tenant_id: string;
  domain: string;
  industry?: string;
  department?: string;
  allowed_entity_types: string[];
  connector_configs: Record<
    string,
    {
      entityTypes: string[];
      flowType: "A" | "B" | "C";
      enabled: boolean;
    }
  >;
  depth_matrix: Record<string, any>;
  updated_at: string;
}
