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
const report = (outcomes: Record<string, number> = { revoked: 1 }, accountsWithCredentials = 1) => ({
  state: "not_connected",
  broker: { accountsFound: 1, accountsDeleted: 1, remaining: 0, verifiedAt: "2026-11-23T00:00:00.000Z" },
  provider: {
    accountsWithCredentials,
    outcomes: { revoked: 0, already_revoked: 0, incomplete: 0, unsupported: 0, not_revokable: 0, failed: 0, not_applicable: 0, ...outcomes },
    jobsRequested: 1,
    tokensRevoked: ["access_token"],
    reportedAt: "2026-11-23T00:00:00.000Z",
  },
});
const lifecycleOf = (value: ReturnType<typeof report>, extra: Record<string, number> = {}) => {
  const o = value.provider.outcomes;
  return {
    attempts: 1,
    unaccountedAttempts: 0,
    outcomes: o,
    accountsWithCredentials: o.revoked + o.already_revoked + o.incomplete + o.unsupported + o.not_revokable + o.failed,
    reportedRevoked: o.revoked + o.already_revoked,
    ...extra,
  };
};
const revocation = (value = report(), lifecycle: Record<string, unknown> = lifecycleOf(value)) => ({
  id: "rev-1", state: "revoked", intentVersion: 4, correlationId: "corr-1", startedAt: "2026-11-23T00:00:00.000Z",
  completedAt: "2026-11-23T00:00:01.000Z", report: value, failure: null, lifecycle,
});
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
  upstream.mockResolvedValue(Response.json({ state: "revoked", account: retired, revocation: revocation() }));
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
  const body = (await response.json()) as { state: string; provider: string; account: Record<string, unknown> };
  expect(body.state).toBe("revoked");
  // Composio's report, never called independent verification; counts and ids stay server-side.
  expect(body.provider).toBe("reported_by_composio");
  expect(JSON.stringify(body)).not.toMatch(/corr-1|rev-1|access_token/);
  expect(body.account).toEqual({
    id: retired.id, providerId: "slack", version: 4, enabled: false, updatedAt: retired.updatedAt, state: "disabled", revocation: null,
  });
  expect(JSON.stringify(body)).not.toContain("tenant");
});

it.each([
  [{ unsupported: 1 }, 1],
  [{ revoked: 1, failed: 1 }, 2],
  [{ not_applicable: 1 }, 0],
])("does not claim provider revocation when Composio reported %o", async (outcomes, credentialed) => {
  upstream.mockResolvedValue(Response.json({ state: "revoked", account: retired, revocation: revocation(report(outcomes, credentialed)) }));
  expect(((await (await revoke()).json()) as { provider: string }).provider).toBe("not_confirmed");
});

it.each([
  // A retry reported every account it saw, but an earlier attempt deleted one without a report.
  ["an unrevoked deletion carried from an earlier attempt", { attempts: 2, accountsWithCredentials: 2, reportedRevoked: 1 }],
  // An earlier attempt timed out: what it did is unknown.
  ["an earlier attempt whose work is unknown", { attempts: 2, unaccountedAttempts: 1 }],
])("uses the whole removal, not only the last attempt: %s", async (_label, extra) => {
  upstream.mockResolvedValue(Response.json({ state: "revoked", account: retired, revocation: revocation(report(), lifecycleOf(report(), extra)) }));
  expect(((await (await revoke()).json()) as { provider: string }).provider).toBe("not_confirmed");
});

it.each([
  [502, "revocation_unconfirmed", "removal at Composio was not confirmed"],
  [504, "revocation_pending", "still running"],
  [409, "revocation_in_progress", "already running"],
  [409, "revocation_incomplete", "did not finish"],
])("explains a %s %s without claiming nothing changed", async (status, error, text) => {
  upstream.mockResolvedValue(Response.json({ error }, { status }));
  const response = await revoke();
  expect(response.status).toBe(status);
  const message = ((await response.json()) as { error: string }).error;
  expect(message).toContain(text);
  expect(message).not.toContain("nothing was marked removed");
});

it("refuses extra fields and a revoke answer without a retired account", async () => {
  expect((await revoke({ version: 3, force: true })).status).toBe(400);
  expect(upstream).not.toHaveBeenCalled();
  upstream.mockResolvedValue(Response.json({ state: "revoked", revoked: 1 }));
  expect((await revoke()).status).toBe(502);
  // A revoked answer without the whole-removal counts is not accepted.
  upstream.mockResolvedValue(Response.json({ state: "revoked", account: retired, revocation: { ...revocation(), lifecycle: undefined } }));
  expect((await revoke()).status).toBe(502);
  // A revoked answer whose readback did not find zero remaining accounts is not accepted.
  upstream.mockResolvedValue(Response.json({ state: "revoked", account: retired, revocation: revocation({ ...report(), broker: { ...report().broker, remaining: 1 } }) }));
  expect((await revoke()).status).toBe(502);
});
