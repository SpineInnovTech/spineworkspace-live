import { describe, expect, it } from "vitest";
import app from "./index";
import { checkApiKey, extractBearer, timingSafeEqual } from "./auth";

const okFetcher = {
  fetch: async () =>
    new Response(JSON.stringify({ status: "ok" }), {
      status: 200,
      headers: { "content-type": "application/json" },
    }),
} as unknown as Fetcher;

const baseEnv = {
  PROVIDER_MANAGEMENT: okFetcher,
  INTEGRATION_MANAGEMENT: okFetcher,
  TASK_MANAGEMENT: okFetcher,
  SPINE: okFetcher,
  ENVIRONMENT: "development",
};

const invokeBody = JSON.stringify({
  capability: "spine.entity.get",
  args: { id: "x" },
  context: { tenantId: "t", userId: "u" },
});

describe("MCP Pool API-key guard — unit", () => {
  it("timingSafeEqual matches equal strings and rejects others", () => {
    expect(timingSafeEqual("secret", "secret")).toBe(true);
    expect(timingSafeEqual("secret", "secrex")).toBe(false);
    expect(timingSafeEqual("secret", "secret-longer")).toBe(false);
    expect(timingSafeEqual("", "")).toBe(true);
  });

  it("extractBearer parses the token case-insensitively", () => {
    expect(extractBearer("Bearer abc123")).toBe("abc123");
    expect(extractBearer("bearer   abc123  ")).toBe("abc123");
    expect(extractBearer("Basic abc123")).toBeNull();
    expect(extractBearer(null)).toBeNull();
    expect(extractBearer(undefined)).toBeNull();
  });

  it("checkApiKey is disabled in dev/unset env when no key is configured, and fails closed in test/production", () => {
    expect(checkApiKey({}, undefined)).toBe("disabled");
    expect(checkApiKey({ MCP_POOL_API_KEY: "" }, "Bearer whatever")).toBe("disabled");
    expect(checkApiKey({ ENVIRONMENT: "development" }, undefined)).toBe("disabled");
    expect(checkApiKey({ ENVIRONMENT: "test" }, undefined)).toBe("missing_config");
    expect(checkApiKey({ ENVIRONMENT: "production" }, "Bearer whatever")).toBe("missing_config");
  });

  it("checkApiKey enforces the token when a key is configured", () => {
    const env = { MCP_POOL_API_KEY: "s3cret" };
    expect(checkApiKey(env, "Bearer s3cret")).toBe("ok");
    expect(checkApiKey(env, "Bearer wrong")).toBe("invalid_token");
    expect(checkApiKey(env, undefined)).toBe("missing_token");
    expect(checkApiKey(env, "Basic s3cret")).toBe("missing_token");
  });
});

describe("MCP Pool API-key guard — routes", () => {
  it("leaves /invoke open when no key is configured (internal path unchanged)", async () => {
    // No MCP_POOL_API_KEY -> guard dormant. The request passes the guard and
    // reaches the handler (which then does its normal invocation work).
    const response = await app.request(
      "/invoke",
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: invokeBody,
      },
      baseEnv
    );
    // Guard did not block: status is not 401/403.
    expect(response.status).not.toBe(401);
    expect(response.status).not.toBe(403);
  });

  it("rejects /invoke with 401 when a key is configured but none is presented", async () => {
    const response = await app.request(
      "/invoke",
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: invokeBody,
      },
      { ...baseEnv, MCP_POOL_API_KEY: "s3cret" }
    );
    expect(response.status).toBe(401);
    const payload = (await response.json()) as { success: boolean; error?: string };
    expect(payload).toMatchObject({ success: false, error: "unauthorized" });
  });

  it("rejects /invoke with 403 when the presented key is wrong", async () => {
    const response = await app.request(
      "/invoke",
      {
        method: "POST",
        headers: { "content-type": "application/json", Authorization: "Bearer wrong" },
        body: invokeBody,
      },
      { ...baseEnv, MCP_POOL_API_KEY: "s3cret" }
    );
    expect(response.status).toBe(403);
    const payload = (await response.json()) as { success: boolean; error?: string };
    expect(payload).toMatchObject({ success: false, error: "forbidden" });
  });

  it("allows /invoke past the guard when the correct key is presented", async () => {
    const response = await app.request(
      "/invoke",
      {
        method: "POST",
        headers: { "content-type": "application/json", Authorization: "Bearer s3cret" },
        body: invokeBody,
      },
      { ...baseEnv, MCP_POOL_API_KEY: "s3cret" }
    );
    // Correct key: guard allows through (not 401/403).
    expect(response.status).not.toBe(401);
    expect(response.status).not.toBe(403);
  });

  it("keeps read-only /health open even when a key is configured without leaking capabilities", async () => {
    const response = await app.request("/health", undefined, {
      ...baseEnv,
      MCP_POOL_API_KEY: "s3cret",
    });
    expect(response.status).toBe(200);
    const payload = (await response.json()) as {
      success: boolean;
      data?: { services?: Array<{ capabilities?: string[]; capabilityCount?: number }> };
    };
    expect(payload.success).toBe(true);
    for (const svc of payload.data?.services ?? []) {
      expect(svc.capabilities).toBeUndefined();
      expect(typeof svc.capabilityCount).toBe("number");
    }
  });

  it("fails closed with 503 on /invoke, /capabilities, and /registry in production/test without MCP_POOL_API_KEY", async () => {
    for (const envName of ["test", "production"] as const) {
      const noKeyEnv = { ...baseEnv, ENVIRONMENT: envName };
      const invokeRes = await app.request(
        "/invoke",
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: invokeBody,
        },
        noKeyEnv
      );
      expect(invokeRes.status).toBe(503);
      expect(await invokeRes.json()).toMatchObject({
        success: false,
        error: "mcp_pool_api_key_unconfigured",
      });

      const capRes = await app.request("/capabilities", undefined, noKeyEnv);
      expect(capRes.status).toBe(503);

      const regRes = await app.request("/registry", undefined, noKeyEnv);
      expect(regRes.status).toBe(503);
    }
  });
});
