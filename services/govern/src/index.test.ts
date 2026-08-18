import { describe, it, expect } from "vitest";
import app from "./index";

describe("Govern Service", () => {
  it("GET /health should return healthy status", async () => {
    const res = await app.request("/health");
    expect(res.status).toBe(200);
    const body: any = await res.json();
    expect(body.service).toBe("govern");
    expect(body.status).toBe("healthy");
  });

  it("POST /v1/check should allow safe actions", async () => {
    const res = await app.request("/v1/check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action_type: "create_task", priority: "medium" }),
    });
    expect(res.status).toBe(200);
    const body: any = await res.json();
    expect(body.success).toBe(true);
    expect(body.data.allowed).toBe(true);
  });
});
