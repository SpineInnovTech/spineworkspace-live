import { beforeEach, describe, expect, it, vi } from "vitest";

const gateway = vi.hoisted(() => ({ fetch: vi.fn(), resolve: vi.fn() }));
vi.mock("@/lib/server/gateway-transport", () => ({
  configuredGatewayOrigin: () => "https://gateway.example.test",
  resolveGatewayFetcher: gateway.resolve,
}));

import { submitWorkCompletionToPipeline, WorkCompletionNotConfirmedError } from "./authority-store";

const input = {
  tenantId: "tnt_1",
  workId: "work-1",
  executionId: "exec-1",
  outcomeRefs: ["execution:exec-1", "https://github.com/acme/repo/issues/1#issuecomment-2"],
  sourceSignalId: "sig-1",
};

describe("work completion goes through Pipeline", () => {
  beforeEach(() => {
    gateway.fetch.mockReset();
    gateway.resolve.mockReset();
    gateway.resolve.mockResolvedValue(gateway.fetch);
    process.env.IW_GATEWAY_URL = "https://gateway.example.test";
  });

  it("submits the outcome to Pipeline's verify step", async () => {
    gateway.fetch.mockResolvedValue(Response.json({ success: true, completion: "completed" }));
    await submitWorkCompletionToPipeline(input);
    const [url, init] = gateway.fetch.mock.calls[0];
    expect(url).toBe("https://gateway.example.test/api/v1/pipeline/v1/spine/work/verify");
    expect(init.method).toBe("POST");
    expect(init.headers["x-tenant-id"]).toBe("tnt_1");
    expect(JSON.parse(init.body)).toEqual({
      work_id: "work-1",
      execution_id: "exec-1",
      outcome_refs: input.outcomeRefs,
      source_signal_id: "sig-1",
    });
  });

  it("keeps the execution pending when Hermes' outcome is not promoted yet", async () => {
    gateway.fetch.mockResolvedValue(Response.json({ error: "outcome_not_promoted" }, { status: 409 }));
    const failure = await submitWorkCompletionToPipeline(input).catch((error) => error);
    expect(failure).toBeInstanceOf(WorkCompletionNotConfirmedError);
    expect(failure.code).toBe("outcome_not_promoted");
  });

  it("treats an unreadable Pipeline failure as unconfirmed", async () => {
    gateway.fetch.mockResolvedValue(new Response("bad gateway", { status: 502 }));
    const failure = await submitWorkCompletionToPipeline(input).catch((error) => error);
    expect(failure).toBeInstanceOf(WorkCompletionNotConfirmedError);
    expect(failure.code).toBe("pipeline_http_502");
  });
});
