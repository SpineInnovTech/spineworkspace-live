import { describe, it, expect } from "vitest";
import app from "./index";

describe("Normalizer Service", () => {
  it("GET /health should return healthy status", async () => {
    const res = await app.request("/health");
    expect(res.status).toBe(200);
    const body: any = await res.json();
    expect(body.service).toBe("normalizer");
    expect(body.status).toBe("healthy");
  });

  it("POST /v1/normalize should normalize raw data", async () => {
    const res = await app.request("/v1/normalize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        raw_data: { name: "Acme Corp", domain: "acme.com" },
        source: "hubspot",
        entity_type: "account",
      }),
    });
    expect(res.status).toBe(200);
    const body: any = await res.json();
    expect(body.success).toBe(true);
    expect(body.data.name).toBe("Acme Corp");
  });
});
