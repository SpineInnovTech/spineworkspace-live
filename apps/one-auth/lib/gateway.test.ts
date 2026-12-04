import { describe, expect, it, vi } from "vitest";

import { GatewayError, resolveActor } from "./gateway";

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

describe("gateway actor resolution", () => {
  it("asks the gateway with the credential and returns the actor", async () => {
    const calls: Request[] = [];
    const actor = await resolveActor("tok_1", {
      gatewayOrigin: "https://gateway.test.spineworkspace.com",
      fetchImpl: (async (input: RequestInfo | URL, init?: RequestInit) => {
        calls.push(new Request(input as string, init));
        return json({ actor_id: "u1", actor_type: "human", tenant_id: "t1", workspace_id: "ws1", roles: ["lead"] });
      }) as typeof fetch,
    });
    expect(actor).toMatchObject({ actor_id: "u1", tenant_id: "t1", roles: ["lead"] });
    expect(calls[0].url).toBe("https://gateway.test.spineworkspace.com/api/v1/workbench/actor");
    expect(calls[0].headers.get("authorization")).toBe("Bearer tok_1");
  });

  it("treats 401 and 403 as a rejected credential", async () => {
    for (const status of [401, 403]) {
      await expect(
        resolveActor("tok", { fetchImpl: (async () => json({}, status)) as typeof fetch }),
      ).rejects.toBeInstanceOf(GatewayError);
    }
  });

  it("refuses a 200 response that carries no actor", async () => {
    await expect(resolveActor("tok", { fetchImpl: (async () => json({})) as typeof fetch })).rejects.toThrow(/no actor/);
  });

  it("never puts the credential in the error", async () => {
    try {
      await resolveActor("super-secret-token", { fetchImpl: (async () => json({}, 401)) as typeof fetch });
    } catch (error) {
      expect(String((error as Error).message)).not.toContain("super-secret-token");
    }
  });
});
