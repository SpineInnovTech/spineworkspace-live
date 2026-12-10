/**
 * Can the Gateway's real request handler be exercised locally?
 *
 * Layer 3 of the acceptance model is HTTP dispatch through the actual handlers. The assumption was that this needs a live Worker. The
 * Gateway's vitest config already aliases `cloudflare:workers` to a stub, so the question is narrower: does the default export import
 * cleanly under Node, and does it expose a callable `fetch`?
 *
 * This probe answers only that. It is a feasibility check, not a security test — a fetch that returns anything proves nothing about
 * authorization. If it holds, the route-security matrix can drive real requests instead of mocking the layer above them.
 */
import { describe, expect, it } from "vitest";

describe("Gateway request handler is reachable under the local harness", () => {
  it("imports the default export with a callable fetch", async () => {
    const module = await import("./index");
    const worker = module.default as unknown as { fetch?: unknown };
    expect(worker, "index.ts must default-export the Worker").toBeTruthy();
    expect(typeof worker.fetch, "the Worker must expose fetch").toBe("function");
  });
});
