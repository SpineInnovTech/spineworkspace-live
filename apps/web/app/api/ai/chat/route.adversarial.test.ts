import { beforeEach, describe, expect, it, vi } from "vitest";

const { fetchAiBoundedContext, mockGenerate } = vi.hoisted(() => ({
  fetchAiBoundedContext: vi.fn(),
  mockGenerate: vi.fn(),
}));

vi.mock("@/lib/ai-bounded-context", () => ({
  fetchAiBoundedContext,
}));

vi.mock("@spineworkspace/model-gateway", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@spineworkspace/model-gateway")>();
  return {
    ...actual,
    resolveConnectedModelRoute: vi.fn((authority, requirements, availableRoutes) => {
      if (availableRoutes && availableRoutes.length > 0) {
        return {
          state: "available",
          route: availableRoutes[0],
        };
      }
      return {
        state: "activation_required",
      };
    }),
    UniversalAISDKGenerator: vi.fn().mockImplementation(() => ({
      generate: mockGenerate,
    })),
  };
});

import { POST } from "./route";
import { resetModelDiscoveryCache } from "@/lib/ai-model-discovery";

describe("Adversarial Stress Harness: /api/ai/chat BFF Route Grounding & Security", () => {
  beforeEach(() => {
    resetModelDiscoveryCache();
    fetchAiBoundedContext.mockReset();
    mockGenerate.mockReset();
    mockGenerate.mockResolvedValue({ content: "Adversarial grounded response" });
    delete process.env.OLLAMA_BASE_URL;
    delete process.env.OPENROUTER_API_KEY;
    delete process.env.DEEPSEEK_API_KEY;
  });

  describe("1. Bounded Context & Grounding Invariants", () => {
    it("injects multiple heterogeneous contextRefs into prompt grounding", async () => {
      fetchAiBoundedContext.mockResolvedValue({
        status: "available",
        summary: "Authorized context summary",
        bundle: {
          selection: { entityId: "acct-1", entityType: "account" },
          evidence: [],
          knowledge: [],
          capabilities: [],
        },
      });

      const complexRefs = [
        "spine.account:acc_acme_corp",
        "spine.account:acc_horizon_health",
        "kpi:arr",
        "kpi:nrr",
        "entity:opp_acme_renewal_2026",
        "entity:ticket_sev1_latency_spike",
        "canvas_block:kpi_strip",
        "canvas_block:twin_work_session",
        "r2://contracts/msa-final.pdf",
      ];

      const response = await POST(
        new Request("https://app.spineworkspace.com/api/ai/chat", {
          method: "POST",
          headers: { authorization: "Bearer token", "content-type": "application/json" },
          body: JSON.stringify({
            message: "Evaluate cross-domain risk",
            contextRefs: complexRefs,
          }),
        })
      );

      expect(response.status).toBe(200);
      expect(mockGenerate).toHaveBeenCalled();
      const callArgs = mockGenerate.mock.calls[0][0];
      const prompt = callArgs.prompt;

      expect(prompt).toContain("Explicit Client Context References Attached:");
      for (const ref of complexRefs) {
        expect(prompt).toContain(`- ${ref}`);
      }

      const json = await response.json();
      expect(json.contextRefs).toEqual(complexRefs);
    });

    it("sanitizes contextRefs array by filtering out empty strings, whitespace, and non-strings", async () => {
      fetchAiBoundedContext.mockResolvedValue({
        status: "available",
        summary: "Authorized context summary",
        bundle: { selection: {}, evidence: [], knowledge: [], capabilities: [] },
      });

      const dirtyRefs = [
        "",
        "   ",
        null,
        12345,
        false,
        {},
        "spine.account:acc_clean",
        undefined,
        "kpi:clean_kpi",
      ];

      const response = await POST(
        new Request("https://app.spineworkspace.com/api/ai/chat", {
          method: "POST",
          headers: { authorization: "Bearer token", "content-type": "application/json" },
          body: JSON.stringify({
            message: "Filter dirty refs",
            contextRefs: dirtyRefs,
          }),
        })
      );

      expect(response.status).toBe(200);
      const callArgs = mockGenerate.mock.calls[0][0];
      const prompt = callArgs.prompt;

      expect(prompt).toContain("- spine.account:acc_clean");
      expect(prompt).toContain("- kpi:clean_kpi");
      expect(prompt).not.toContain("12345");
      expect(prompt).not.toContain("false");

      const json = await response.json();
      expect(json.contextRefs).toEqual(["spine.account:acc_clean", "kpi:clean_kpi"]);
    });

    it("omits the explicit context section when contextRefs is omitted or empty", async () => {
      fetchAiBoundedContext.mockResolvedValue({
        status: "available",
        summary: "Authorized context summary",
        bundle: { selection: {}, evidence: [], knowledge: [], capabilities: [] },
      });

      const response = await POST(
        new Request("https://app.spineworkspace.com/api/ai/chat", {
          method: "POST",
          headers: { authorization: "Bearer token", "content-type": "application/json" },
          body: JSON.stringify({
            message: "No context attached",
          }),
        })
      );

      expect(response.status).toBe(200);
      const callArgs = mockGenerate.mock.calls[0][0];
      expect(callArgs.prompt).not.toContain("Explicit Client Context References Attached:");

      const json = await response.json();
      expect(json.contextRefs).toBeUndefined();
    });
  });

  describe("2. Security & Identity Boundary Invariants", () => {
    it.each([
      "tenantId",
      "tenant_id",
      "workspaceId",
      "workspace_id",
      "role",
      "roles",
      "department",
      "admin",
      "permissions",
    ])("strictly rejects request containing untrusted identity key '%s'", async (untrustedKey) => {
      const response = await POST(
        new Request("https://app.spineworkspace.com/api/ai/chat", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            message: "attempt privilege escalation",
            [untrustedKey]: "malicious_override",
          }),
        })
      );

      expect(response.status).toBe(403);
      const json = await response.json();
      expect(json).toMatchObject({
        error: "UNTRUSTED_IDENTITY_REJECTED",
        field: untrustedKey,
      });
      expect(fetchAiBoundedContext).not.toHaveBeenCalled();
    });

    it("rejects empty message body with 400", async () => {
      const response = await POST(
        new Request("https://app.spineworkspace.com/api/ai/chat", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ message: "   " }),
        })
      );

      expect(response.status).toBe(400);
      expect(await response.json()).toMatchObject({ error: "Message is required" });
    });
  });

  describe("3. Dynamic Model Routing Matrix & Gateway Fallback", () => {
    it("falls back to platform:gateway-default when all external provider keys are absent", async () => {
      const savedEnv = { ...process.env };
      const aiKeys = [
        "OPENAI_API_KEY",
        "ANTHROPIC_API_KEY",
        "GEMINI_API_KEY",
        "GOOGLE_GENERATIVE_AI_API_KEY",
        "GOOGLE_API_KEY",
        "DEEPSEEK_API_KEY",
        "OPENROUTER_API_KEY",
        "OLLAMA_BASE_URL",
        "OLLAMA_API_KEY",
        "PERPLEXITY_API_KEY",
        "OPENCODE_API_KEY",
        "HF_TOKEN",
        "GITHUB_MODELS_TOKEN",
        "CLOUDFLARE_WORKERS_AI_TOKEN",
        "CLOUDFLARE_API_TOKEN",
        "CLOUDFLARE_ACCOUNT_ID",
        "Z_AI_API_KEY",
        "GLM_API_KEY",
        "OPENCODE_ZEN_API_KEY",
      ];
      for (const k of aiKeys) delete process.env[k];

      fetchAiBoundedContext.mockResolvedValue({
        status: "available",
        summary: "Authorized context",
        bundle: { selection: {}, evidence: [], knowledge: [], capabilities: [] },
      });

      const response = await POST(
        new Request("https://app.spineworkspace.com/api/ai/chat", {
          method: "POST",
          headers: { authorization: "Bearer test", "content-type": "application/json" },
          body: JSON.stringify({ message: "Fallback test" }),
        })
      );

      expect(response.status).toBe(200);
      const json = await response.json();
      expect(json.context_state).toBe("activation_required");
      expect(json.response).toContain("No connected AI model is ready");

      process.env = savedEnv;
    });

    it("routes to OpenRouter free pool when OPENROUTER_API_KEY is present", async () => {
      const savedEnv = { ...process.env };
      const aiKeys = [
        "OPENAI_API_KEY",
        "ANTHROPIC_API_KEY",
        "GEMINI_API_KEY",
        "GOOGLE_GENERATIVE_AI_API_KEY",
        "GOOGLE_API_KEY",
        "DEEPSEEK_API_KEY",
        "OLLAMA_BASE_URL",
        "OLLAMA_API_KEY",
        "PERPLEXITY_API_KEY",
        "OPENCODE_API_KEY",
        "HF_TOKEN",
        "GITHUB_MODELS_TOKEN",
        "CLOUDFLARE_WORKERS_AI_TOKEN",
        "CLOUDFLARE_API_TOKEN",
        "CLOUDFLARE_ACCOUNT_ID",
        "Z_AI_API_KEY",
        "GLM_API_KEY",
        "OPENCODE_ZEN_API_KEY",
      ];
      for (const k of aiKeys) delete process.env[k];
      process.env.OPENROUTER_API_KEY = "test-openrouter-key";

      fetchAiBoundedContext.mockResolvedValue({
        status: "available",
        summary: "Authorized context",
        bundle: { selection: {}, evidence: [], knowledge: [], capabilities: [] },
      });

      const response = await POST(
        new Request("https://app.spineworkspace.com/api/ai/chat", {
          method: "POST",
          headers: { authorization: "Bearer test", "content-type": "application/json" },
          body: JSON.stringify({
            message: "Test openrouter",
            routeId: "openrouter:free",
          }),
        })
      );

      expect(response.status).toBe(200);
      const json = await response.json();
      expect(json.provenance.provider_id).toBe("openrouter");
      expect(json.provenance.model_id).toMatch(/free/);

      process.env = savedEnv;
    });
  });
});
