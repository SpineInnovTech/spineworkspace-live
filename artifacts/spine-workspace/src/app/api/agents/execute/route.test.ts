import { beforeEach, describe, expect, it, vi } from "vitest";

const { bearer, verifyWork, loadContext } = vi.hoisted(() => ({
  bearer: vi.fn(),
  verifyWork: vi.fn(async () => ({ ok: true, tenantId: "tnt_test" })),
  loadContext: vi.fn(),
}));

vi.mock("@/lib/session", () => ({ bearerFromRequestHeaders: bearer }));
vi.mock("@/lib/trace", () => ({ getCorrelationId: () => "corr-agent-test" }));
vi.mock("@/lib/spine/fetch-business-context", () => ({ fetchBusinessContext: loadContext }));
vi.mock("@/lib/spine/create-canonical-work-record", () => ({
  createCanonicalWorkRecord: vi.fn(async () => ({
    ok: true,
    work_id: "work-agent-test",
    tenant_id: "tnt_test",
    status: "todo",
  })),
}));
vi.mock("@/lib/gateway/session-principal", () => ({
  resolveSessionPrincipal: vi.fn(async () => ({ tenantId: "tnt_test", userId: "usr_test" })),
}));
vi.mock("@/lib/agents/agent-memory-candidate-stage", () => ({
  stageAgentMemoryCandidate: vi.fn(async () => ({ ok: true, memoryId: "mem-test" })),
}));
vi.mock("@/lib/agents/agent-staging-authority", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/agents/agent-staging-authority")>();
  return {
    ...actual,
    verifyWorkIdForTenant: verifyWork,
  };
});
vi.mock("@/lib/agents/agent-durable-gateway", () => ({
  buildDurableObjectAnchors: vi.fn(() => ({
    tenantBrainNamespace: "TENANT_BRAIN",
    tenantBrainInstanceKey: "tnt_test",
    twinAgentNamespace: "TWIN_AGENT",
    twinAgentInstanceKey: "tnt_test_usr_test",
    participationId: "corr-agent-test",
  })),
  registerAgentParticipationInBrain: vi.fn(async () => ({
    ok: true,
    status: 200,
    body: { id: "part-1" },
  })),
  registerExecutionInBrain: vi.fn(async () => ({ ok: true, status: 200 })),
  registerApprovalInBrain: vi.fn(async () => ({ ok: true, status: 200, approvalId: "appr-1" })),
}));

import { POST } from "./route";
import { createCanonicalWorkRecord } from "@/lib/spine/create-canonical-work-record";
import { registerAgentParticipationInBrain } from "@/lib/agents/agent-durable-gateway";
import { resolveSessionPrincipal } from "@/lib/gateway/session-principal";
import type { BusinessContextPayload } from "@/lib/spine/fetch-business-context";

const readyContext: BusinessContextPayload = {
  businessContext: { goals: [{ id: "goal-1" }], signals: [], evidence: [], work: [], kpis: [] },
  counts: { goals: 1, signals: 0, evidence: 0, work: 0, kpis: 0 },
  source: "spine", degraded: false, domain: null, note: "Live authorized context",
  read_planes: { goals: "edge", evidence: "edge", work: "canonical", signals: "canonical", kpis: "canonical" },
};

const fetchMock = vi.fn();
vi.stubGlobal("fetch", fetchMock);

function post(body: Record<string, unknown>) {
  return POST(
    new Request("https://app.test/api/agents/execute", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer tok" },
      body: JSON.stringify(body),
    }) as never
  );
}

describe("POST /api/agents/execute", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    bearer.mockReturnValue("Bearer tok");
    fetchMock.mockReset();
    fetchMock.mockResolvedValue(new Response("{}", { status: 404 }));
    loadContext.mockResolvedValue({
      status: "ok",
      body: readyContext,
    });
    vi.mocked(resolveSessionPrincipal).mockResolvedValue({
      tenantId: "tnt_test",
      userId: "usr_test",
    });
  });

  it("requires authentication", async () => {
    bearer.mockReturnValue(null);
    const res = await post({ agentId: "spine-twin", prompt: "test" });
    expect(res.status).toBe(401);
  });

  it("returns dry_run without claiming live execution", async () => {
    const res = await post({
      agentId: "triage-bot",
      prompt: "Classify signal",
      dryRun: true,
      tenantId: "tnt",
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.result.status).toBe("dry_run");
    expect(body.participation.resultKind).toBe("interpretation");
  });

  it("rejects agents not permitted on Work surface", async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({}), { status: 200 }));
    const res = await post({
      agentId: "adaptive-autotuner",
      prompt: "tune",
      domainId: "bizops",
      viewId: "dashboard",
      tenantId: "tnt",
    });
    expect(res.status).toBe(403);
  });

  it("verifies the session before loading context even for a dry run", async () => {
    vi.mocked(resolveSessionPrincipal).mockResolvedValueOnce(null);
    const res = await post({ agentId: "triage-bot", prompt: "Classify", dryRun: true });
    expect(res.status).toBe(401);
    expect(loadContext).not.toHaveBeenCalled();
    expect(createCanonicalWorkRecord).not.toHaveBeenCalled();
    expect(registerAgentParticipationInBrain).not.toHaveBeenCalled();
  });

  it("uses the verified actor instead of a client-supplied tenant id in previews", async () => {
    const res = await post({
      agentId: "triage-bot",
      prompt: "Classify",
      dryRun: true,
      tenantId: "foreign-tenant",
    });
    expect(res.status).toBe(200);
    expect((await res.json()).participation.actorId).toBe("usr_test");
    expect(loadContext).toHaveBeenCalledWith({ authorization: "Bearer tok", domain: undefined });
    expect(createCanonicalWorkRecord).not.toHaveBeenCalled();
    expect(registerAgentParticipationInBrain).not.toHaveBeenCalled();
  });

  it.each([null, { ...readyContext, degraded: true }, { goals: "invalid" }])(
    "blocks live dispatch before creating Work when context is unusable: %j",
    async (context) => {
      loadContext.mockResolvedValueOnce({ status: "ok", body: context });
      const res = await post({ agentId: "triage-bot", prompt: "Classify", dryRun: false });
      expect(res.status).toBe(409);
      const body = await res.json();
      expect(body.availability.available).toBe(false);
      expect(body.availability.reasons.length).toBeGreaterThan(0);
      expect(createCanonicalWorkRecord).not.toHaveBeenCalled();
      expect(registerAgentParticipationInBrain).not.toHaveBeenCalled();
    }
  );

  it.each([["bizops", "Operations"], ["account-success", "CustomerSuccess"], ["salesops", "Sales"]])(
    "loads the real context envelope for Work domain %s before authorized dispatch", async (domainId, expected) => {
      const res = await post({ agentId: "triage-bot", prompt: "Classify", dryRun: false, domainId, workId: "work-owned" });
      expect(res.status).toBe(200);
      expect(loadContext).toHaveBeenCalledWith({ authorization: "Bearer tok", domain: expected });
      expect(verifyWork).toHaveBeenCalledWith({ bearer: "Bearer tok", tenantId: "tnt_test", workId: "work-owned" });
      expect(registerAgentParticipationInBrain).toHaveBeenCalled();
    }
  );

  it("rejects non-boolean dryRun input rather than silently bypassing live gates", async () => {
    const res = await post({ agentId: "triage-bot", prompt: "Classify", dryRun: "false" });
    expect(res.status).toBe(400);
    expect(loadContext).not.toHaveBeenCalled();
  });

  it("requires canonical work when live dispatch cannot create work_id", async () => {
    vi.mocked(createCanonicalWorkRecord).mockResolvedValueOnce({
      ok: false,
      error: "pipeline_work_create_failed",
      status: 502,
    });

    const res = await post({
      agentId: "triage-bot",
      prompt: "Classify",
      dryRun: false,
      domainId: "bizops",
      viewId: "dashboard",
      tenantId: "tnt",
    });
    expect(res.status).toBe(503);
    const body = await res.json();
    expect(body.error).toBe("canonical_work_required");
  });

  it("authorizes work before TenantBrain registration", async () => {
    verifyWork.mockResolvedValueOnce({ ok: false, error: "foreign_work_rejected", status: 403 });

    const res = await post({
      agentId: "triage-bot",
      prompt: "Classify",
      dryRun: false,
      domainId: "bizops",
      viewId: "dashboard",
      tenantId: "tnt",
      workId: "work-foreign",
    });
    expect(res.status).toBe(403);
    expect(verifyWork).toHaveBeenCalled();
    expect(registerAgentParticipationInBrain).not.toHaveBeenCalled();
  });
});
