import { afterEach, expect, it, vi } from "vitest";
import worker from "../index";

const subject = "12345678-1234-4123-8123-123456789abc";
const tags = { end_user_id: subject, spine_connection_mode: "personal", spine_intent_version: "3" };
const env = {
  GATEWAY_CONNECTOR_AUTH_SECRET: "gateway-fixture",
  HUBSPOT_PERSONAL_NANGO_INTEGRATION_ID: "hubspot-personal-test",
  NANGO_SECRET_KEY: "broker-fixture",
  NANGO_BASE_URL: "https://nango.fixture",
} as unknown as Parameters<typeof worker.fetch>[1];

function call(
  action: "authorize" | "status",
  auth = "gateway-fixture",
  body = { subject, version: 3 } as Record<string, unknown>,
  bindings = env
) {
  return worker.fetch(new Request(`https://connector.test/internal/nango/personal/${action}`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-iw-gateway-auth": auth },
    body: JSON.stringify(body),
  }), bindings, {} as ExecutionContext);
}

afterEach(() => vi.unstubAllGlobals());

it("mints the token for one provider and one opaque owner and version", async () => {
  const fetcher = vi.fn(async () => Response.json({
    data: { token: "short-session", expires_at: "2099-01-01T00:00:00Z", ignored: "broker-private" },
  }));
  vi.stubGlobal("fetch", fetcher);
  const response = await call("authorize");
  expect(await response.json()).toEqual({ token: "short-session", expiresAt: "2099-01-01T00:00:00Z" });
  expect(fetcher).toHaveBeenCalledWith("https://nango.fixture/connect/sessions", expect.objectContaining({
    body: JSON.stringify({ allowed_integrations: ["hubspot-personal-test"], tags }),
    redirect: "manual",
  }));
});

it("rejects callers outside the Gateway trust boundary", async () => {
  const fetcher = vi.fn();
  vi.stubGlobal("fetch", fetcher);
  expect((await call("authorize", "forged")).status).toBe(403);
  expect(fetcher).not.toHaveBeenCalled();
});

it("reports authorization for one matching error-free broker connection without exposing its ID", async () => {
  const fetcher = vi.fn(async () => Response.json({ connections: [{
    connection_id: "provider-private-id", provider_config_key: "hubspot-personal-test",
    provider: "hubspot", tags, errors: [],
  }] }));
  vi.stubGlobal("fetch", fetcher);
  const response = await call("status");
  expect(await response.json()).toEqual({ state: "authorized" });
  const [url, options] = (fetcher.mock.calls as unknown[][])[0];
  expect(options).toMatchObject({ redirect: "manual" });
  expect(new URL(String(url)).searchParams.get("tags[end_user_id]")).toBe(subject);
  expect(new URL(String(url)).searchParams.get("tags[spine_intent_version]")).toBe("3");
});

it("withholds authorization for broker results with a different owner or version", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({ connections: [{
    connection_id: "wrong", provider_config_key: "hubspot-personal-test",
    provider: "hubspot", tags: { ...tags, spine_intent_version: "2" }, errors: [],
  }] })));
  expect(await (await call("status")).json()).toEqual({ state: "unavailable" });
});

it("checks configuration for a first-time user without making a broker request", async () => {
  const fetcher = vi.fn();
  vi.stubGlobal("fetch", fetcher);
  expect(await (await call("status", "gateway-fixture", {})).json()).toEqual({ state: "not_connected" });
  expect((await call("status", "gateway-fixture", {}, {
    ...env, HUBSPOT_PERSONAL_NANGO_INTEGRATION_ID: "hubspot",
  })).status).toBe(503);
  expect((await call("authorize", "gateway-fixture", {})).status).toBe(400);
  expect(fetcher).not.toHaveBeenCalled();
});

it("withholds an ambiguous broker result even when both connections have matching tags", async () => {
  const match = { provider_config_key: "hubspot-personal-test", provider: "hubspot", tags, errors: [] };
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({ connections: [
    { ...match, connection_id: "first" },
    { ...match, connection_id: "second" },
  ] })));
  expect(await (await call("status")).json()).toEqual({ state: "unavailable" });
});

it.each(["session", "disconnect"])("reserves the personal integration from the legacy %s route", async (action) => {
  const fetcher = vi.fn();
  vi.stubGlobal("fetch", fetcher);
  const response = await worker.fetch(new Request(`https://connector.test/internal/nango/${action}`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-tenant-id": "tenant-fixture" },
    body: JSON.stringify({ integration_id: "hubspot-personal-test" }),
  }), env, {} as ExecutionContext);
  expect(await response.json()).toEqual({ error: "personal_connection_required" });
  expect(response.status).toBe(409);
  expect(fetcher).not.toHaveBeenCalled();
});
