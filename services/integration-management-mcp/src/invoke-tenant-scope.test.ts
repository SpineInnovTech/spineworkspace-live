import { describe, expect, it } from "vitest";
import { buildApp } from "./index";

/**
 * The MCP Pool authorizes an invocation against `context.tenantId`, then
 * forwards `args` unchanged. Every handler here scopes by `args.tenantId`, so
 * the two must never be allowed to disagree.
 */
describe("integration-management /invoke tenant scoping", () => {
  const app = buildApp({});

  const invoke = (body: unknown) =>
    app.request("/invoke", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

  it("rejects an invocation with no governed tenant", async () => {
    const res = await invoke({
      capability: "connectors.list",
      args: { tenantId: "tenant-b" },
    });

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "Missing 'context.tenantId'" });
  });

  it("ignores a spoofed args.tenantId and uses the governed context", async () => {
    const install = await invoke({
      capability: "connectors.install",
      args: { provider: "github", name: "spoofed", tenantId: "tenant-b" },
      context: { tenantId: "tenant-a" },
    });
    expect(install.status).toBe(200);

    // The connector must belong to the authorized tenant, not the spoofed one.
    const victim = await invoke({
      capability: "connectors.list",
      args: { tenantId: "tenant-a" },
      context: { tenantId: "tenant-b" },
    });
    expect(await victim.json()).toEqual({ result: [] });

    const owner = await invoke({
      capability: "connectors.list",
      args: {},
      context: { tenantId: "tenant-a" },
    });
    const body = (await owner.json()) as { result: Array<{ tenantId: string }> };
    expect(body.result.length).toBeGreaterThan(0);
    expect(body.result.every((c) => c.tenantId === "tenant-a")).toBe(true);
  });
});
