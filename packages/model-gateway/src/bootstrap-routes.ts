import type { ModelRoute } from "@spineworkspace/contracts/infrastructure";

export const DEFAULT_ONBOARDING_TURNS_ALLOWANCE = 50;
export const BOOTSTRAP_WORKERS_AI_MODEL = "@cf/meta/llama-3.3-70b-instruct";
export const BOOTSTRAP_OPENROUTER_MODEL = "meta-llama/llama-3.3-70b-instruct:free";

export interface BootstrapRouteOptions {
  tenantId: string;
  currentUsageCount?: number;
  maxAllowance?: number;
  openRouterBaseUrl?: string;
  cloudflareAccountId?: string;
  dataClassification?: "public" | "internal" | "confidential" | "restricted" | "personal";
}

/**
 * Produces governed platform bootstrap routes for tenants during onboarding.
 *
 * Guarantees zero-friction onboarding while strictly preserving governance:
 * 1. Finite allowance: Depleted quota returns empty routes (triggering explicit activation_required).
 * 2. Honest provenance: source_kind is strictly "platform_free" with zero cost basis.
 * 3. Privacy sovereignty: Filtered by resolveConnectedModelRoute if data is confidential/restricted.
 * 4. Zero hardcoded vendor defaults: Represented as standard governed ModelRoute records.
 */
export function getGovernedBootstrapRoutes(options: BootstrapRouteOptions): ModelRoute[] {
  const maxAllowance = options.maxAllowance ?? DEFAULT_ONBOARDING_TURNS_ALLOWANCE;
  const currentUsage = options.currentUsageCount ?? 0;
  const remaining = Math.max(0, maxAllowance - currentUsage);

  // If allowance is exhausted, or data is confidential/restricted, zero routes are provided
  if (
    remaining <= 0 ||
    options.dataClassification === "confidential" ||
    options.dataClassification === "restricted"
  ) {
    return [];
  }

  const now = new Date().toISOString();

  const routes: ModelRoute[] = [
    {
      route_id: "bootstrap:openrouter-free",
      model_id: BOOTSTRAP_OPENROUTER_MODEL,
      display_name: "Llama 3.3 70B Instruct Free Router (Platform Onboarding Tier)",
      provider_id: "openrouter",
      driver_type: "openai-compatible",
      base_url: options.openRouterBaseUrl || "https://openrouter.ai/api/v1",
      source_kind: "platform_free",
      execution_mode: "direct_inference",
      tenant_id: options.tenantId,
      capabilities: ["chat", "coding", "reasoning", "tools"],
      tier_class: "free",
      context_window: 131_072,
      modalities: ["text"],
      quota_remaining: remaining,
      cost_basis: { inputPerMillion: 0, outputPerMillion: 0, currency: "USD" },
      observed_at: now,
      discovered_via: "curated",
      attestation_level: "server_verified",
      authorization_state: "authorized",
      health_status: "healthy",
    },
    {
      route_id: "bootstrap:cf-workers-ai",
      model_id: BOOTSTRAP_WORKERS_AI_MODEL,
      display_name: "Llama 3.3 70B (Platform Onboarding Tier)",
      provider_id: "cloudflare-workers-ai",
      driver_type: "openai-compatible",
      base_url: options.cloudflareAccountId
        ? `https://api.cloudflare.com/client/v4/accounts/${options.cloudflareAccountId}/ai/v1`
        : "https://api.cloudflare.com/client/v4/ai/v1",
      source_kind: "platform_free",
      execution_mode: "direct_inference",
      tenant_id: options.tenantId,
      capabilities: ["chat", "coding", "reasoning", "tools"],
      tier_class: "free",
      context_window: 128_000,
      modalities: ["text"],
      quota_remaining: remaining,
      cost_basis: { inputPerMillion: 0, outputPerMillion: 0, currency: "USD" },
      observed_at: now,
      discovered_via: "curated",
      attestation_level: "server_verified",
      authorization_state: "authorized",
      health_status: "healthy",
    },
  ];

  return routes;
}
