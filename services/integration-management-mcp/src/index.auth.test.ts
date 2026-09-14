import { describe, expect, it } from "vitest";

import worker, { type Bindings } from "./worker";

describe("capability registry internal auth", () => {
  it("rejects unauthenticated registry reads before touching the database", async () => {
    const env = { ENVIRONMENT: "production", SERVICE_SECRET: "svc-secret" } satisfies Bindings;

    const res = await worker.fetch(
      new Request("https://integration-management/api/v1/capability-registry/tools"),
      env,
    );

    expect(res.status).toBe(403);
    await expect(res.json()).resolves.toMatchObject({ error: "forbidden" });
  });

  it("allows an authenticated internal caller to reach registry availability checks", async () => {
    const env = { ENVIRONMENT: "production", SERVICE_SECRET: "svc-secret" } satisfies Bindings;

    const res = await worker.fetch(
      new Request("https://integration-management/api/v1/capability-registry/tools", {
        headers: { "x-service-secret": "svc-secret" },
      }),
      env,
    );

    expect(res.status).toBe(503);
    await expect(res.json()).resolves.toMatchObject({
      error: "capability_registry_unavailable",
    });
  });

  it("accepts Cloudflare service-binding requests without duplicating bearer auth", async () => {
    const env = { ENVIRONMENT: "production" } satisfies Bindings;

    const res = await worker.fetch(
      new Request("https://integration-management/api/v1/capability-registry/tools", {
        headers: { "cf-worker": "integratewise-govern-worker" },
      }),
      env,
    );

    expect(res.status).toBe(503);
  });
});
