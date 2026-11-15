import { describe, expect, it } from "vitest";
import { Hono } from "hono";
import { mountGoalsNeonRoutes } from "./goals-neon-routes.js";

describe("goals-neon-routes", () => {
  it("requires tenant header on profile GET", async () => {
    const app = new Hono();
    mountGoalsNeonRoutes(app);
    const res = await app.request("/api/v1/spine/organization/profile");
    expect(res.status).toBe(401);
    const body = (await res.json()) as { error?: string };
    expect(body.error).toBe("tenant_required");
  });

  it("requires actor on profile POST", async () => {
    const app = new Hono();
    mountGoalsNeonRoutes(app);
    const res = await app.request("/api/v1/spine/organization/profile", {
      method: "POST",
      headers: { "x-tenant-id": "tenant-a", "content-type": "application/json" },
      body: JSON.stringify({ primary_category: "product" }),
    });
    expect(res.status).toBe(401);
  });
});
