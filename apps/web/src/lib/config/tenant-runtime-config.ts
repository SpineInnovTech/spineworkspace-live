/**
 * TenantRuntimeConfig
 *
 * The declarative control plane for IntegrateWise.
 * Configuration Manager is the only authority that produces this.
 * Every downstream layer (Activation Hub, Pipeline, Spine, Memory, Twin)
 * reads from this — none of them decide infra directly.
 *
 * Rule: CONFIG declares. WIRING RESOLVER resolves. PLATFORMS execute.
 */

// ─── Identity ────────────────────────────────────────────────────────────────

export type IdentityProvider = "descope" | "clerk" | "workos";

export interface IdentityConfig {
  provider: IdentityProvider;
  sessionStrategy: "jwt" | "session";
}

// ─── Connectivity ────────────────────────────────────────────────────────────

export type ConnectorAdapter = "nango" | "mcp" | "native" | "import";
export type AuthStrategy = "oauth" | "token" | "none";

export interface ConnectorBinding {
  adapter: ConnectorAdapter;
  authStrategy: AuthStrategy;
  requiredFor: string[]; // domain/continuity keys this connector serves
}

export interface ConnectivityConfig {
  manager: "integration-manager";
  providers: Record<string, ConnectorBinding>;
}

// ─── Spine ───────────────────────────────────────────────────────────────────

export type CanonicalStore = "d1" | "neon" | "supabase" | "planetscale";
export type StateCoordination = "durable_objects" | "redis" | "none";

export interface SpineConfig {
  canonicalStore: CanonicalStore;
  stateCoordination: StateCoordination;
}

// ─── Memory ──────────────────────────────────────────────────────────────────

export type ObjectStore = "r2" | "s3" | "vercel-blob";
export type VectorStore = "vectorize" | "pgvector" | "pinecone" | "weaviate";
export type CacheStore = "kv" | "upstash" | "redis";

export interface MemoryConfig {
  objectStore: ObjectStore;
  vectorStore: VectorStore;
  cache: CacheStore;
}

// ─── Intelligence ─────────────────────────────────────────────────────────────

export type IntelligenceRouter = "iw-cognition" | "ai-gateway" | "openrouter";
export type ModelProvider = "openai" | "anthropic" | "google" | "groq" | "mistral";

export interface IntelligenceConfig {
  router: IntelligenceRouter;
  providers: ModelProvider[];
  defaultModel: string;
}

// ─── Governance ───────────────────────────────────────────────────────────────

export type GovernanceProfile = "human-in-loop" | "auto-approve" | "strict-approval";

export interface GovernanceConfig {
  profile: GovernanceProfile;
  requireApprovalFor: ("writes" | "deletions" | "external-calls" | "ai-actions")[];
}

// ─── Execution ────────────────────────────────────────────────────────────────

export type ExecutionRuntime = "cloudflare-workers" | "vercel-edge" | "node";
export type QueueProvider = "cloudflare-queues" | "upstash-qstash" | "inngest";

export interface ExecutionConfig {
  runtime: ExecutionRuntime;
  queue: QueueProvider;
}

// ─── Workspace ────────────────────────────────────────────────────────────────

export type WorkspaceProjection = "customer-zero" | "cs-continuity" | "sales-pipeline" | "ops-intelligence";

export interface WorkspaceConfig {
  projection: WorkspaceProjection;
  domains: string[];
}

// ─── Activation Plan ─────────────────────────────────────────────────────────

export interface ActivationPlanEntry {
  connectorId: string;
  name: string;
  connectorClass: "ai_surface" | "knowledge" | "engineering" | "crm" | "communication" | "runtime" | "automation";
  requiredFor: string[];
  wiring: ConnectorBinding;
  state: "ready_to_connect" | "pending_auth" | "connected" | "discovering" | "active";
}

// ─── Profile ─────────────────────────────────────────────────────────────────

export type OperatingMode =
  | "founder_operator"
  | "department_lead"
  | "individual_contributor"
  | "customer_success"
  | "sales_revenue"
  | "operations"
  | "business_intelligence"
  | "engineering";

export type ContinuityScope = "organization" | "department" | "accounts" | "project" | "personal";

export interface ProfileConfig {
  id: string; // e.g. "customer-zero", "customer-success"
  operatingMode: OperatingMode;
  continuityScope: ContinuityScope;
}

// ─── Root Config ──────────────────────────────────────────────────────────────

export interface TenantRuntimeConfig {
  tenantId: string;
  compiledAt: string;
  version: "1.0";

  // Profile identifies what this config is — the router reads lifecycle, not profile.id
  profile: ProfileConfig;

  identity: IdentityConfig;
  connectivity: ConnectivityConfig;
  spine: SpineConfig;
  memory: MemoryConfig;
  intelligence: IntelligenceConfig;
  governance: GovernanceConfig;
  execution: ExecutionConfig;
  workspace: WorkspaceConfig;

  /** Ordered activation plan produced by the Wiring Resolver. */
  activationPlan: ActivationPlanEntry[];
}

// ─── Compiled Config Envelope ─────────────────────────────────────────────────
// The transport wrapper. Lifecycle Router consumes the envelope.
// Config Manager is the only authority that produces it.

export interface CompiledConfigEnvelope {
  configId: string;
  tenantId: string;
  configVersion: string;
  schemaVersion: string;
  sourceIntentVersion: string;
  compiledAt: string;
  checksum: string;
  config: TenantRuntimeConfig;
}

// ─── Customer Zero canonical config ──────────────────────────────────────────
// A static reference profile. The WiringResolver produces the real one from onboarding.

export const CUSTOMER_ZERO_PROFILE: ProfileConfig = {
  id: "customer-zero",
  operatingMode: "founder_operator",
  continuityScope: "organization",
};

// ─── Resolved Runtime Bindings ────────────────────────────────────────────────

/**
 * What downstream surfaces consume.
 * Surfaces call runtime methods — never provider SDKs directly.
 */
export interface ResolvedRuntime {
  identity: { provider: IdentityProvider };
  connectivity: {
    connect: (connectorId: string) => Promise<void>;
    getBinding: (connectorId: string) => ConnectorBinding | undefined;
    activationPlan: ActivationPlanEntry[];
  };
  spine: { store: CanonicalStore; coordination: StateCoordination };
  memory: { object: ObjectStore; vector: VectorStore; cache: CacheStore };
  intelligence: { router: IntelligenceRouter; defaultModel: string };
  governance: { profile: GovernanceProfile };
  execution: { runtime: ExecutionRuntime; queue: QueueProvider };
}
