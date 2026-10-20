import { describe, it, expect } from "vitest";
import type {
  ModelRoute,
  ModelRoutingAuthority,
  IntelligenceRequirements,
} from "@spineworkspace/contracts/infrastructure";
import { resolveConnectedModelRoute } from "./connected-model-routes";

describe("resolveConnectedModelRoute", () => {
  const baseAuthority: ModelRoutingAuthority = {
    tenantId: "tenant_alpha",
    workspaceId: "ws_alpha_primary",
    principalId: "usr_alice",
    activeHost: "openai-chatgpt",
    workId: "wrk_12345",
  };

  const sampleRoutes: ModelRoute[] = [
    {
      route_id: "route_host_chatgpt_gpt56",
      model_id: "gpt-5.6-sol",
      display_name: "GPT 5.6 Sol",
      provider_id: "openai",
      source_kind: "host",
      execution_mode: "host_execution",
      tenant_id: "tenant_alpha",
      workspace_id: "ws_alpha_primary",
      host_adapter: "openai-chatgpt",
      capabilities: ["reasoning", "coding", "tools", "structured_output"],
      tier_class: "frontier",
      context_window: 1_000_000,
      observed_at: new Date().toISOString(),
      discovered_via: "host_report",
      attestation_level: "server_verified",
      authorization_state: "authorized",
      health_status: "healthy",
    },
    {
      route_id: "route_tenant_anthropic_claude37",
      model_id: "claude-3-7-sonnet-20250219",
      display_name: "Claude 3.7 Sonnet",
      provider_id: "anthropic",
      source_kind: "tenant_provider",
      execution_mode: "direct_inference",
      tenant_id: "tenant_alpha",
      workspace_id: "ws_alpha_primary",
      connection_id: "conn_anthropic_01",
      capabilities: ["reasoning", "coding", "vision", "tools", "structured_output"],
      tier_class: "frontier",
      context_window: 200_000,
      observed_at: new Date().toISOString(),
      discovered_via: "provider_catalog",
      attestation_level: "server_verified",
      authorization_state: "authorized",
      health_status: "healthy",
    },
    {
      route_id: "route_tenant_deepseek_r1",
      model_id: "deepseek-reasoner",
      display_name: "DeepSeek R1",
      provider_id: "deepseek",
      driver_type: "openai-compatible",
      base_url: "https://api.deepseek.com/v1",
      source_kind: "tenant_provider",
      execution_mode: "direct_inference",
      tenant_id: "tenant_alpha",
      workspace_id: "ws_alpha_primary",
      connection_id: "conn_deepseek_01",
      capabilities: ["reasoning", "coding"],
      tier_class: "frontier",
      context_window: 64_000,
      observed_at: new Date().toISOString(),
      discovered_via: "provider_catalog",
      attestation_level: "server_verified",
      authorization_state: "authorized",
      health_status: "healthy",
    },
    {
      route_id: "route_free_openrouter_free",
      model_id: "openrouter/free",
      display_name: "OpenRouter Free Router",
      provider_id: "openrouter",
      source_kind: "platform_free",
      execution_mode: "direct_inference",
      capabilities: ["coding", "tools"],
      tier_class: "free",
      context_window: 32_000,
      observed_at: new Date().toISOString(),
      discovered_via: "dynamic_discovery",
      attestation_level: "curated",
      authorization_state: "authorized",
      health_status: "healthy",
    },
  ];

  it("1. enforces tenant and workspace isolation", () => {
    const foreignAuthority: ModelRoutingAuthority = {
      tenantId: "tenant_beta",
      workspaceId: "ws_beta_primary",
      principalId: "usr_bob",
    };

    const requirements: IntelligenceRequirements = {
      intent: "reasoning",
    };

    // Even though sampleRoutes has routes for tenant_alpha, tenant_beta cannot use them
    const result = resolveConnectedModelRoute(foreignAuthority, requirements, sampleRoutes);

    // Only platform_free (if meeting floor) or activation_required/unavailable
    if (result.state === "resolved_provider" || result.state === "resolved_host") {
      expect(result.route.tenant_id).toBe("tenant_beta");
    } else {
      expect(["resolved_platform_free", "activation_required", "unavailable"]).toContain(result.state);
    }
  });

  it("2. prioritizes host-native execution when active host is assigned and authorized", () => {
    const requirements: IntelligenceRequirements = {
      intent: "reasoning",
      capabilityFloor: {
        requiredCapabilities: ["reasoning"],
      },
    };

    const result = resolveConnectedModelRoute(baseAuthority, requirements, sampleRoutes);

    expect(result.state).toBe("resolved_host");
    if (result.state === "resolved_host") {
      expect(result.route.host_adapter).toBe("openai-chatgpt");
      expect(result.route.model_id).toBe("gpt-5.6-sol");
      expect(result.handoffRequired).toBe(true);
    }
  });

  it("3. denies personal-scope data from platform-free pool", () => {
    const freeOnlyRoutes = sampleRoutes.filter((r) => r.source_kind === "platform_free");

    const requirements: IntelligenceRequirements = {
      intent: "coding",
      dataClassification: "personal",
    };

    const result = resolveConnectedModelRoute(baseAuthority, requirements, freeOnlyRoutes);
    expect(result.state).toBe("authorization_denied");
  });

  it("4. excludes routes with unknown capabilities when capability floor requires it", () => {
    const unclassifiedRoute: ModelRoute = {
      route_id: "route_mystery_model",
      model_id: "unseen-future-model-2027",
      provider_id: "custom_vendor",
      source_kind: "tenant_provider",
      execution_mode: "direct_inference",
      tenant_id: "tenant_alpha",
      workspace_id: "ws_alpha_primary",
      capabilities: undefined, // unknown capabilities
      tier_class: undefined,
      observed_at: new Date().toISOString(),
      discovered_via: "dynamic_discovery",
      attestation_level: "self_reported",
      authorization_state: "authorized",
      health_status: "healthy",
    };

    const requirements: IntelligenceRequirements = {
      intent: "vision",
      capabilityFloor: {
        requiredCapabilities: ["vision"],
      },
    };

    const result = resolveConnectedModelRoute(baseAuthority, requirements, [unclassifiedRoute]);
    expect(["activation_required", "unavailable"]).toContain(result.state);
  });

  it("5. rejects expired or unhealthy model inventory", () => {
    const expiredRoute: ModelRoute = {
      ...sampleRoutes[1],
      route_id: "route_expired",
      expires_at: new Date(Date.now() - 60_000).toISOString(), // expired 1 min ago
    };

    const unhealthyRoute: ModelRoute = {
      ...sampleRoutes[2],
      route_id: "route_unhealthy",
      health_status: "unhealthy",
    };

    const requirements: IntelligenceRequirements = {
      intent: "reasoning",
    };

    const authorityNoHost: ModelRoutingAuthority = {
      ...baseAuthority,
      activeHost: undefined,
    };

    const result = resolveConnectedModelRoute(
      authorityNoHost,
      requirements,
      [expiredRoute, unhealthyRoute]
    );

    expect(result.state).toBe("unavailable");
  });

  it("6. supports arbitrary previously unseen host/provider/model IDs without code changes", () => {
    const novelRoute: ModelRoute = {
      route_id: "route_custom_cluster_qwen",
      model_id: "qwen-3-ultra-coder-preview",
      display_name: "Qwen 3 Ultra Coder",
      provider_id: "internal_enterprise_cluster",
      driver_type: "openai-compatible",
      base_url: "https://llm.corp.internal/v1",
      source_kind: "tenant_provider",
      execution_mode: "direct_inference",
      tenant_id: "tenant_alpha",
      workspace_id: "ws_alpha_primary",
      capabilities: ["coding", "structured_output"],
      tier_class: "frontier",
      context_window: 128_000,
      observed_at: new Date().toISOString(),
      discovered_via: "provider_catalog",
      attestation_level: "server_verified",
      authorization_state: "authorized",
      health_status: "healthy",
    };

    const requirements: IntelligenceRequirements = {
      intent: "coding",
      capabilityFloor: {
        requiredCapabilities: ["coding"],
      },
    };

    const authorityNoHost: ModelRoutingAuthority = {
      ...baseAuthority,
      activeHost: undefined,
    };

    const result = resolveConnectedModelRoute(authorityNoHost, requirements, [novelRoute]);
    expect(result.state).toBe("resolved_provider");
    if (result.state === "resolved_provider") {
      expect(result.route.model_id).toBe("qwen-3-ultra-coder-preview");
      expect(result.route.provider_id).toBe("internal_enterprise_cluster");
    }
  });

  it("7. produces activation_required when empty discovery without falling back to a default model", () => {
    const requirements: IntelligenceRequirements = {
      intent: "reasoning",
      capabilityFloor: {
        requiredCapabilities: ["reasoning"],
      },
    };

    const result = resolveConnectedModelRoute(baseAuthority, requirements, []);
    expect(result.state).toBe("activation_required");
    if (result.state === "activation_required") {
      expect(result.reason).toBeDefined();
    }
  });

  it("8. preserves duplicate model IDs on different connections as distinct routes", () => {
    const routeConnA: ModelRoute = {
      ...sampleRoutes[1],
      route_id: "route_anthropic_prod",
      connection_id: "conn_anthropic_prod",
      model_id: "claude-3-7-sonnet-20250219",
    };

    const routeConnB: ModelRoute = {
      ...sampleRoutes[1],
      route_id: "route_anthropic_dev",
      connection_id: "conn_anthropic_dev",
      model_id: "claude-3-7-sonnet-20250219",
    };

    const authorityNoHost: ModelRoutingAuthority = {
      ...baseAuthority,
      activeHost: undefined,
    };

    const requirements: IntelligenceRequirements = {
      intent: "reasoning",
    };

    const result = resolveConnectedModelRoute(
      authorityNoHost,
      requirements,
      [routeConnA, routeConnB]
    );

    expect(result.state).toBe("resolved_provider");
    if (result.state === "resolved_provider") {
      // Must resolve to one specific distinct connection, not a merged fictitious route
      expect(["conn_anthropic_prod", "conn_anthropic_dev"]).toContain(
        result.route.connection_id
      );
    }
  });

  it("9. enforces maxStalenessMs freshness gate filtering out stale routes", () => {
    const staleTime = new Date(Date.now() - 3600 * 1000).toISOString(); // 1 hour ago
    const freshTime = new Date(Date.now() - 10 * 1000).toISOString(); // 10 seconds ago

    const staleRoute: ModelRoute = {
      ...sampleRoutes[1],
      route_id: "route_stale",
      observed_at: staleTime,
    };
    const freshRoute: ModelRoute = {
      ...sampleRoutes[1],
      route_id: "route_fresh",
      observed_at: freshTime,
    };

    const authorityNoHost: ModelRoutingAuthority = {
      ...baseAuthority,
      activeHost: undefined,
    };

    const requirements: IntelligenceRequirements = {
      intent: "reasoning",
      maxStalenessMs: 30 * 1000, // 30 seconds max staleness
    };

    // Stale only -> should be unavailable
    const resultStaleOnly = resolveConnectedModelRoute(authorityNoHost, requirements, [staleRoute]);
    expect(resultStaleOnly.state).toBe("unavailable");

    // Both provided -> fresh one chosen
    const resultWithFresh = resolveConnectedModelRoute(authorityNoHost, requirements, [
      staleRoute,
      freshRoute,
    ]);
    expect(resultWithFresh.state).toBe("resolved_provider");
    if (resultWithFresh.state === "resolved_provider") {
      expect(resultWithFresh.route.route_id).toBe("route_fresh");
    }
  });

  it("10. prevents tenant boundary bypass for non-platform_free routes with undefined tenant_id", () => {
    const unassignedRoute: ModelRoute = {
      ...sampleRoutes[1],
      route_id: "route_unassigned_tenant",
      tenant_id: undefined, // undefined tenant_id must never leak to tenant_alpha
    };

    const requirements: IntelligenceRequirements = {
      intent: "reasoning",
    };

    const result = resolveConnectedModelRoute(baseAuthority, requirements, [unassignedRoute]);
    expect(result.state).toBe("unavailable");
  });

  it("11. excludes routes with undefined context_window when minContextWindow is required (INV-03)", () => {
    const noContextWindowRoute: ModelRoute = {
      ...sampleRoutes[1],
      route_id: "route_no_ctx_window",
      context_window: undefined, // unknown context window
    };

    const authorityNoHost: ModelRoutingAuthority = {
      ...baseAuthority,
      activeHost: undefined,
    };

    const requirements: IntelligenceRequirements = {
      intent: "reasoning",
      capabilityFloor: {
        minContextWindow: 128_000,
      },
    };

    const result = resolveConnectedModelRoute(authorityNoHost, requirements, [
      noContextWindowRoute,
    ]);
    expect(result.state).toBe("activation_required");
    if (result.state === "activation_required") {
      expect(result.reason).toContain("cannot satisfy the required capability floor");
    }
  });
});
