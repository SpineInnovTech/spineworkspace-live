import { describe, it, expect } from "vitest";
import app from "./index";

describe("Core Engine Service", () => {
  it("GET /health should return healthy status", async () => {
    const res = await app.request("/health");
    expect(res.status).toBe(200);
    const body: any = await res.json();
    expect(body.service).toBe("core-engine");
    expect(body.status).toBe("healthy");
  });

  it("POST /v1/execute should execute tasks", async () => {
    const res = await app.request("/v1/execute", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "workflow_sync", payload: { sync_id: "s1" } }),
    });
    expect(res.status).toBe(200);
    const body: any = await res.json();
    expect(body.success).toBe(true);
    expect(body.status).toBe("completed");
  });
});
