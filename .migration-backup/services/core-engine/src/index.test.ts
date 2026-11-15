import { describe, it, expect } from "vitest";
import app, { UNGOVERNED_EXECUTION_REFUSAL } from "./index";

describe("Core Engine Service", () => {
  it("GET /health should return healthy status", async () => {
    const res = await app.request("/health");
    expect(res.status).toBe(200);
    const body: any = await res.json();
    expect(body.service).toBe("core-engine");
    expect(body.status).toBe("healthy");
  });

  it.each([
    ["without tenant identity", {}],
    ["with a tenant header", { "x-tenant-id": "tenant-a" }],
  ])("POST /v1/execute refuses %s", async (_label, tenantHeaders) => {
    const res = await app.request("/v1/execute", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...tenantHeaders },
      body: JSON.stringify({ type: "workflow_sync", payload: { sync_id: "s1" } }),
    });
    expect(res.status).toBe(410);
    const body: any = await res.json();
    expect(body).toEqual(UNGOVERNED_EXECUTION_REFUSAL);
    expect(body).not.toHaveProperty("status");
    expect(body).not.toHaveProperty("execution_id");
    expect(body).not.toHaveProperty("result");
  });

  it("refuses an invalid payload the same way instead of validating it", async () => {
    const res = await app.request("/v1/execute", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "not json",
    });
    expect(res.status).toBe(410);
    expect(await res.json()).toEqual(UNGOVERNED_EXECUTION_REFUSAL);
  });
});
