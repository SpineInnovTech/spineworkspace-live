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

function mockAuthBundle(overrides: Record<string, unknown> = {}) {
  return {
    tenantId: "tenant_test",
    principal: {
      principalId: "usr_test",
      sessionId: "ses_test",
      roles: ["sales-rep"],
      permissions: ["ai:chat"],
    },
    selection: { entityId: "acct-1", entityType: "account" },
    evidence: [],
    knowledge: [],
    capabilities: [],
    ...overrides,
  };
}

describe("AI chat authority convergence (G18)", () => {
  beforeEach(() => {
    resetModelDiscoveryCache();
    fetchAiBoundedContext.mockReset();
    mockGenerate.mockReset();
    mockGenerate.mockResolvedValue({ content: "Grounded answer" });
  });

  it("rejects untrusted identity fields in request body", async () => {
    const response = await POST(
      new Request("https://app.spineworkspace.com/api/ai/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ message: "hello", role: "Founder" }),
      })
    );

    expect(response.status).toBe(403);
    expect(await response.json()).toMatchObject({ error: "UNTRUSTED_IDENTITY_REJECTED" });
    expect(fetchAiBoundedContext).not.toHaveBeenCalled();
  });

  it("fails closed when bounded context is unavailable", async () => {
    fetchAiBoundedContext.mockResolvedValue({ status: "unavailable", code: "CONTEXT_FETCH_503" });

    const response = await POST(
      new Request("https://app.spineworkspace.com/api/ai/chat", {
        method: "POST",
        headers: { authorization: "Bearer test", "content-type": "application/json" },
        body: JSON.stringify({ message: "What is pipeline health?" }),
      })
    );

    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({ context_state: "degraded" });
    expect(mockGenerate).not.toHaveBeenCalled();
  });

  it("rejects with 401 UNAUTHENTICATED_SESSION when tenantId or principalId is missing", async () => {
    fetchAiBoundedContext.mockResolvedValue({
      status: "available",
      summary: "Context without verified authority",
      bundle: {
        selection: { entityId: "acct-1", entityType: "account" },
        evidence: [],
        knowledge: [],
        capabilities: [],
      },
    });

    const response = await POST(
      new Request("https://app.spineworkspace.com/api/ai/chat", {
        method: "POST",
        headers: { authorization: "Bearer test", "content-type": "application/json" },
        body: JSON.stringify({ message: "Summarize account risk" }),
      })
    );

    expect(response.status).toBe(401);
    const json = await response.json();
    expect(json).toMatchObject({
      error: "UNAUTHENTICATED_SESSION",
    });
    expect(mockGenerate).not.toHaveBeenCalled();
  });

  it("uses authorized bounded context for model prompt", async () => {
    fetchAiBoundedContext.mockResolvedValue({
      status: "available",
      summary: "Authorized context (workspace scope); evidence items: 1",
      bundle: mockAuthBundle({
        evidence: [{ id: "ev-1", summary: "Renewal risk" }],
        capabilities: [{ id: "crm.read" }],
      }),
    });

    const response = await POST(
      new Request("https://app.spineworkspace.com/api/ai/chat", {
        method: "POST",
        headers: { authorization: "Bearer test", "content-type": "application/json" },
        body: JSON.stringify({ message: "Summarize account risk" }),
      })
    );

    expect(response.status).toBe(200);
    expect(mockGenerate).toHaveBeenCalled();
    const body = await response.json();
    expect(body.context_state).toBe("authorized_bounded");
    expect(body.authority).toBe("trusted_server_context");
    expect(body.response).toBe("Grounded answer");
  });

  it("injects client-attached contextRefs into prompt grounding", async () => {
    fetchAiBoundedContext.mockResolvedValue({
      status: "available",
      summary: "Authorized context (workspace scope); evidence items: 1",
      bundle: mockAuthBundle(),
    });

    const contextRefs = ["spine.account:acc_acme_corp", "kpi:nrr", "canvas_block:kpi_strip"];
    const response = await POST(
      new Request("https://app.spineworkspace.com/api/ai/chat", {
        method: "POST",
        headers: { authorization: "Bearer test", "content-type": "application/json" },
        body: JSON.stringify({
          message: "Analyze Acme retention",
          contextRefs,
        }),
      })
    );

    expect(response.status).toBe(200);
    expect(mockGenerate).toHaveBeenCalled();
    const callArgs = mockGenerate.mock.calls[0][0];
    expect(callArgs.prompt).toContain("Explicit Client Context References Attached:");
    expect(callArgs.prompt).toContain("- spine.account:acc_acme_corp");
    expect(callArgs.prompt).toContain("- kpi:nrr");
    expect(callArgs.prompt).toContain("- canvas_block:kpi_strip");

    const json = await response.json();
    expect(json.contextRefs).toEqual(contextRefs);
  });

  it("supports DeepSeek route selection when configured in environment", async () => {
    const prevKey = process.env.DEEPSEEK_API_KEY;
    process.env.DEEPSEEK_API_KEY = "test-deepseek-key";

    fetchAiBoundedContext.mockResolvedValue({
      status: "available",
      summary: "Server context",
      bundle: mockAuthBundle(),
    });

    const response = await POST(
      new Request("https://app.spineworkspace.com/api/ai/chat", {
        method: "POST",
        headers: { authorization: "Bearer test", "content-type": "application/json" },
        body: JSON.stringify({
          message: "Reason through problem",
          routeId: "deepseek:deepseek-flash",
        }),
      })
    );

    expect(response.status).toBe(200);
    const json = await response.json();
    expect(json.provenance.provider_id).toBe("deepseek");
    expect(json.provenance.model_id).toBe("deepseek-flash");

    process.env.DEEPSEEK_API_KEY = prevKey;
  });

  it("supports OpenAI route selection when configured in environment", async () => {
    const prevKey = process.env.OPENAI_API_KEY;
    process.env.OPENAI_API_KEY = "test-openai-key";

    fetchAiBoundedContext.mockResolvedValue({
      status: "available",
      summary: "Server context",
      bundle: mockAuthBundle(),
    });

    const response = await POST(
      new Request("https://app.spineworkspace.com/api/ai/chat", {
        method: "POST",
        headers: { authorization: "Bearer test", "content-type": "application/json" },
        body: JSON.stringify({
          message: "Test openai",
          routeId: "openai:gpt-4o",
        }),
      })
    );

    expect(response.status).toBe(200);
    const json = await response.json();
    expect(json.provenance.provider_id).toBe("openai");

    process.env.OPENAI_API_KEY = prevKey;
  });
});
