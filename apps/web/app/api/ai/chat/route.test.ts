import { beforeEach, describe, expect, it, vi } from "vitest";

const { fetchAiBoundedContext, mockGenerate } = vi.hoisted(() => ({
  fetchAiBoundedContext: vi.fn(),
  mockGenerate: vi.fn(),
}));

vi.mock("@/lib/ai-bounded-context", () => ({
  fetchAiBoundedContext,
}));

vi.mock("@spineworkspace/model-gateway", () => ({
  resolveConnectedModelRoute: vi.fn(() => ({
    state: "available",
    route: {
      route_id: "openai:gpt-4o-mini",
      model_id: "gpt-4o-mini",
      provider_id: "openai",
      source_kind: "tenant_provider",
    },
  })),
  UniversalAISDKGenerator: vi.fn().mockImplementation(() => ({
    generate: mockGenerate,
  })),
}));

import { POST } from "./route";

describe("AI chat authority convergence (G18)", () => {
  beforeEach(() => {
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

  it("uses authorized bounded context for model prompt", async () => {
    fetchAiBoundedContext.mockResolvedValue({
      status: "available",
      summary: "Authorized context (workspace scope); evidence items: 1",
      bundle: {
        selection: { entityId: "acct-1", entityType: "account" },
        evidence: [{ id: "ev-1", summary: "Renewal risk" }],
        knowledge: [],
        capabilities: [{ id: "crm.read" }],
      },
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
});
