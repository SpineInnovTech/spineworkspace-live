#!/usr/bin/env node
/**
 * Test Connected Model Journey Harness (docs/canonical/CONTEXT-FIRST-MASTER-IMPLEMENTATION-PLAN.md)
 *
 * Automated verification of the Host-Derived Model Fabric:
 * 1. Scope & Isolation: Tenant A cannot access Tenant B's routes.
 * 2. Active Host Precedence: When active host is connected and healthy, host-first resolution wins.
 * 3. Capability Floor: Unknown or below-floor capabilities trigger activation_required.
 * 4. Verbatim Model ID: Unseen/future model IDs flow without application code changes.
 * 5. Provider Ingestion: OpenRouter / Workers AI / Direct catalogs map into canonical ModelRoutes.
 */

import {
  resolveConnectedModelRoute,
  createAISDKLanguageModel,
  convertOpenRouterCatalog,
  convertWorkersAICatalog,
  convertStandardProviderCatalog,
  getGovernedBootstrapRoutes,
  createTenantModelGateway,
} from "../packages/model-gateway/src/index.ts";

function assert(condition, message) {
  if (!condition) {
    console.error(`❌ ASSERTION FAILED: ${message}`);
    process.exit(1);
  }
}

console.log("=== Host-Derived Model Fabric — E2E Verification Harness ===\n");

// 1. Isolation & Scope Boundary
console.log("1. Verifying tenant isolation & boundary enforcement...");
const tenantAToken = {
  tenantId: "tenant-alpha",
  principalId: "user-alpha",
};

const tenantBRoute = {
  route_id: "r-tenant-b",
  model_id: "private-fine-tune-70b",
  provider_id: "custom-inference",
  driver_type: "openai-compatible",
  source_kind: "tenant_provider",
  execution_mode: "direct_inference",
  tenant_id: "tenant-beta", // Belongs strictly to Tenant Beta
  capabilities: ["chat", "coding", "reasoning"],
  tier_class: "frontier",
  observed_at: new Date().toISOString(),
  discovered_via: "dynamic_discovery",
  attestation_level: "server_verified",
};

const isolationResult = resolveConnectedModelRoute(
  tenantAToken,
  { intent: "reasoning" },
  [tenantBRoute]
);

assert(
  isolationResult.state === "unavailable",
  `Tenant Alpha must not access Tenant Beta route (got ${isolationResult.state})`
);
console.log("   ✓ Tenant isolation verified: foreign tenant route rejected.\n");

// 2. Host-First Resolution Precedence
console.log("2. Verifying host-first resolution precedence...");
const hostAuthority = {
  tenantId: "tenant-alpha",
  principalId: "user-alpha",
  activeHost: "chatgpt",
};

const chatgptHostRoute = {
  route_id: "host:chatgpt:active",
  model_id: "gpt-5-sol",
  provider_id: "openai",
  host_adapter: "openai-chatgpt",
  source_kind: "host",
  execution_mode: "host_execution",
  tenant_id: "tenant-alpha",
  capabilities: ["chat", "coding", "reasoning"],
  tier_class: "frontier",
  observed_at: new Date().toISOString(),
  discovered_via: "host_report",
  attestation_level: "server_verified",
  authorization_state: "authorized",
  health_status: "healthy",
};

const directInferenceRoute = {
  route_id: "openrouter:free",
  model_id: "meta-llama/llama-3.3-70b-instruct:free",
  provider_id: "openrouter",
  driver_type: "openai-compatible",
  source_kind: "platform_free",
  execution_mode: "direct_inference",
  capabilities: ["chat", "coding", "reasoning"],
  tier_class: "free",
  observed_at: new Date().toISOString(),
  discovered_via: "provider_catalog",
  attestation_level: "server_verified",
  authorization_state: "authorized",
  health_status: "healthy",
};

const hostResult = resolveConnectedModelRoute(
  hostAuthority,
  { intent: "reasoning" },
  [directInferenceRoute, chatgptHostRoute]
);

assert(
  hostResult.state === "resolved_host",
  `Active host route must take precedence over fallback direct routes (got ${hostResult.state})`
);
assert(
  hostResult.route.model_id === "gpt-5-sol",
  `Active host model ID must be preserved verbatim (got ${hostResult.route?.model_id})`
);
console.log("   ✓ Host-first precedence verified: resolved to active host (gpt-5-sol).\n");

// 3. Capability Floor Enforcement (INV-03)
console.log("3. Verifying capability floor enforcement (INV-03)...");
const uncapableRoute = {
  route_id: "r-fast",
  model_id: "light-summarizer-1b",
  provider_id: "custom",
  driver_type: "openai-compatible",
  source_kind: "tenant_provider",
  execution_mode: "direct_inference",
  tenant_id: "tenant-alpha",
  capabilities: ["chat"], // Lacks "reasoning"
  tier_class: "fast",
  observed_at: new Date().toISOString(),
  discovered_via: "dynamic_discovery",
  attestation_level: "server_verified",
  authorization_state: "authorized",
  health_status: "healthy",
};

const floorResult = resolveConnectedModelRoute(
  { tenantId: "tenant-alpha", principalId: "user-alpha" },
  { intent: "reasoning", capabilityFloor: { requiredCapabilities: ["reasoning"] } },
  [uncapableRoute]
);

assert(
  floorResult.state === "activation_required",
  `Route failing required capability floor must trigger activation_required (got ${floorResult.state})`
);
console.log("   ✓ Capability floor enforcement verified: uncapable route filtered out.\n");

// 4. Verbatim Future Model ID Handling
console.log("4. Verifying future opaque model ID propagation...");
const futureRoute = {
  route_id: "future:claude-opus-5-5-quantum",
  model_id: "claude-opus-5-5-quantum",
  provider_id: "anthropic",
  driver_type: "anthropic",
  source_kind: "tenant_provider",
  execution_mode: "direct_inference",
  tenant_id: "tenant-alpha",
  capabilities: ["chat", "coding", "reasoning"],
  tier_class: "frontier",
  observed_at: new Date().toISOString(),
  discovered_via: "dynamic_discovery",
  attestation_level: "server_verified",
  authorization_state: "authorized",
  health_status: "healthy",
};

const futureResult = resolveConnectedModelRoute(
  { tenantId: "tenant-alpha", principalId: "user-alpha" },
  { intent: "reasoning" },
  [futureRoute]
);

assert(futureResult.state === "resolved_provider", "Must resolve future route");
assert(
  futureResult.route.model_id === "claude-opus-5-5-quantum",
  "Must preserve verbatim future model ID"
);

const instantiatedModel = createAISDKLanguageModel(futureResult.route, { apiKey: "test-key" });
assert(
  instantiatedModel.modelId === "claude-opus-5-5-quantum",
  "AI SDK factory must instantiate model with verbatim ID"
);
console.log("   ✓ Future model propagation verified: claude-opus-5-5-quantum instantiated verbatim.\n");

// 5. Provider Catalog Dynamic Ingestion
console.log("5. Verifying provider catalog dynamic ingestion...");
const openRouterCatalog = {
  data: [
    {
      id: "meta-llama/llama-3.3-70b-instruct:free",
      name: "Llama 3.3 70B Instruct (free)",
      context_length: 131072,
      pricing: { prompt: "0", completion: "0" },
      architecture: { modality: "text->text" },
    },
  ],
};

const ingestedRoutes = convertOpenRouterCatalog(openRouterCatalog, { tenantId: "tenant-alpha" });
assert(ingestedRoutes.length === 1, "Catalog item must be ingested");
assert(ingestedRoutes[0].source_kind === "platform_free", "Free router model must be platform_free");
assert(ingestedRoutes[0].model_id === "meta-llama/llama-3.3-70b-instruct:free", "Preserved verbatim ID");
console.log("   ✓ Dynamic provider catalog ingestion verified.\n");

// 6. Governed Platform Bootstrap Route Provider
console.log("6. Verifying governed platform bootstrap routes during onboarding...");
const bootstrapRoutes = getGovernedBootstrapRoutes({ tenantId: "tenant-onboarding", currentUsageCount: 5 });
assert(bootstrapRoutes.length >= 2, "Bootstrap routes must include Workers AI and OpenRouter free");
assert(bootstrapRoutes[0].source_kind === "platform_free", "Bootstrap route must be platform_free");
assert(bootstrapRoutes[0].quota_remaining === 45, "Allowance decrement must be tracked");

const exhaustedRoutes = getGovernedBootstrapRoutes({ tenantId: "tenant-onboarding", currentUsageCount: 50, maxAllowance: 50 });
assert(exhaustedRoutes.length === 0, "Exhausted onboarding allowance returns zero routes to force activation");
console.log("   ✓ Governed onboarding bootstrap allowance verified.\n");

// 7. Universal Tenant Model Gateway Factory (Backend Services)
console.log("7. Verifying backend tenant model gateway factory...");
const gateway = createTenantModelGateway({
  tenantId: "tenant-alpha",
  env: {
    OPENAI_API_KEY: "sk-mock-key-for-test",
  },
  intent: "reasoning",
});
assert(typeof gateway.generate === "function", "Gateway must provide generate()");
assert(typeof gateway.stream === "function", "Gateway must provide stream()");
console.log("   ✓ Universal tenant model gateway factory verified.\n");

// 8. Direct Inference Provider Catalog Conversion
console.log("8. Verifying direct provider onboarding catalog conversion...");
const directRoutes = convertStandardProviderCatalog(
  "anthropic",
  "anthropic",
  [
    { id: "claude-3-5-sonnet-20241022", name: "Claude 3.5 Sonnet", context_window: 200000 },
    { id: "claude-3-5-haiku-20241022", name: "Claude 3.5 Haiku", context_window: 200000 },
  ],
  {
    tenantId: "tenant-alpha",
    connectionId: "managed:tenant:tenant-alpha:provider:anthropic",
  }
);
assert(directRoutes.length === 2, "Two direct anthropic routes created");
assert(directRoutes[0].driver_type === "anthropic", "Driver type mapped correctly");
assert(directRoutes[0].execution_mode === "direct_inference", "Execution mode must be direct_inference");
console.log("   ✓ Direct inference provider catalog conversion verified.\n");

console.log("🎉 ALL E2E CONNECTED MODEL JOURNEY CHECKS PASSED!\n");
