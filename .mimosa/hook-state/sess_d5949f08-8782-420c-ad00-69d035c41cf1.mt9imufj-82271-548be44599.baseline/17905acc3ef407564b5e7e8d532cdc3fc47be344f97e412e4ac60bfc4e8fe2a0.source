import { describe, it, expect } from "vitest";
import app from "./index";

describe("AI Provider MCP Service", () => {
  it("GET /health should return healthy status", async () => {
    const res = await app.request("/health");
    expect(res.status).toBe(200);
    const body: any = await res.json();
    expect(body.service).toBe("ai-provider-mcp");
    expect(body.status).toBe("healthy");
  });

  it("POST /v1/generate should generate AI responses", async () => {
    const res = await app.request("/v1/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ provider: "anthropic", prompt: "Hello AI" }),
    });
    expect(res.status).toBe(200);
    const body: any = await res.json();
    expect(body.success).toBe(true);
    expect(body.data.provider).toBe("anthropic");
  });
});
