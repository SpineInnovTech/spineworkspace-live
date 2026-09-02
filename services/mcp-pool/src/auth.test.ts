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

  it("checkApiKey is disabled when no key is configured", () => {
    expect(checkApiKey({}, undefined)).toBe("disabled");
    expect(checkApiKey({ MCP_POOL_API_KEY: "" }, "Bearer whatever")).toBe("disabled");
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

  it("keeps read-only /health open even when a key is configured", async () => {
    const response = await app.request("/health", undefined, {
      ...baseEnv,
      MCP_POOL_API_KEY: "s3cret",
    });
    expect(response.status).toBe(200);
  });
});
