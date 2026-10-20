/**
 * Model routing — observability, tiers, and retrieval at the adapter layer.
 */

export type ModelTier = "fast" | "balanced" | "critical";

export interface ModelMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ModelRequest {
  prompt: string;
  model?: string;
  messages?: ModelMessage[];
  systemPrompt?: string;
  maxTokens?: number;
  temperature?: number;
  tier?: ModelTier;
  /** When true, adapter may attach retrieval context (Vectorize / AI Search). */
  useRetrieval?: boolean;
  metadata?: Record<string, string>;
}

export interface ModelResponseSource {
  title: string;
  url?: string;
  score?: number;
}

export interface ModelResponse {
  content: string;
  model: string;
  cached: boolean;
  provider: string;
  cost: number;
  sources?: ModelResponseSource[];
}

export interface ModelChunk {
  content: string;
  done?: boolean;
}

export interface ModelGateway {
  generate(request: ModelRequest): Promise<ModelResponse>;
  stream?(request: ModelRequest): AsyncIterable<ModelChunk>;
}

// ─── Host-Derived Model Fabric & Scoped Resolution Contracts ──────────────────

export type ModelSourceKind =
  | "host"
  | "tenant_provider"
  | "platform_free"
  | "platform_managed"
  | "other_inference";

export type ModelExecutionMode = "host_execution" | "direct_inference";

export type ModelDriverType =
  | "anthropic"
  | "google"
  | "openai"
  | "openai-compatible"
  | "custom";

export interface ModelCostBasis {
  inputPerMillion?: number;
  outputPerMillion?: number;
  currency?: string;
}

export interface ModelRoute {
  route_id: string;
  model_id: string; // opaque verbatim string as returned by provider/host
  display_name?: string;
  provider_id: string; // e.g. "anthropic", "openai", "google", "deepseek", "litellm"
  driver_type?: ModelDriverType;
  base_url?: string;
  source_kind: ModelSourceKind;
  execution_mode: ModelExecutionMode;
  tenant_id?: string;
  workspace_id?: string;
  connection_id?: string;
  actor_id?: string;
  host_adapter?: string;
  installation_id?: string;
  capabilities?: string[]; // e.g. ["reasoning", "coding", "vision", "tools", "structured_output"]
  tier_class?: "frontier" | "balanced" | "fast" | "free";
  context_window?: number;
  max_output_tokens?: number;
  modalities?: string[]; // e.g. ["text", "image", "audio", "video"]
  cost_basis?: ModelCostBasis;
  quota_remaining?: number;
  observed_at: string;
  expires_at?: string;
  discovered_via: "host_report" | "provider_catalog" | "curated" | "dynamic_discovery";
  attestation_level: "self_reported" | "server_verified" | "curated";
  binding_policy_revision?: string;
  authorization_state?: "authorized" | "pending_consent" | "revoked" | "denied";
  health_status?: "healthy" | "degraded" | "unhealthy";
}

export interface ModelRoutingAuthority {
  tenantId: string;
  workspaceId?: string;
  principalId: string;
  roles?: string[];
  activeHost?: string;
  workId?: string;
  purpose?: string;
  delegationEvidence?: {
    delegatedFromHost?: string;
    delegationToken?: string;
  };
}

export interface IntelligenceCapabilityFloor {
  minTier?: "frontier" | "balanced" | "fast" | "free";
  requiredCapabilities?: string[];
  requiredModalities?: string[];
  minContextWindow?: number;
}

export interface IntelligenceRequirements {
  intent: string; // e.g. "reasoning", "coding", "triage", "vision", "chat"
  capabilityFloor?: IntelligenceCapabilityFloor;
  dataClassification?: "public" | "internal" | "confidential" | "restricted" | "personal";
  preferredCostPolicy?: "cheapest_sufficient" | "highest_capability" | "free_only";
  preferredModelId?: string;
  maxStalenessMs?: number;
}

export type ModelRouteResolution =
  | {
      state: "resolved_host";
      route: ModelRoute;
      handoffRequired: boolean;
      reason?: string;
    }
  | {
      state: "resolved_provider";
      route: ModelRoute;
      reason?: string;
    }
  | {
      state: "resolved_platform_free";
      route: ModelRoute;
      allowanceRemaining?: number;
      reason?: string;
    }
  | {
      state: "activation_required";
      capability: string;
      reason: string;
      candidateProviders?: string[];
    }
  | {
      state: "authorization_denied";
      reason: string;
    }
  | {
      state: "unavailable";
      reason: string;
    };

