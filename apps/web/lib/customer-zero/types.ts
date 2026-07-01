/**
 * IW-CUSTOMER-ZERO — One Ecosystem Connection Architecture
 *
 * Core principle:
 *   One workspace. One trust boundary. One Integration Manager.
 *   Everything else is a projection.
 *
 * The user connects their *workspace* to IntegrateWise once (the
 * EcosystemConnection). Integrations (Salesforce, Slack, …) are children of the
 * workspace that reuse that single trust boundary — never standalone
 * connections. Integration Manager writes TO the Spine; every frontend and the
 * Twin read FROM the Spine.
 */

export type ISOTimestamp = string

// ---------------------------------------------------------------------------
// Workspace — the root identity
// ---------------------------------------------------------------------------

export type WorkspaceTier = "starter" | "pro" | "enterprise"

export interface Workspace {
  id: string // iw_workspace_xxx
  slug: string // "acme-corp"
  name: string // "Acme Corp"
  tier: WorkspaceTier
  ecosystem_connection_id: string // ONE per workspace
  created_at: ISOTimestamp
}

// ---------------------------------------------------------------------------
// EcosystemConnection — the ONE trust boundary into the IntegrateWise ecosystem
// ---------------------------------------------------------------------------

export type EcosystemConnectionStatus = "active" | "pending" | "revoked"
export type EcosystemAuthProvider = "oauth2" | "saml" | "api_key"

/** Policy gates what integrations under this connection are allowed to do. */
export interface ConnectionPolicy {
  allow_write: boolean // Default false for Customer Zero
  require_approval: boolean // true = Loop A governance
  allowed_scopes: string[] // ["read:crm", "read:comms", "propose:ai"]
  data_retention_days: number // 90 for Customer Zero
}

export interface EcosystemConnection {
  id: string // iw_eco_xxx
  workspace_id: string // FK to Workspace
  status: EcosystemConnectionStatus
  auth_provider: EcosystemAuthProvider // How they auth into IW
  identity_token: string // Encrypted workspace JWT
  policy: ConnectionPolicy // What the workspace allows
  created_at: ISOTimestamp
  last_verified: ISOTimestamp
}

// ---------------------------------------------------------------------------
// Integration — a child of the workspace, reusing the ONE trust boundary
// ---------------------------------------------------------------------------

export type IntegrationProvider =
  | "salesforce"
  | "slack"
  | "hubspot"
  | "github"
  | "notion"
  | "linear"
  | (string & {}) // extensible without touching code

export type AdapterKind = "nango" | "mcp" | "native"

export type IntegrationStatus = "pending" | "connected" | "error" | "disabled"

export interface IntegrationHealth {
  status: IntegrationStatus
  last_sync_at?: ISOTimestamp
  last_error?: string
  error_count: number
  consecutive_failures: number
}

export interface IntegrationConfig {
  [key: string]: unknown
}

export interface Integration {
  id: string // iw_int_xxx
  workspace_id: string // Belongs to workspace
  ecosystem_connection_id: string // Uses the ONE trust boundary
  provider: IntegrationProvider
  adapter: AdapterKind
  status: IntegrationStatus
  config: IntegrationConfig // Provider-specific
  scopes: string[] // What THIS integration can access
  last_sync_at?: ISOTimestamp
  health: IntegrationHealth
}

// ---------------------------------------------------------------------------
// Adapter wiring records (Nango sits behind Integration Manager; MCP alongside)
// ---------------------------------------------------------------------------

export interface NangoAdapterConfig {
  integration_id: string
  nango_connection_id: string // Nango's internal ref
  provider_config_key: string // "salesforce" | "slack"
  synced_scopes: string[]
}

export interface MCPTool {
  name: string
  description?: string
}

export interface MCPResource {
  uri: string
  description?: string
}

export interface MCPAdapterConfig {
  integration_id: string
  server_url: string // MCP server endpoint
  tools: MCPTool[]
  resources: MCPResource[]
}

// ---------------------------------------------------------------------------
// Spine ingestion — the ONLY write path (Integration Manager -> Spine)
// ---------------------------------------------------------------------------

export type CanonicalEntityType =
  | "account"
  | "contact"
  | "case"
  | "task"
  | "conversation"
  | "message"

export interface CanonicalModel {
  entity_type: CanonicalEntityType
  external_id: string
  fields: Record<string, unknown>
  /** Keys used for cross-system entity resolution (email, domain, external_id). */
  resolution_keys: Record<string, string>
}

export interface SpineIngestionRecord {
  workspace_id: string
  source_integration_id: string // Which integration provided this
  entity_type: CanonicalEntityType
  raw_payload: unknown
  canonical_model: CanonicalModel // Normalized to Spine schema
  ingested_at: ISOTimestamp
}

/**
 * The sink Integration Manager writes canonicalized records into. In production
 * this is backed by the Spine ingestion queue / D1; in tests it can be an
 * in-memory collector. Integration Manager depends on this interface only — it
 * never reaches into Spine internals.
 */
export interface SpineIngestionSink {
  ingest(records: SpineIngestionRecord[]): Promise<void>
}
