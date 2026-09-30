/**
 * SpineWorkspace Connector (Consolidated Router) - Test Suite
 *
 * Tests for health check and route dispatching to the LOADER, MCP, and
 * STORE service bindings. The connector is Wave-1 decoupled: it never
 * imports sibling worker source in-process, so routing is asserted only
 * through the env service bindings.
 */

import { vi, describe, it, expect } from "vitest";

import connector from "./index";

const ctx: ExecutionContext = { waitUntil: vi.fn(), passThroughOnException: vi.fn() } as any;

function createEnv() {
  return {
    LOADER: { fetch: vi.fn(() => new Response("loader ok")) },
    MCP: { fetch: vi.fn(() => new Response("mcp ok")) },
    STORE: { fetch: vi.fn(() => new Response("store ok")) },
  } as any;
}

// ======================================================================// TESTS
// ======================================================================
describe("Connector (Consolidated Router)", () => {
  it("should return health check with all 3 components", async () => {
    const req = new Request("http://connector/health");
    const res = await connector.fetch(req, createEnv(), ctx);
    const body = (await res.json()) as any;

    expect(res.status).toBe(200);
    expect(body.status).toBe("ok");
    expect(body.service).toBe("connector");
    expect(body.components).toEqual(["loader", "mcp-connector", "store"]);
  });

  it("should route /mcp/* to the MCP service binding", async () => {
    const env = createEnv();
    const req = new Request("http://connector/mcp/tools");
    await connector.fetch(req, env, ctx);
    expect(env.MCP.fetch).toHaveBeenCalled();
  });

  it("should route /tools/* to the MCP service binding", async () => {
    const env = createEnv();
    const req = new Request("http://connector/tools/list");
    await connector.fetch(req, env, ctx);
    expect(env.MCP.fetch).toHaveBeenCalled();
  });

  it("should route /files/* to the STORE service binding", async () => {
    const env = createEnv();
    const req = new Request("http://connector/files/abc-123");
    await connector.fetch(req, env, ctx);
    expect(env.STORE.fetch).toHaveBeenCalled();
  });

  it("should route /upload/* to the STORE service binding", async () => {
    const env = createEnv();
    const req = new Request("http://connector/upload/file.pdf");
    await connector.fetch(req, env, ctx);
    expect(env.STORE.fetch).toHaveBeenCalled();
  });

  it("should route unknown paths to the LOADER service binding (default)", async () => {
    const env = createEnv();
    const req = new Request("http://connector/webhooks/hubspot");
    await connector.fetch(req, env, ctx);
    expect(env.LOADER.fetch).toHaveBeenCalled();
  });
});
