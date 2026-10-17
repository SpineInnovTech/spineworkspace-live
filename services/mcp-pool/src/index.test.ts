import { describe, expect, it } from "vitest";
import app from "./index";

const okFetcher = {
  fetch: async () =>
    new Response(JSON.stringify({ status: "ok" }), {
      status: 200,
      headers: { "content-type": "application/json" },
    }),
} as unknown as Fetcher;

const completeEnv = {
  PROVIDER_MANAGEMENT: okFetcher,
  INTEGRATION_MANAGEMENT: okFetcher,
  TASK_MANAGEMENT: okFetcher,
  SPINE: okFetcher,
  ENVIRONMENT: "test",
};

describe("MCP Pool internal control-plane surface", () => {
  it("does not expose runtime registration mutation", async () => {
    const response = await app.request(
      "/register",
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          binding: "ARBITRARY_SERVICE",
          manifest: {
            id: "arbitrary-service",
            name: "Arbitrary Service",
            version: "1.0.0",
            visibility: "internal",
            capabilities: [{ name: "arbitrary.run", version: "1.0.0" }],
          },
        }),
      },
      completeEnv
    );

    expect(response.status).toBe(404);
  });

  it("does not expose local LLM routes", async () => {
    const response = await app.request("/tools/local_llm_health", undefined, completeEnv);

    expect(response.status).toBe(404);
  });

  it("fails readiness when required internal bindings are missing", async () => {
    const response = await app.request("/ready", undefined, { ENVIRONMENT: "test" });
    const payload = (await response.json()) as {
      success: boolean;
      error?: string;
      data?: { missing?: string[] };
    };

    expect(response.status).toBe(503);
    expect(payload).toMatchObject({
      success: false,
      error: "required_bindings_missing",
    });
    expect(payload.data?.missing).toEqual([
      "PROVIDER_MANAGEMENT",
      "INTEGRATION_MANAGEMENT",
      "TASK_MANAGEMENT",
      "SPINE",
    ]);
  });

  it("reports ready only when every required binding is present", async () => {
    const response = await app.request("/ready", undefined, completeEnv);
    const payload = (await response.json()) as { success: boolean };

    expect(response.status).toBe(200);
    expect(payload.success).toBe(true);
  });

  it("reports ready in production without TASK_MANAGEMENT when other required bindings are present", async () => {
    const prodEnv = {
      PROVIDER_MANAGEMENT: okFetcher,
      INTEGRATION_MANAGEMENT: okFetcher,
      SPINE: okFetcher,
      ENVIRONMENT: "production",
    };
    const response = await app.request("/ready", undefined, prodEnv);
    const payload = (await response.json()) as { success: boolean };

    expect(response.status).toBe(200);
    expect(payload.success).toBe(true);
  });
});
