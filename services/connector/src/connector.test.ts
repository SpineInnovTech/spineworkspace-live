/**
 * IntegrateWise Connector (Consolidated Router) - Test Suite
 *
 * Tests for health check and route dispatching to
 * LOADER, MCP, and STORE service bindings.
 */

import { describe, it, expect, vi } from "vitest";
import connector from "./index";

const ctx: ExecutionContext = { waitUntil: vi.fn(), passThroughOnException: vi.fn() } as any;

function createEnv() {
  return {
    LOADER: { fetch: vi.fn(() => new Response("loader ok")) },
    MCP: { fetch: vi.fn(() => new Response("mcp ok")) },
    STORE: { fetch: vi.fn(() => new Response("store ok")) },
  } as any;
}

// =============================================================================
// TESTS
// =============================================================================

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

  it("should route /mcp/* to MCP connector", async () => {
    const env = createEnv();
    const req = new Request("http://connector/mcp/tools");
    await connector.fetch(req, env, ctx);
    expect(env.MCP.fetch).toHaveBeenCalled();
  });

  it("should route /tools/* to MCP connector", async () => {
    const env = createEnv();
    const req = new Request("http://connector/tools/list");
    await connector.fetch(req, env, ctx);
    expect(env.MCP.fetch).toHaveBeenCalled();
  });

  it("should route /files/* to store", async () => {
    const env = createEnv();
    const req = new Request("http://connector/files/abc-123");
    await connector.fetch(req, env, ctx);
    expect(env.STORE.fetch).toHaveBeenCalled();
  });

  it("should route /upload/* to store", async () => {
    const env = createEnv();
    const req = new Request("http://connector/upload/file.pdf");
    await connector.fetch(req, env, ctx);
    expect(env.STORE.fetch).toHaveBeenCalled();
  });

  it("should route unknown paths to loader (default)", async () => {
    const env = createEnv();
    const req = new Request("http://connector/webhooks/hubspot");
    await connector.fetch(req, env, ctx);
    expect(env.LOADER.fetch).toHaveBeenCalled();
  });
});
