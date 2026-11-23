import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { BoardActor } from "./types";

vi.mock("server-only", () => ({}));
vi.mock("./config", () => ({
  getActiveVersion: vi.fn(async () => null),
  listVersions: vi.fn(async () => []),
}));
vi.mock("./surfaces", () => ({ loadSurface: vi.fn(async () => null) }));
vi.mock("../session", () => ({
  getGatewaySessionCredential: vi.fn(async () => "fixture-session"),
}));

import { buildOverview } from "./overview";
import { getGatewaySessionCredential } from "../session";

const actor: BoardActor = {
  tenantId: "tenant-fixture",
  workspaceId: "workspace-fixture",
  userId: "admin-fixture",
  profile: "admin",
  role: "admin",
  via: "session",
  permissions: ["board.read"],
  policyVersion: "fixture",
  traceId: "trace-fixture",
};
const request = new Request("https://console.fixture.invalid/api/v1/board/overview", {
  headers: { authorization: "Bearer verified-request-fixture" },
});
const row = (index: number) => ({
  kind: "workspace",
  planId: `xpl_fixture_${index}`,
  capabilityId: "crm.account.update",
  risk: "high",
  issuedAt: "2026-11-09T10:00:00Z",
  expiresAt: "2099-01-01T00:00:00Z",
});
const payload = (length = 2, truncated = false) => ({
  scope: { tenantId: actor.tenantId, workspaceId: actor.workspaceId },
  approvals: Array.from({ length }, (_, index) => row(index)),
  truncated,
});
const fetchOwner = vi.fn<typeof fetch>();
async function pending(who: BoardActor = actor) {
  return (await buildOverview({ actor: who, request })).summaries.find(
    (item) => item.id === "pending-decisions"
  )!;
}

describe("Overview authoritative workspace approval count", () => {
  beforeEach(() => {
    vi.stubEnv("IW_GATEWAY_URL", "https://gateway.fixture.invalid");
    vi.stubEnv("GATEWAY_URL", "");
    vi.stubEnv("NEXT_PUBLIC_IW_API_URL", "");
    vi.mocked(getGatewaySessionCredential).mockResolvedValue("fixture-session");
    fetchOwner.mockReset().mockImplementation(async () => Response.json(payload()));
    vi.stubGlobal("fetch", fetchOwner);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("uses the actual Govern queue and verified session scope", async () => {
    expect(await pending()).toMatchObject({
      value: "2",
      state: "ready",
      drilldown: { href: "/govern/approvals" },
    });
    expect(fetchOwner).toHaveBeenCalledOnce();
    const [url, init] = fetchOwner.mock.calls[0];
    expect(url).toBe("https://gateway.fixture.invalid/api/v1/govern/approvals");
    expect(new Headers(init?.headers).get("authorization")).toBe("Bearer fixture-session");
    expect(new Headers(init?.headers).get("x-expected-workspace-id")).toBe(actor.workspaceId);
    expect(init).toMatchObject({ cache: "no-store", redirect: "manual" });
  });

  it("preserves verified bearer sessions without a cookie", async () => {
    vi.mocked(getGatewaySessionCredential).mockResolvedValue("verified-request-fixture");
    expect((await pending()).value).toBe("2");
    expect(getGatewaySessionCredential).toHaveBeenCalledWith(request);
    expect(new Headers(fetchOwner.mock.calls[0][1]?.headers).get("authorization")).toBe(
      "Bearer verified-request-fixture"
    );
  });

  it("does not substitute a raw bearer when request verification has no credential", async () => {
    vi.mocked(getGatewaySessionCredential).mockResolvedValue(null);
    expect(await pending()).toMatchObject({ value: "—", state: "denied" });
    expect(fetchOwner).not.toHaveBeenCalled();
  });

  it.each(["member", "operator", "guest"])(
    "denies %s instead of claiming no pending plans",
    async (profile) => {
      expect(await pending({ ...actor, profile })).toMatchObject({ value: "—", state: "denied" });
      expect(fetchOwner).not.toHaveBeenCalled();
    }
  );
  it("never promotes a local API key using a browser cookie", async () => {
    expect(await pending({ ...actor, via: "api-key" })).toMatchObject({
      value: "—",
      state: "denied",
    });
    expect(fetchOwner).not.toHaveBeenCalled();
  });
  it.each([
    [0, false, "0", "empty"],
    [50, true, "50+", "partial"],
  ] as const)(
    "distinguishes %i returned rows and truncation %s",
    async (count, truncated, value, state) => {
      fetchOwner.mockImplementation(async () => Response.json(payload(count, truncated)));
      expect(await pending()).toMatchObject({ value, state });
    }
  );
  it.each([
    { ...payload(), scope: { tenantId: "foreign", workspaceId: actor.workspaceId } },
    { ...payload(), scope: { tenantId: actor.tenantId, workspaceId: "foreign" } },
    { ...payload(), approvals: [{ invalid: true }] },
    { ...payload(), truncated: undefined },
    payload(51),
  ])("withholds malformed or foreign evidence", async (body) => {
    fetchOwner.mockImplementation(async () => Response.json(body));
    expect(await pending()).toMatchObject({ value: "—", state: "unavailable" });
  });
  it.each([401, 403, 503])("keeps HTTP %i distinct from a measured zero", async (status) => {
    fetchOwner.mockImplementation(async () => Response.json({ error: "fixture" }, { status }));
    expect(await pending()).toMatchObject({
      value: "—",
      state: status === 503 ? "unavailable" : "denied",
    });
  });
  it("withholds timeout and unbound counts", async () => {
    fetchOwner.mockRejectedValue(new Error("fixture timeout"));
    expect(await pending()).toMatchObject({ value: "—", state: "unavailable" });
    vi.stubEnv("IW_GATEWAY_URL", "");
    expect(await pending()).toMatchObject({ value: "—", state: "not_configured" });
  });
});
