import { describe, expect, it } from "vitest";
import { createConnectApp, cronAuthorized, gatewayOrigin, productionDeps } from "./index";
import type { RunnerDeps } from "./runner";

const SECRET = "s".repeat(40);

function app(env: Record<string, string | undefined>, claimed: unknown[] = []) {
  const calls: string[] = [];
  const deps = (): RunnerDeps => ({
    gateway: new URL("https://gateway.example.test/"),
    serviceToken: async () => "service-token",
    providerToken: async () => ({ token: "provider-token" }),
    forgetProviderToken: () => {},
    fetch: (async (input: RequestInfo | URL) => {
      calls.push(new URL(String(input)).pathname);
      return Response.json({ jobs: claimed });
    }) as typeof fetch,
    budgetMs: 10_000,
  });
  return { app: createConnectApp({ env: () => env, deps }), calls };
}

describe("connect service entry", () => {
  it("serves health on both the service root and the project rewrite prefix", async () => {
    const { app: connect } = app({});
    for (const path of ["/health", "/_connect/health"]) {
      const response = await connect.request(path);
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({ status: "ok", service: "connect" });
    }
  });

  it("runs only with the exact cron secret and fails closed when unconfigured", async () => {
    const configured = app({ CRON_SECRET: SECRET });
    expect((await configured.app.request("/run")).status).toBe(401);
    expect((await configured.app.request("/run", { headers: { authorization: `Bearer ${SECRET}x` } })).status).toBe(401);
    expect((await configured.app.request("/run", { headers: { authorization: SECRET } })).status).toBe(401);
    expect(configured.calls).toEqual([]);
    const ok = await configured.app.request("/_connect/run", { headers: { authorization: `Bearer ${SECRET}` } });
    expect(ok.status).toBe(200);
    expect(await ok.json()).toEqual({ jobs: [] });
    expect(configured.calls).toEqual(["/internal/connect/jobs/claim"]);
    const posted = await configured.app.request("/run", { method: "POST", headers: { authorization: `Bearer ${SECRET}` } });
    expect(posted.status).toBe(200);
    const unconfigured = app({});
    expect((await unconfigured.app.request("/run", { headers: { authorization: `Bearer ${SECRET}` } })).status).toBe(503);
    expect(unconfigured.calls).toEqual([]);
  });

  it("requires a long cron secret and a clean https Gateway origin", () => {
    expect(cronAuthorized(`Bearer ${"s".repeat(10)}`, "s".repeat(10))).toBe(false);
    expect(cronAuthorized(`Bearer ${SECRET}`, SECRET)).toBe(true);
    expect(gatewayOrigin("https://gateway.spineworkspace.com/", false)?.origin).toBe("https://gateway.spineworkspace.com");
    for (const bad of ["http://gateway.spineworkspace.com/", "https://gateway.spineworkspace.com/api", "https://user:pw@gateway.spineworkspace.com/", "not a url"]) {
      expect(gatewayOrigin(bad, false), bad).toBeNull();
    }
    expect(productionDeps({ CLOUDFLARE_GATEWAY_URL: "https://gateway.spineworkspace.com/" })).toBeNull();
    expect(productionDeps({ CLOUDFLARE_GATEWAY_URL: "https://gateway.spineworkspace.com/", CONNECT_SERVICE_AUDIENCE: "http://x" })).toBeNull();
    const deps = productionDeps({
      CLOUDFLARE_GATEWAY_URL: "https://gateway.spineworkspace.com/",
      CONNECT_SERVICE_AUDIENCE: "https://gateway.spineworkspace.com/internal/connect",
      CONNECT_RUN_BUDGET_MS: "999999999",
      NODE_ENV: "production",
    });
    expect(deps?.budgetMs).toBe(100_000);
  });

  it("does not leak run failures", async () => {
    const failing = createConnectApp({
      env: () => ({ CRON_SECRET: SECRET }),
      deps: () => ({
        gateway: new URL("https://gateway.example.test/"),
        serviceToken: async () => { throw new Error("oidc detail"); },
        providerToken: async () => ({ token: "t" }),
        forgetProviderToken: () => {},
        budgetMs: 10_000,
      }),
    });
    const response = await failing.request("/run", { headers: { authorization: `Bearer ${SECRET}` } });
    expect(response.status).toBe(503);
    expect(await response.text()).not.toContain("oidc detail");
  });
});
