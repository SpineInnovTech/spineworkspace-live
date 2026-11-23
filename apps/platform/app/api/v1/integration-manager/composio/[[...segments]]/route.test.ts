import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
const { resolveActor, getGatewaySessionCredential, gatewayBase } = vi.hoisted(() => ({
  resolveActor: vi.fn(), getGatewaySessionCredential: vi.fn(), gatewayBase: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/server/session", () => ({ resolveActor, getGatewaySessionCredential }));
vi.mock("@/lib/server/board/upstream", () => ({ gatewayBase }));
import { POST } from "./route";

const actor = { tenantId: "tenant", workspaceId: "workspace", userId: "person", profile: "member", via: "session" };
const retired = {
  id: "11111111-1111-4111-8111-111111111111", providerId: "slack", broker: "composio", version: 4, enabled: false,
  updatedAt: "2026-11-23T00:00:00.000Z", state: "disabled", tenantId: "tenant", configurationVersion: `composio-personal-v1:${"c".repeat(64)}`,
};
const upstream = vi.fn();
function revoke(body: unknown = { version: 3 }) {
  return POST(
    new Request("https://platform.test/api/v1/integration-manager/composio/slack/revoke", {
      method: "POST",
      headers: { origin: "https://platform.test", "content-type": "application/json", [BOARD_SCOPE_HEADER]: boardScopeKey(actor) },
      body: JSON.stringify(body),
    }),
    { params: Promise.resolve({ segments: ["slack", "revoke"] }) }
  );
}
beforeEach(() => {
  vi.resetAllMocks();
  resolveActor.mockResolvedValue(actor);
  getGatewaySessionCredential.mockResolvedValue("verified-session");
  gatewayBase.mockReturnValue("https://gateway.test");
  vi.stubGlobal("fetch", upstream);
  upstream.mockResolvedValue(
    Response.json({ state: "revoked", revoked: 1, upstreamRevocation: { state: "requested", jobIds: ["rj_1"] }, account: retired })
  );
});
afterEach(() => vi.unstubAllGlobals());

it("forwards revoke with the session and only the version, and returns the retired account", async () => {
  const response = await revoke();
  expect(response.status).toBe(200);
  const [url, init] = upstream.mock.calls[0] as [string, RequestInit];
  expect(url).toBe("https://gateway.test/api/v1/managed-connection-intents/composio/slack/revoke");
  expect(init.method).toBe("POST");
  expect(new Headers(init.headers).get("authorization")).toBe("Bearer verified-session");
  expect(JSON.parse(String(init.body))).toEqual({ version: 3 });
  const body = (await response.json()) as { state: string; upstreamRevocation: string; account: Record<string, unknown> };
  expect(body.state).toBe("revoked");
  expect(body.upstreamRevocation).toBe("requested");
  expect(JSON.stringify(body)).not.toContain("rj_1");
  expect(body.account).toEqual({
    id: retired.id, providerId: "slack", version: 4, enabled: false, updatedAt: retired.updatedAt, state: "disabled",
  });
  expect(JSON.stringify(body)).not.toContain("tenant");
});

it("says nothing was removed when the broker cannot confirm the revocation", async () => {
  upstream.mockResolvedValue(Response.json({ error: "revocation_unconfirmed" }, { status: 502 }));
  const response = await revoke();
  expect(response.status).toBe(502);
  expect(((await response.json()) as { error: string }).error).toContain("nothing was marked removed");
});

it("refuses extra fields and a revoke answer without a retired account", async () => {
  expect((await revoke({ version: 3, force: true })).status).toBe(400);
  expect(upstream).not.toHaveBeenCalled();
  upstream.mockResolvedValue(Response.json({ state: "revoked", revoked: 1 }));
  expect((await revoke()).status).toBe(502);
});
