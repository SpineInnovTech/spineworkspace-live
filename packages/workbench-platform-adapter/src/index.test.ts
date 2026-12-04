import { describe, expect, it, vi } from "vitest";

import {
  ContractUnavailableError,
  createWorkbenchSession,
  readProjection,
  submitAction,
  type AdapterOptions,
} from "./index";

const options = (fetchImpl: typeof fetch): AdapterOptions => ({
  baseUrl: "https://gateway.test",
  headers: () => ({ cookie: "iw_session=test" }),
  fetchImpl,
});

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

describe("workbench platform adapter", () => {
  it("resolves an actor from the Platform, not from a local session", async () => {
    const fetchImpl = vi.fn(async () =>
      json(200, { user_id: "u1", tenant_id: "t1", workspace_id: "w1", role: "member" })
    ) as unknown as typeof fetch;
    const result = await createWorkbenchSession(options(fetchImpl));
    expect(result).toEqual({
      state: "ready",
      actor: { userId: "u1", tenantId: "t1", workspaceId: "w1", role: "member" },
    });
    expect(String((fetchImpl as unknown as { mock: { calls: unknown[][] } }).mock.calls[0][0])).toContain(
      "/api/v1/workbench/actor"
    );
  });

  it("reports unauthenticated rather than inventing an identity on 401", async () => {
    const fetchImpl = vi.fn(async () => json(401, { error: "unauthorized" })) as unknown as typeof fetch;
    expect(await createWorkbenchSession(options(fetchImpl))).toEqual({ state: "unauthenticated" });
  });

  it("refuses to build an actor from an incomplete payload", async () => {
    const fetchImpl = vi.fn(async () => json(200, { role: "member" })) as unknown as typeof fetch;
    const result = await createWorkbenchSession(options(fetchImpl));
    expect(result.state).toBe("unavailable");
  });

  it("reads a projection, and states the contract when it is missing", async () => {
    const ready = vi.fn(async () => json(200, { accounts: [] })) as unknown as typeof fetch;
    expect(await readProjection("spineworkspace", options(ready))).toEqual({
      state: "ready",
      data: { accounts: [] },
    });
    const missing = vi.fn(async () => json(404, {})) as unknown as typeof fetch;
    const result = await readProjection("spineworkspace", options(missing));
    expect(result.state).toBe("unavailable");
  });

  it("throws instead of writing locally when governance is unavailable", async () => {
    const missing = vi.fn(async () => json(404, {})) as unknown as typeof fetch;
    await expect(
      submitAction({ capability: "crm.renewal.update", target: "acc_1", reason: "test" }, options(missing))
    ).rejects.toBeInstanceOf(ContractUnavailableError);
  });

  it("returns the proposal id when governance accepts the intent", async () => {
    const ok = vi.fn(async () => json(202, { proposal_id: "prop_9" })) as unknown as typeof fetch;
    await expect(
      submitAction({ capability: "crm.renewal.update", target: "acc_1", reason: "test" }, options(ok))
    ).resolves.toEqual({ state: "accepted", proposalId: "prop_9" });
  });
});
