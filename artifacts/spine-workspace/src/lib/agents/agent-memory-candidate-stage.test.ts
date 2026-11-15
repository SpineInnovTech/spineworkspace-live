import { beforeEach, describe, expect, it, vi } from "vitest";

const fetchMock = vi.fn();
vi.stubGlobal("fetch", fetchMock);

import { stageAgentMemoryCandidate } from "./agent-memory-candidate-stage";

describe("stageAgentMemoryCandidate", () => {
  beforeEach(() => {
    fetchMock.mockReset();
    process.env.PIPELINE_SERVICE_SECRET = "secret";
  });

  it("writes staging org_memory via pipeline", async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ success: true }), { status: 200 }));

    const result = await stageAgentMemoryCandidate({
      tenantId: "t1",
      topic: "Renewal insight",
      content: "Interpretation only",
      requestedBy: "agent:spine-twin",
      requestReason: "test",
      lineageRef: "work-1",
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.memoryId).toBeTruthy();
    }
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/v1/memory/write"),
      expect.objectContaining({ method: "POST" })
    );
  });

  it("fails closed without pipeline secret", async () => {
    delete process.env.PIPELINE_SERVICE_SECRET;
    const result = await stageAgentMemoryCandidate({
      tenantId: "t1",
      topic: "x",
      content: "y",
      requestedBy: "agent:a",
      requestReason: "test",
    });
    expect(result.ok).toBe(false);
  });
});
