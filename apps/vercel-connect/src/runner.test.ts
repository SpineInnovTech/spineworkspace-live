import { describe, expect, it } from "vitest";
import type { ConnectJob } from "@spineworkspace/contracts";
import { GitHubInstallationError, type GitHubInstallationPage } from "@spineworkspace/connectors/github-installation";
import { runConnectSweep, type RunnerDeps } from "./runner";

const PROVIDER_TOKEN = "fixture-provider-token";
const SERVICE_TOKEN = "service.oidc.token";
const JOB: ConnectJob = {
  installationRef: "11111111-1111-4111-8111-111111111111", tenantId: "tenant-a", workspaceId: "workspace-a",
  providerKey: "github", connectorUid: "github/example", installationId: "424242", version: 3,
  leaseId: "22222222-2222-4222-8222-222222222222", leaseUntil: "2026-11-12T10:04:00.000Z",
  pending: [{ entityType: "repository", cursor: null }, { entityType: "task", cursor: "rp:1:ri:0:p:2" }],
};
const record = (sourceId: string, entityType = "repository") => ({
  entityType, sourceId, name: `n-${sourceId}`, observedAt: "2026-11-11T08:00:00.000Z", data: { secretish: "content" },
}) as GitHubInstallationPage["records"][number];

function harness(options: {
  pages?: Record<string, GitHubInstallationPage | Error | Array<GitHubInstallationPage | Error>>;
  gatewayStatus?: (path: string, body: Record<string, unknown>) => { status: number; body: unknown } | undefined;
  installationId?: string;
  budgetMs?: number;
  clockStep?: number;
} = {}) {
  const gatewayCalls: Array<{ path: string; body: Record<string, unknown>; authorization: string | null }> = [];
  const pageCalls: Array<{ entityType: string; cursor: string | null; token: string }> = [];
  let tokensMinted = 0;
  let forgotten = 0;
  let clock = 0;
  const fetchImpl = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(input));
    const body = JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>;
    const path = url.pathname.replace("/internal/connect", "");
    gatewayCalls.push({ path, body, authorization: new Headers(init?.headers).get("authorization") });
    const override = options.gatewayStatus?.(path, body);
    if (override) return Response.json(override.body, { status: override.status });
    if (path === "/jobs/claim") return Response.json({ jobs: [JOB] });
    if (path.endsWith("/intake")) return Response.json({ accepted: (body.records as unknown[]).length, leaseUntil: "x" });
    if (path.endsWith("/complete")) return Response.json({ status: body.outcome });
    return Response.json({ error: "not_found" }, { status: 404 });
  }) as typeof fetch;
  const queues = new Map<string, Array<GitHubInstallationPage | Error>>();
  for (const [key, value] of Object.entries(options.pages ?? {})) queues.set(key, Array.isArray(value) ? [...value] : [value]);
  const deps: RunnerDeps = {
    gateway: new URL("https://gateway.example.test/"),
    serviceToken: async () => SERVICE_TOKEN,
    providerToken: async () => {
      tokensMinted += 1;
      return { token: `${PROVIDER_TOKEN}-${tokensMinted}`, installationId: options.installationId ?? "424242" };
    },
    forgetProviderToken: () => { forgotten += 1; },
    readPage: async ({ token, entityType, cursor }) => {
      pageCalls.push({ entityType, cursor, token });
      const queue = queues.get(`${entityType}:${cursor}`);
      const next = queue?.length && queue.length > 1 ? queue.shift() : queue?.[0];
      if (!next) throw new Error(`unexpected page ${entityType}:${cursor}`);
      if (next instanceof Error) throw next;
      return next;
    },
    fetch: fetchImpl,
    now: () => { clock += options.clockStep ?? 1; return clock; },
    budgetMs: options.budgetMs ?? 1_000_000,
  };
  return { deps, gatewayCalls, pageCalls, minted: () => tokensMinted, forgotten: () => forgotten };
}

describe("connect runner", () => {
  it("sweeps pending entity types page by page and completes", async () => {
    const h = harness({ pages: {
      "repository:null": { records: [record("1"), record("2")], nextCursor: "p:2", accountLogin: "example-org" },
      "repository:p:2": { records: [record("3")], nextCursor: null, accountLogin: "example-org" },
      "task:rp:1:ri:0:p:2": { records: [record("9", "task")], nextCursor: null, accountLogin: "example-org" },
    } });
    const summary = await runConnectSweep(h.deps);
    expect(summary.jobs).toEqual([{ installationRef: JOB.installationRef, outcome: "completed", pages: 3, records: 4 }]);
    expect(h.gatewayCalls.map((call) => call.path)).toEqual([
      "/jobs/claim",
      `/jobs/${JOB.installationRef}/intake`, `/jobs/${JOB.installationRef}/intake`, `/jobs/${JOB.installationRef}/intake`,
      `/jobs/${JOB.installationRef}/complete`,
    ]);
    expect(h.gatewayCalls[1].body).toMatchObject({ leaseId: JOB.leaseId, version: 3, entityType: "repository", cursor: null, nextCursor: "p:2", accountLogin: "example-org" });
    expect(h.gatewayCalls[2].body).toMatchObject({ cursor: "p:2", nextCursor: null });
    expect(h.gatewayCalls[3].body).toMatchObject({ entityType: "task", cursor: "rp:1:ri:0:p:2", nextCursor: null });
    expect(h.gatewayCalls[4].body).toEqual({ leaseId: JOB.leaseId, version: 3, outcome: "completed" });
    expect(h.gatewayCalls.every((call) => call.authorization === `Bearer ${SERVICE_TOKEN}`)).toBe(true);
    // Provider tokens go only to the provider; never to the Gateway or the summary.
    const outbound = JSON.stringify(h.gatewayCalls);
    expect(outbound).not.toContain(PROVIDER_TOKEN);
    expect(JSON.stringify(summary)).not.toContain(PROVIDER_TOKEN);
    expect(JSON.stringify(summary)).not.toContain("secretish");
  });

  it("yields when its time budget is spent, leaving the position for the next run", async () => {
    const h = harness({ budgetMs: 5, clockStep: 3, pages: {
      "repository:null": { records: [record("1")], nextCursor: "p:2", accountLogin: null },
      "repository:p:2": { records: [record("2")], nextCursor: null, accountLogin: null },
    } });
    const summary = await runConnectSweep(h.deps);
    expect(summary.jobs[0]).toMatchObject({ outcome: "yielded", pages: 1 });
    expect(h.gatewayCalls.at(-1)).toMatchObject({ path: `/jobs/${JOB.installationRef}/complete`, body: { outcome: "yielded" } });
  });

  it("re-mints the provider token once on 401, then fails", async () => {
    const recovered = harness({ pages: {
      "repository:null": [new GitHubInstallationError("provider_unauthorized"), { records: [], nextCursor: null, accountLogin: null }],
      "task:rp:1:ri:0:p:2": { records: [], nextCursor: null, accountLogin: null },
    } });
    expect((await runConnectSweep(recovered.deps)).jobs[0].outcome).toBe("completed");
    expect(recovered.minted()).toBe(2);
    expect(recovered.forgotten()).toBe(1);
    expect(recovered.pageCalls[1].token).not.toBe(recovered.pageCalls[0].token);

    const revoked = harness({ pages: { "repository:null": new GitHubInstallationError("provider_unauthorized") } });
    const summary = await runConnectSweep(revoked.deps);
    expect(summary.jobs[0]).toMatchObject({ outcome: "failed", code: "provider_unauthorized" });
    expect(revoked.gatewayCalls.at(-1)?.body).toEqual({ leaseId: JOB.leaseId, version: 3, outcome: "failed", errorCode: "provider_unauthorized" });
  });

  it("treats rate limits as a yield and other provider errors as failures", async () => {
    const limited = harness({ pages: { "repository:null": new GitHubInstallationError("provider_rate_limited", 60) } });
    expect((await runConnectSweep(limited.deps)).jobs[0]).toMatchObject({ outcome: "yielded", code: "provider_rate_limited" });
    expect(limited.gatewayCalls.at(-1)?.body).toEqual({ leaseId: JOB.leaseId, version: 3, outcome: "yielded" });
    const broken = harness({ pages: { "repository:null": new GitHubInstallationError("provider_unavailable") } });
    expect((await runConnectSweep(broken.deps)).jobs[0]).toMatchObject({ outcome: "failed", code: "provider_unavailable" });
    const unknown = harness({ pages: { "repository:null": new Error("boom with detail") } });
    const summary = await runConnectSweep(unknown.deps);
    expect(summary.jobs[0]).toMatchObject({ outcome: "failed", code: "runner_error" });
    expect(JSON.stringify(summary)).not.toContain("boom with detail");
  });

  it("refuses a token issued for another installation before reading anything", async () => {
    const h = harness({ installationId: "999999" });
    const summary = await runConnectSweep(h.deps);
    expect(summary.jobs[0]).toMatchObject({ outcome: "failed", code: "installation_mismatch", pages: 0 });
    expect(h.pageCalls).toHaveLength(0);
    expect(h.forgotten()).toBe(1);
  });

  it("abandons a job whose authority changed, without completing it", async () => {
    const h = harness({
      pages: { "repository:null": { records: [record("1")], nextCursor: "p:2", accountLogin: null } },
      gatewayStatus: (path) => path.endsWith("/intake") ? { status: 409, body: { error: "binding_version_changed" } } : undefined,
    });
    const summary = await runConnectSweep(h.deps);
    expect(summary.jobs[0]).toMatchObject({ outcome: "abandoned", code: "binding_version_changed", pages: 0 });
    expect(h.gatewayCalls.some((call) => call.path.endsWith("/complete"))).toBe(false);
  });

  it("surfaces a claim refusal to the caller", async () => {
    const h = harness({ gatewayStatus: (path) => path === "/jobs/claim" ? { status: 401, body: { error: "service_identity_invalid" } } : undefined });
    await expect(runConnectSweep(h.deps)).rejects.toMatchObject({ code: "service_identity_invalid" });
  });
});
