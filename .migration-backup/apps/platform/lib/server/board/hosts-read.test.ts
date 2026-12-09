import { afterEach, beforeEach, expect, it, vi } from "vitest";
const { resolveBoardActor } = vi.hoisted(() => ({ resolveBoardActor: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("./authority", async () => ({ ...(await import("./policy")), resolveBoardActor }));
vi.mock("../session", () => ({ getGatewaySessionCredential: async () => "fixture-session" }));
import { dispatchBoardRequest } from "./dispatch";
import type { BoardActor, BoardSurface } from "./types";

const actor: BoardActor = {
  userId: "user-1",
  tenantId: "tenant-1",
  workspaceId: "workspace-1",
  role: "member",
  profile: "member",
  via: "session",
  permissions: ["board.read"],
  policyVersion: "fixture",
  traceId: "trace-0001",
};
const grant = {
  id: "grant-1",
  clientId: "claude-desktop",
  host: "claude",
  scopes: ["spine:read"],
  decision: "granted",
  createdAt: "2026-11-01T00:00:00.000Z",
  expiresAt: null,
  revokedAt: null,
  effective: true,
  currentDecisionId: "grant-1",
  currentClientEffective: true,
};
const evidence = (records: unknown[], scope = { tenantId: "tenant-1", workspaceId: "workspace-1", principalId: "user-1" }) => ({
  version: "access-grants.v1",
  kind: "continuity_consent",
  appliesTo: "organization",
  scope,
  observedAt: "2026-11-12T00:00:00.000Z",
  records,
  truncated: false,
});
const read = async () =>
  (await dispatchBoardRequest(new Request("https://console.fixture/api/v1/board/surfaces/hosts"), ["surfaces", "hosts"]))
    .body as { data: BoardSurface };

beforeEach(() => {
  resolveBoardActor.mockResolvedValue(actor);
  vi.stubEnv("IW_GATEWAY_URL", "https://gateway.fixture");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it("reads host clients from the consent ledger with the platform access contract headers", async () => {
  const fetcher = vi.fn().mockResolvedValue(Response.json(evidence([
    grant,
    { ...grant, id: "grant-2", clientId: "chatgpt", host: null, decision: "revoked", effective: false, revokedAt: "2026-11-05T00:00:00.000Z" },
    { ...grant, id: "grant-3", clientId: "grok", host: "grok", effective: false, expiresAt: "2026-11-02T00:00:00.000Z" },
  ])));
  vi.stubGlobal("fetch", fetcher);
  const { data } = await read();
  const [url, init] = fetcher.mock.calls[0] as [string, RequestInit];
  expect(url).toBe("https://gateway.fixture/api/v1/access/grants");
  const headers = init.headers as Record<string, string>;
  expect(headers["x-expected-workspace-id"]).toBe("workspace-1");
  expect(headers["x-correlation-id"]).toBe("trace-0001");
  expect(headers["x-tenant-id"]).toBe("tenant-1");
  expect(data.state).toBe("ready");
  expect(data.rows?.map((row) => [row.cells.host, row.cells.client, row.cells.status, row.tone])).toEqual([
    ["claude", "claude-desktop", "active", "success"],
    ["chatgpt", "chatgpt", "revoked", "danger"],
    ["grok", "grok", "expired", "warning"],
  ]);
});

it("reports an empty ledger as empty, not as unavailable", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json(evidence([]))));
  const { data } = await read();
  expect(data.state).toBe("empty");
  expect(data.rows ?? []).toEqual([]);
});

const hostEstate = (hosts: unknown[]) => ({
  hosts,
  observed_at: "2026-12-01T00:00:00.000Z",
});

it("reads host setup receipts separately from consent grants after OAuth consent", async () => {
  const fetcher = vi.fn().mockImplementation((url: string) => {
    if (String(url).endsWith("/api/v1/access/grants")) return Promise.resolve(Response.json(evidence([grant])));
    if (String(url).endsWith("/api/v1/integrations/host-estate")) {
      return Promise.resolve(Response.json(hostEstate([
        {
          id: "claude", kind: "desktop", state: "reported", attestation: "oauth_exchange",
          report_id: "rep_oauth_1", reported_at: "2026-12-01T10:00:00.000Z",
          summary: { mcp_servers: 1, capabilities: 3 }, models: [],
        },
        { id: "cursor", kind: "ide", state: "not_reported" },
      ])));
    }
    return Promise.reject(new Error(`unexpected fetch ${url}`));
  });
  vi.stubGlobal("fetch", fetcher);
  const { data } = await read();
  expect(fetcher.mock.calls.map(([url]) => String(url))).toEqual([
    "https://gateway.fixture/api/v1/access/grants",
    "https://gateway.fixture/api/v1/integrations/host-estate",
  ]);
  expect(data.state).toBe("ready");
  expect(data.rows?.map((row) => [row.id, row.cells.host, row.cells.evidence, row.cells.status, row.tone])).toEqual([
    ["grant:grant-1", "claude", "Consent grant", "active", "success"],
    ["setup:claude", "claude", "OAuth setup receipt", "authorized", "success"],
  ]);
  expect(data.facts?.map((fact) => [fact.label, fact.value])).toEqual([
    ["Authorization", "1 active consent grant"],
    ["Host setup", "1 host recorded setup"],
    ["Tools · claude", "1 mcp servers · 3 capabilities (host-reported, reported 2026-12-01T10:00:00.000Z)"],
  ]);
});

it("confirms consent from the setup receipt when the consent ledger is empty", async () => {
  vi.stubGlobal("fetch", vi.fn().mockImplementation((url: string) => {
    if (String(url).endsWith("/api/v1/access/grants")) return Promise.resolve(Response.json(evidence([])));
    return Promise.resolve(Response.json(hostEstate([
      {
        id: "claude", kind: "desktop", state: "reported", attestation: "oauth_exchange",
        report_id: "rep_oauth_1", reported_at: "2026-12-01T10:00:00.000Z",
        summary: { mcp_servers: 1, capabilities: 1 }, models: [{ model_id: "m1" }],
      },
    ])));
  }));
  const { data } = await read();
  expect(data.state).toBe("ready");
  expect(data.rows?.map((row) => [row.cells.host, row.cells.evidence, row.cells.status])).toEqual([
    ["claude", "OAuth setup receipt", "authorized"],
  ]);
  expect(data.facts?.some((fact) => fact.label === "Observed models · claude" && fact.value === "1")).toBe(true);
});

it("keeps the consent ledger authoritative when the setup receipt cannot be read", async () => {
  vi.stubGlobal("fetch", vi.fn().mockImplementation((url: string) => {
    if (String(url).endsWith("/api/v1/access/grants")) return Promise.resolve(Response.json(evidence([grant])));
    return Promise.resolve(Response.json({ error: "unavailable" }, { status: 503 }));
  }));
  const { data } = await read();
  expect(data.state).toBe("ready");
  expect(data.rows?.map((row) => row.cells.host)).toEqual(["claude"]);
  expect(data.facts?.find((fact) => fact.label === "Host setup")?.value).toBe("Host setup receipts could not be read.");
});

it("refuses evidence for another person, tenant or workspace", async () => {
  for (const scope of [
    { tenantId: "tenant-1", workspaceId: "workspace-1", principalId: "someone-else" },
    { tenantId: "tenant-2", workspaceId: "workspace-1", principalId: "user-1" },
    { tenantId: "tenant-1", workspaceId: "workspace-2", principalId: "user-1" },
  ]) {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json(evidence([grant], scope))));
    const { data } = await read();
    expect(data.state).toBe("unavailable");
    expect(data.rows ?? []).toEqual([]);
  }
});

it("reports a Gateway refusal as denied", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ error: "workspace_changed" }, { status: 403 })));
  expect((await read()).data.state).toBe("denied");
});
