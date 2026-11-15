import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/capability/actor", () => ({
  resolveCapabilityActor: vi.fn(async () => ({
    actorId: "usr_1",
    actorType: "human" as const,
    tenantId: "tnt_1",
    workspaceId: "ws_1",
    roles: ["member"],
    permissions: ["spine:store:propose", "work:read"],
  })),
}));

vi.mock("@/lib/session", () => ({
  bearerFromRequestHeaders: () => "Bearer tok",
}));

vi.mock("@/lib/agents/agent-staging-authority", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/agents/agent-staging-authority")>();
  return {
    ...actual,
    assertNoForeignEvidenceRefs: vi.fn(() => ({ ok: true })),
    verifyWorkIdForTenant: vi.fn(async () => ({ ok: false, error: "foreign_work_rejected", status: 403 })),
    verifyParticipationForSession: vi.fn(),
  };
});

vi.mock("@/lib/agents/agent-memory-candidate-stage", () => ({
  stageAgentMemoryCandidate: vi.fn(async () => ({ ok: true, memoryId: "mem-1" })),
}));

import { POST } from "./route";
import { stageAgentMemoryCandidate } from "@/lib/agents/agent-memory-candidate-stage";
import { verifyWorkIdForTenant } from "@/lib/agents/agent-staging-authority";

describe("POST /api/memory-promotion/stage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects foreign work_id for session tenant", async () => {
    const res = await POST(
      new Request("https://app.test/api/memory-promotion/stage", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer tok" },
        body: JSON.stringify({
          topic: "Insight",
          content: "Body",
          work_id: "work-foreign",
        }),
      }) as never
    );
    expect(res.status).toBe(403);
    const body = await res.json();
    expect(body.error).toBe("foreign_work_rejected");
  });

  it("ignores forged outcome_status for verified staging metadata", async () => {
    vi.mocked(verifyWorkIdForTenant).mockResolvedValueOnce({ ok: true, tenantId: "tnt_1" });

    const res = await POST(
      new Request("https://app.test/api/memory-promotion/stage", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer tok" },
        body: JSON.stringify({
          topic: "Insight",
          content: "Body",
          work_id: "work-1",
          outcome_status: "succeeded",
        }),
      }) as never
    );
    expect(res.status).toBe(200);
    expect(stageAgentMemoryCandidate).toHaveBeenCalledWith(
      expect.objectContaining({
        outcomeStatus: "partial",
        metadata: expect.objectContaining({
          user_asserted_outcome_status: "succeeded",
          outcome_verified: false,
        }),
      })
    );
  });
});
