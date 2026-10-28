import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  DurableD1ApprovalReplayStore,
  DurableD1IdempotencyStore,
  executeCloudflareD1Raw,
} from "./authority-store";

const response = () =>
  Response.json({ success: true, result: [{ success: true, results: [], meta: { changes: 1 } }] });
beforeEach(() => {
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("VITEST", "");
  for (const name of [
    "CLOUDFLARE_API_TOKEN",
    "CLOUDFLARE_D1_API_TOKEN",
    "CLOUDFLARE_ACCOUNT_ID",
    "D1_SPINE_DB_ID",
    "D1_DATABASE_ID",
  ])
    vi.stubEnv(name, "");
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => response())
  );
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
function configureTarget() {
  vi.stubEnv("CLOUDFLARE_D1_API_TOKEN", "isolated-test-token");
  vi.stubEnv("CLOUDFLARE_ACCOUNT_ID", "account-test");
  vi.stubEnv("D1_DATABASE_ID", "database-test");
}

describe("D1 runtime target and durable execution boundary", () => {
  it.each(["account", "database", "token", "whitespace"])(
    "does not make HTTP requests when explicit %s is absent",
    async (missing) => {
      configureTarget();
      if (missing === "account") vi.stubEnv("CLOUDFLARE_ACCOUNT_ID", "");
      if (missing === "database") vi.stubEnv("D1_DATABASE_ID", "");
      if (missing === "token") vi.stubEnv("CLOUDFLARE_D1_API_TOKEN", "");
      if (missing === "whitespace") vi.stubEnv("CLOUDFLARE_ACCOUNT_ID", "   ");
      expect(await executeCloudflareD1Raw({ sql: "SELECT 1" })).toMatchObject({
        executed: false,
        success: false,
        error: "d1_runtime_unconfigured",
      });
      expect(fetch).not.toHaveBeenCalled();
    }
  );
  it("does not infer a database from an ambient platform token", async () => {
    vi.stubEnv("CLOUDFLARE_API_TOKEN", "isolated-ambient-token");
    expect(await executeCloudflareD1Raw({ sql: "SELECT 1" })).toMatchObject({
      executed: false,
      success: false,
    });
    expect(fetch).not.toHaveBeenCalled();
  });
  it("uses exactly the configured account and database", async () => {
    configureTarget();
    expect(await executeCloudflareD1Raw({ sql: "SELECT ?", params: [1] })).toMatchObject({
      executed: true,
      success: true,
    });
    expect(fetch).toHaveBeenCalledWith(
      "https://api.cloudflare.com/client/v4/accounts/account-test/d1/database/database-test/query",
      expect.objectContaining({ body: JSON.stringify({ sql: "SELECT ?", params: [1] }) })
    );
  });
  it("permits an explicit database argument while still requiring account authority", async () => {
    configureTarget();
    vi.stubEnv("D1_DATABASE_ID", "");
    expect(
      await executeCloudflareD1Raw({ sql: "SELECT 1", databaseId: "database-argument" })
    ).toMatchObject({ executed: true, success: true });
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining("/accounts/account-test/d1/database/database-argument/query"),
      expect.anything()
    );
  });
  it.each(["unconfigured", "denied", "network", "malformed", "query_failure"])(
    "refuses replay and idempotency claims when D1 is %s",
    async (failure) => {
      if (failure !== "unconfigured") configureTarget();
      if (failure === "denied")
        vi.stubGlobal(
          "fetch",
          vi.fn(async () => Response.json({ success: false }, { status: 403 }))
        );
      if (failure === "network")
        vi.stubGlobal(
          "fetch",
          vi.fn(async () => {
            throw new Error("transport unavailable");
          })
        );
      if (failure === "malformed")
        vi.stubGlobal(
          "fetch",
          vi.fn(async () => Response.json({}))
        );
      if (failure === "query_failure")
        vi.stubGlobal(
          "fetch",
          vi.fn(async () => Response.json({ success: true, result: [{ success: false }] }))
        );
      const replay = new DurableD1ApprovalReplayStore("tenant-test");
      const claims = new DurableD1IdempotencyStore();
      expect(await replay.consume("token-a", Date.now() + 60_000)).toBe(false);
      expect(
        await new DurableD1ApprovalReplayStore("tenant-test").consume(
          "token-a",
          Date.now() + 60_000
        )
      ).toBe(false);
      expect(await claims.claim("tenant-test", "intent-a", "execution-a")).toBe(false);
      expect(await claims.lookup("tenant-test", "intent-a")).toBeNull();
      if (failure === "unconfigured") expect(fetch).not.toHaveBeenCalled();
    }
  );
  it("admits a durable successful claim using the explicit target", async () => {
    configureTarget();
    expect(
      await new DurableD1ApprovalReplayStore("tenant-test").consume("token-a", Date.now() + 60_000)
    ).toBe(true);
    expect(
      await new DurableD1IdempotencyStore().claim("tenant-test", "intent-a", "execution-a")
    ).toBe(true);
  });
  it("keeps in-memory fixtures limited to explicit test mode", async () => {
    vi.stubEnv("NODE_ENV", "test");
    const replay = new DurableD1ApprovalReplayStore("tenant-test");
    const claims = new DurableD1IdempotencyStore();
    expect(await replay.consume("token-a", Date.now() + 60_000)).toBe(true);
    expect(await replay.consume("token-a", Date.now() + 60_000)).toBe(false);
    expect(await claims.claim("tenant-test", "intent-a", "execution-a")).toBe(true);
    expect(await claims.lookup("tenant-test", "intent-a")).toBe("execution-a");
    vi.stubEnv("NODE_ENV", "production");
    expect(await replay.consume("token-b", Date.now() + 60_000)).toBe(false);
    expect(await claims.claim("tenant-test", "intent-a", "execution-a")).toBe(false);
    expect(await claims.lookup("tenant-test", "intent-a")).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });
});
