import { afterEach, describe, expect, it, vi } from "vitest";
import { executeAgentTask } from "./agent-execution-service";

afterEach(() => vi.unstubAllGlobals());

const request = {
  agentId: "sales-twin",
  tenantId: "session",
  domain: "sales",
  prompt: "Review the current work",
};

describe("agent execution rejection", () => {
  it("preserves the server's activation blockers", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        Response.json(
          {
            error: "agent_not_available",
            availability: {
              available: false,
              reasons: ["Business Context is partial.", "Awaiting signals: 0/1."],
            },
          },
          { status: 409 }
        )
      )
    );
    const response = await executeAgentTask(request);
    expect(response.result.status).toBe("blocked");
    expect(response.availability).toEqual({
      available: false,
      reasons: ["Business Context is partial.", "Awaiting signals: 0/1."],
    });
  });

  it("uses the authentication error when no readiness reasons are available", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(Response.json({ error: "principal_unresolved" }, { status: 401 }))
    );
    const response = await executeAgentTask({ ...request, dryRun: true });
    expect(response.result.status).toBe("blocked");
    expect(response.availability).toEqual({ available: false, reasons: ["principal_unresolved"] });
  });

  it("ignores malformed readiness reasons instead of displaying an object", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        Response.json(
          {
            error: "agent_not_available",
            availability: { reasons: [null, { message: "not a reason" }] },
          },
          { status: 409 }
        )
      )
    );
    expect((await executeAgentTask(request)).availability.reasons).toEqual(["agent_not_available"]);
  });
});
