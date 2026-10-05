import { beforeEach, describe, expect, it, vi } from "vitest";

const { bearer, verifyWork } = vi.hoisted(() => ({
  bearer: vi.fn(),
  verifyWork: vi.fn(async () => ({ ok: true, tenantId: "tnt_test" })),
}));

vi.mock("@/lib/session", () => ({ bearerFromRequestHeaders: bearer }));
vi.mock("@/lib/trace", () => ({ getCorrelationId: () => "corr-agent-test" }));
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
    bearer.mockReturnValue("Bearer tok");
    fetchMock.mockReset();
    verifyWork.mockClear();
  });

  it("requires authentication", async () => {
    bearer.mockReturnValue(null);
    const res = await post({ agentId: "spine-twin", prompt: "test" });
    expect(res.status).toBe(401);
  });

  it("returns dry_run without claiming live execution", async () => {
    fetchMock.mockImplementation(async (url: string) => {
      if (String(url).includes("/api/spine/business-context")) {
        return new Response(JSON.stringify({ goals: [{}], signals: [], degraded: false }), {
          status: 200,
        });
      }
      return new Response("{}", { status: 404 });
    });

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

  it("requires canonical work when live dispatch cannot create work_id", async () => {
    vi.mocked(createCanonicalWorkRecord).mockResolvedValueOnce({
      ok: false,
      error: "pipeline_work_create_failed",
      status: 502,
    });
    fetchMock.mockImplementation(async (url: string) => {
      if (String(url).includes("/api/spine/business-context")) {
        return new Response(JSON.stringify({ goals: [{}], signals: [], degraded: false }), {
          status: 200,
        });
      }
      return new Response("{}", { status: 404 });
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
    fetchMock.mockImplementation(async (url: string) => {
      if (String(url).includes("/api/spine/business-context")) {
        return new Response(JSON.stringify({ goals: [{}], signals: [], degraded: false }), {
          status: 200,
        });
      }
      return new Response("{}", { status: 404 });
    });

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
