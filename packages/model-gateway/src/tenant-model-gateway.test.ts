import { describe, it, expect, vi } from "vitest";
import { createTenantModelGateway } from "./tenant-model-gateway";
import * as UniversalGeneratorModule from "./universal-generator";

describe("Tenant Model Gateway Factory", () => {
  const tenantId = "tenant-unit-test-123";

  it("dynamically resolves tenant-authorized direct inference from env", async () => {
    const mockGenerate = vi.fn().mockResolvedValue({
      content: "Hello from tenant model",
      model: "gpt-4o",
      usage: { inputTokens: 10, outputTokens: 20 },
    });

    vi.spyOn(UniversalGeneratorModule, "UniversalAISDKGenerator").mockImplementation(
      () =>
        ({
          generate: mockGenerate,
          stream: vi.fn(),
        }) as any
    );

    const gateway = createTenantModelGateway({
      tenantId,
      env: {
        OPENAI_API_KEY: "sk-tenant-test-key",
      },
    });

    const response = await gateway.generate({
      prompt: "Analyze context",
      tier: "critical",
    });

    expect(response.content).toBe("Hello from tenant model");
    expect(mockGenerate).toHaveBeenCalled();
  });

  it("falls back to platform_free bootstrap routes during onboarding when no keys are configured", async () => {
    const mockGenerate = vi.fn().mockResolvedValue({
      content: "Hello from onboarding bootstrap route",
      model: "@cf/meta/llama-3.3-70b-instruct",
      usage: { inputTokens: 5, outputTokens: 15 },
    });

    vi.spyOn(UniversalGeneratorModule, "UniversalAISDKGenerator").mockImplementation(
      () =>
        ({
          generate: mockGenerate,
          stream: vi.fn(),
        }) as any
    );

    const gateway = createTenantModelGateway({
      tenantId,
      env: {}, // No tenant API keys configured yet
      currentOnboardingUsage: 10,
    });

    const response = await gateway.generate({
      prompt: "Welcome to Spine",
    });

    expect(response.content).toBe("Hello from onboarding bootstrap route");
    expect(mockGenerate).toHaveBeenCalled();
  });

  it("throws explicit activation_required when onboarding quota is exhausted and no keys exist", async () => {
    const gateway = createTenantModelGateway({
      tenantId,
      env: {},
      currentOnboardingUsage: 50, // Allowance limit reached
    });

    await expect(
      gateway.generate({
        prompt: "Post-allowance query",
      })
    ).rejects.toThrow(/Activation required/);
  });
});
