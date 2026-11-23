import { beforeEach, afterEach, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ actor: vi.fn(), credential: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/server/session", () => ({
  resolveActor: mocks.actor,
  getGatewaySessionCredential: mocks.credential,
}));
import { GET, POST } from "./route";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
const actor = {
  userId: "actor",
  tenantId: "tenant",
  workspaceId: "workspace",
  profile: "admin",
  via: "session",
};
const scope = { tenantId: "tenant", workspaceId: "workspace", principalId: "actor" };
const answer = {
  version: "workspace-twin-answer.v1",
  scope,
  response: "Owner answer",
  citations: [],
  canonicalAuthority: false,
};
const id = `tpl_${"a".repeat(64)}`;
const plan = {
  version: "workspace-twin-plan.v1",
  scope,
  planId: id,
  createdAt: "2026-11-11T10:00:00Z",
  policyRevision: 1,
  proposal: {
    type: "read_only_plan",
    text: "Proposed steps",
    executionAuthorized: false,
    canonicalAuthority: false,
  },
};
const signals = {
  version: "workspace-twin-signals.v1",
  scope,
  source: "canonical_admission",
  observedAt: "2026-11-11T10:00:00Z",
  inferencePerformed: false,
  truncated: false,
  signals: [],
};
const route = (operation: string) => ({
  params: Promise.resolve({ segments: operation.split("/") }),
});
function request(
  operation = "ask",
  body: unknown = { query: "Review evidence" },
  headers: Record<string, string> = {}
) {
  return new Request(`https://platform.test/api/v1/workspace-twin/${operation}`, {
    method:
      body === undefined || operation === "signals" || operation.startsWith("plans/")
        ? "GET"
        : "POST",
    headers: {
      "content-type": "application/json",
      origin: "https://platform.test",
      [BOARD_SCOPE_HEADER]: boardScopeKey(actor),
      ...headers,
    },
    ...(body !== undefined && operation !== "signals" && !operation.startsWith("plans/")
      ? { body: JSON.stringify(body) }
      : {}),
  });
}
beforeEach(() => {
  mocks.actor.mockReset().mockResolvedValue(actor);
  mocks.credential.mockReset().mockResolvedValue("fixture");
  vi.stubEnv("IW_GATEWAY_URL", "https://gateway.test");
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json(answer))
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
it("sends only current session authority and expected workspace to the published owner", async () => {
  const response = await POST(request(), route("ask"));
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ scope: boardScopeKey(actor), data: answer });
  expect(fetch).toHaveBeenCalledWith(
    "https://gateway.test/api/v1/cognitive/twin/ask",
    expect.objectContaining({
      body: JSON.stringify({ query: "Review evidence" }),
      headers: {
        "content-type": "application/json",
        authorization: "Bearer fixture",
        "x-tenant-id": "tenant",
        "x-expected-workspace-id": "workspace",
      },
      cache: "no-store",
      redirect: "manual",
    })
  );
});
it("rejects browser CSRF, stale scope, machine identities and guests before owner calls", async () => {
  expect(
    (await POST(request("ask", {}, { origin: "https://foreign.test" }), route("ask"))).status
  ).toBe(403);
  expect(
    (await POST(request("ask", {}, { [BOARD_SCOPE_HEADER]: "old" }), route("ask"))).status
  ).toBe(409);
  for (const changed of [
    { ...actor, via: "api-key" },
    { ...actor, profile: "guest" },
  ]) {
    mocks.actor.mockResolvedValue(changed);
    expect((await POST(request(), route("ask"))).status).toBe(403);
  }
  expect(fetch).not.toHaveBeenCalled();
});
it("forbids client authority and arbitrary context, malformed JSON and oversized requests", async () => {
  for (const input of [
    { query: "fixture", tenantId: "foreign" },
    {
      objective: "fixture",
      request_key: crypto.randomUUID(),
      context: { focus: { entityId: "a", domain: "finance" } },
    },
    { query: "x".repeat(8001) },
  ]) {
    const operation = "objective" in input ? "assign" : "ask";
    expect((await POST(request(operation, input), route(operation))).status).toBe(400);
  }
  expect(
    (await POST(request("ask", {}, { "content-type": "text/plain" }), route("ask"))).status
  ).toBe(415);
  expect(fetch).not.toHaveBeenCalled();
});
it("maps admitted signals to read-only browsing without inference input", async () => {
  vi.mocked(fetch).mockResolvedValue(Response.json(signals));
  expect((await GET(request("signals"), route("signals"))).status).toBe(200);
  expect(fetch).toHaveBeenCalledWith(
    "https://gateway.test/api/v1/cognitive/twin/signals",
    expect.objectContaining({ method: "POST", body: "{}" })
  );
});
it("validates exact independent plan identity and current actor scope", async () => {
  for (const bad of [
    { ...plan, planId: `tpl_${"b".repeat(64)}` },
    { ...plan, scope: { ...scope, principalId: "other" } },
    { ...plan, proposal: { ...plan.proposal, executionAuthorized: true } },
  ]) {
    vi.mocked(fetch).mockResolvedValueOnce(Response.json(bad));
    expect((await GET(request(`plans/${id}`), route(`plans/${id}`))).status).toBe(503);
  }
  vi.mocked(fetch).mockResolvedValueOnce(Response.json(plan));
  expect((await GET(request(`plans/${id}`), route(`plans/${id}`))).status).toBe(200);
});
it("preserves owner denial and uncertainty without retries or substitute output", async () => {
  for (const status of [401, 403, 404, 409, 500]) {
    vi.mocked(fetch).mockResolvedValueOnce(Response.json({ secret: "private-error" }, { status }));
    const response = await POST(request(), route("ask"));
    expect(response.status).toBe(status === 500 ? 503 : status);
    expect(await response.text()).not.toContain("private-error");
  }
  expect(fetch).toHaveBeenCalledTimes(5);
});

it("accepts the documented text length above the smaller MCP command limit", async () => {
  expect((await POST(request("ask", { query: "x".repeat(8000) }), route("ask"))).status).toBe(200);
});
it("preserves the supported-evidence boundary without echoing arbitrary owner diagnostics", async () => {
  vi.mocked(fetch).mockResolvedValueOnce(
    Response.json(
      { error: "twin_domain_evidence_not_supported", internal: "private" },
      { status: 409 }
    )
  );
  const response = await GET(request("signals"), route("signals"));
  expect(response.status).toBe(409);
  expect(await response.json()).toEqual({ error: "twin_domain_evidence_not_supported" });
});
