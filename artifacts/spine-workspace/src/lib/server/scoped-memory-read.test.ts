import { afterEach, describe, expect, it, vi } from "vitest";
import { readScopedMemory } from "./scoped-memory-read";

vi.mock("./gateway-transport", () => ({
  GATEWAY_BINDING_ORIGIN: "https://gateway.internal",
  resolveGatewayFetcher: async () => fetch,
}));
const actor = { actorId: "human-a", tenantId: "tenant-a" };
afterEach(() => vi.unstubAllGlobals());
describe("memory read audience adapter", () => {
  it.each([
    { scope: "team" },
    { scope: "agent" },
    { scope: "user", scopeId: "human-b" },
    { scope: "org", scopeId: "tenant-b" },
  ])("refuses unproven audiences before transport: %j", async (payload) => {
    const network = vi.fn();
    vi.stubGlobal("fetch", network);
    expect((await readScopedMemory(payload, actor, "Bearer user-session", "trace")).status).toBe(
      403
    );
    expect(network).not.toHaveBeenCalled();
  });
  it("does not relabel organizational facts as personal favorites", async () => {
    const network = vi.fn(async () =>
      Response.json({
        memory: [{ id: "org-1", memoryScope: "org", category: "favorite", summary: "shared" }],
      })
    );
    vi.stubGlobal("fetch", network);
    const response = await readScopedMemory(
      { scope: "user", category: "favorite" },
      actor,
      "Bearer user-session",
      "trace"
    );
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: "memory_scope_mismatch" });
    expect(network).toHaveBeenCalledOnce();
  });
  it("maps source content without inventing missing fields", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json({
          memory: [
            {
              id: "private-1",
              memoryScope: "personal",
              category: "favorite",
              summary: '{"name":"Saved account","type":"account"}',
              occurredAt: "2026-11-01",
            },
          ],
        })
      )
    );
    const response = await readScopedMemory(
      { scope: "user", category: "favorite" },
      actor,
      "Bearer user-session",
      "trace"
    );
    expect(await response.json()).toEqual({
      memory: {
        scope: "user",
        scopeId: "human-a",
        entries: [
          {
            id: "private-1",
            key: "favorite:private-1",
            value: { name: "Saved account", type: "account" },
            category: "favorite",
            timestamp: "2026-11-01",
            source: "continuity:personal",
          },
        ],
      },
    });
  });
  it.each([401, 403, 503])(
    "preserves backend failure %s without returning an empty list or using a fallback",
    async (status) => {
      const network = vi.fn(async () => new Response(null, { status }));
      vi.stubGlobal("fetch", network);
      expect(
        (await readScopedMemory({ scope: "org" }, actor, "Bearer user-session", "trace")).status
      ).toBe(status);
      expect(network).toHaveBeenCalledOnce();
    }
  );
});
