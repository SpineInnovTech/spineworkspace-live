import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import {
  discoverAvailableModelRoutes,
  resetModelDiscoveryCache,
} from "./ai-model-discovery";

describe("ai-model-discovery (Host-Derived Model Discovery v3)", () => {
  const originalFetch = global.fetch;
  const originalEnv = { ...process.env };

  const mockCatalog = {
    openai: {
      id: "openai",
      name: "OpenAI",
      env: ["OPENAI_API_KEY"],
      npm: "@ai-sdk/openai",
      models: {
        "gpt-4o": {
          id: "gpt-4o",
          name: "GPT-4o",
          reasoning: false,
          tool_call: true,
          limit: { context: 128000, output: 4096 },
          cost: { input: 2.5, output: 10.0 },
          canonical_model_id: "openai/gpt-4o",
        },
      },
    },
    anthropic: {
      id: "anthropic",
      name: "Anthropic",
      env: ["ANTHROPIC_API_KEY"],
      npm: "@ai-sdk/anthropic",
      models: {
        "claude-3-7-sonnet": {
          id: "claude-3-7-sonnet",
          name: "Claude 3.7 Sonnet",
          reasoning: true,
          tool_call: true,
          limit: { context: 200000, output: 8192 },
          cost: { input: 3.0, output: 15.0 },
          canonical_model_id: "anthropic/claude-3-7-sonnet",
        },
      },
    },
    unsupported_ai: {
      id: "unsupported_ai",
      name: "Unsupported AI",
      env: ["UNSUPPORTED_AI_KEY"],
      npm: "@ai-sdk/unsupported-package",
      models: {
        "experimental-m1": {
          id: "experimental-m1",
          name: "Experimental M1",
        },
      },
    },
  };

  beforeEach(() => {
    resetModelDiscoveryCache();
    vi.clearAllMocks();
    delete process.env.OPENROUTER_API_KEY;
    delete process.env.OPENAI_API_KEY;
    delete process.env.ANTHROPIC_API_KEY;
    delete process.env.GEMINI_API_KEY;
    delete process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    delete process.env.GOOGLE_API_KEY;
    delete process.env.DEEPSEEK_API_KEY;
    delete process.env.PERPLEXITY_API_KEY;
    delete process.env.UNSUPPORTED_AI_KEY;

    // Default global fetch returns mock models.dev catalog
    global.fetch = vi.fn().mockImplementation((url: string | URL | Request) => {
      const urlStr = String(url);
      if (urlStr.includes("models.dev")) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockCatalog),
        });
      }
      return Promise.reject(new Error("Network unmocked"));
    });
  });

  afterEach(() => {
    global.fetch = originalFetch;
    process.env = { ...originalEnv };
  });

  it("1. Gate: No host report and no provider binding -> activation_required (when allowBootstrap=false)", async () => {
    const result = await discoverAvailableModelRoutes({
      tenantId: "tenant-empty",
      allowBootstrap: false,
    });

    expect(result.state).toBe("activation_required");
    expect(result.routes).toHaveLength(0);
    expect(result.discoveredVia.hostCount).toBe(0);
    expect(result.discoveredVia.providerCount).toBe(0);
  });

  it("2. Gate: Signed host report with one model -> one discovered host model, not automatically executable", async () => {
    const hostEstate = {
      hosts: [
        {
          id: "claude-desktop",
          host_family: "claude",
          models: [
            {
              model_id: "claude-3-7-sonnet",
              is_active_model: true,
              attestation_level: "self_reported",
            },
          ],
        },
      ],
    };

    // No execution adapter passed (default false)
    const result = await discoverAvailableModelRoutes({
      tenantId: "tenant-host",
      hostEstate,
      allowBootstrap: false,
      hasExecutionAdapter: () => false,
    });

    expect(result.discoveredVia.hostCount).toBe(1);
    expect(result.routes).toHaveLength(1);

    const r = result.routes[0];
    expect(r.route_id).toBe("host:claude-desktop:claude-3-7-sonnet");
    expect(r.model_id).toBe("claude-3-7-sonnet");
    expect(r.source_kind).toBe("host");
    expect(r.status).toBe("discovered"); // NOT ready!
    expect(r.execution_binding_id).toBeUndefined();
    expect(result.state).toBe("activation_required"); // No ready routes!
  });

  it("3. Gate: Adapter hint cannot establish model execution authority", async () => {
    const hostEstate = {
      hosts: [
        {
          id: "opencode",
          host_family: "opencode",
          models: [
            {
              model_id: "claude-3-7-sonnet",
              is_active_model: true,
              attestation_level: "server_verified",
            },
          ],
        },
      ],
    };

    const result = await discoverAvailableModelRoutes({
      tenantId: "tenant-opencode",
      hostEstate,
      allowBootstrap: false,
      hasExecutionAdapter: (hostId) => hostId === "opencode",
    });

    expect(result.state).toBe("activation_required");
    expect(result.routes).toHaveLength(1);

    const r = result.routes[0];
    expect(r.status).toBe("discovered");
    expect(r.authorization_state).toBe("pending_consent");
    expect(r.execution_binding_id).toBeUndefined();
  });

  it("4. Gate: Provider catalog model without valid credential -> not executable / omitted", async () => {
    // No credentials set in process.env
    const result = await discoverAvailableModelRoutes({
      tenantId: "tenant-no-creds",
      allowBootstrap: false,
    });

    expect(result.discoveredVia.providerCount).toBe(0);
    expect(result.routes).toHaveLength(0);
  });

  it("server credentials never activate catalog or bootstrap models", async () => {
    process.env.OPENAI_API_KEY = "platform-key";
    process.env.OPENROUTER_API_KEY = "platform-key";
    const result = await discoverAvailableModelRoutes({ tenantId: "tenant-creds", allowBootstrap: true });
    expect(result.state).toBe("activation_required");
    expect(result.routes).toEqual([]);
    expect(result.discoveredVia).toEqual({ hostCount: 0, providerCount: 0, bootstrapCount: 0 });
  });

  it("7. Gate: Catalog temporarily unreachable -> fails closed to empty catalog without fabricating models", async () => {
    resetModelDiscoveryCache();
    process.env.MODELS_DEV_OFFLINE = "true";

    const result = await discoverAvailableModelRoutes({
      tenantId: "tenant-offline",
      allowBootstrap: false,
    });

    expect(result.state).toBe("activation_required");
    expect(result.routes).toHaveLength(0);
  });
});
