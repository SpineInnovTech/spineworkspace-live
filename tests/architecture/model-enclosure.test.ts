import { describe, it, expect } from "vitest";
import {
  resolveConnectedModelRoute,
  createAISDKLanguageModel,
  UniversalAISDKGenerator,
  type ModelRoute,
  type ModelRoutingAuthority,
  type IntelligenceRequirements,
} from "../../packages/model-gateway/src";

describe("Architecture Boundary Gate: Model Enclosure", () => {
  it("enforces fail-closed behavior when no connected routes exist", () => {
    const authority: ModelRoutingAuthority = {
      tenantId: "tenant-isolated",
      principalId: "user-1",
    };
    const requirements: IntelligenceRequirements = {
      intent: "reasoning",
    };

    const resolution = resolveConnectedModelRoute(authority, requirements, []);
    expect(resolution.state).toBe("activation_required");
    if (resolution.state === "activation_required") {
      expect(resolution.capability).toBe("reasoning");
      expect(resolution.reason).toContain("No connected model routes discovered");
    }
  });

  it("never selects a route belonging to another tenant", () => {
    const authority: ModelRoutingAuthority = {
      tenantId: "tenant-A",
      principalId: "user-A",
    };
    const foreignRoutes: ModelRoute[] = [
      {
        route_id: "r-foreign",
        model_id: "private-finetune-v1",
        provider_id: "custom",
        source_kind: "tenant_provider",
        execution_mode: "direct_inference",
        tenant_id: "tenant-B", // Belongs to Tenant B
        capabilities: ["reasoning"],
        tier_class: "frontier",
        observed_at: new Date().toISOString(),
        discovered_via: "dynamic_discovery",
        attestation_level: "server_verified",
      },
    ];

    const resolution = resolveConnectedModelRoute(
      authority,
      { intent: "reasoning" },
      foreignRoutes
    );

    expect(resolution.state).toBe("unavailable");
    if (resolution.state === "unavailable") {
      expect(resolution.reason).toContain("No healthy, authorized model route");
    }
  });

  it("supports arbitrary opaque model IDs verbatim without code changes", () => {
    const syntheticRoute: ModelRoute = {
      route_id: "custom:ultra-reasoner-2027",
      model_id: "ultra-reasoner-2027",
      provider_id: "custom-provider",
      driver_type: "openai-compatible",
      base_url: "https://inference.internal/v1",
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

    const authority: ModelRoutingAuthority = {
      tenantId: "tenant-alpha",
      principalId: "user-alpha",
    };

    const resolution = resolveConnectedModelRoute(
      authority,
      { intent: "reasoning" },
      [syntheticRoute]
    );

    expect(resolution.state).toBe("resolved_provider");
    if (resolution.state === "resolved_provider") {
      expect(resolution.route.model_id).toBe("ultra-reasoner-2027");
      expect(resolution.route.provider_id).toBe("custom-provider");

      // Verify factory instantiates model with verbatim ID
      const model = createAISDKLanguageModel(resolution.route, { apiKey: "key-123" });
      expect(model.modelId).toBe("ultra-reasoner-2027");
    }
  });
});
