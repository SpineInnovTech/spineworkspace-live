import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchPipelineReview } from "./pipeline-review-transport";

vi.mock("@opennextjs/cloudflare", () => ({ getCloudflareContext: vi.fn(async () => { throw new Error("No Worker context"); }) }));
const key = Symbol.for("__cloudflare-context__");
const context = globalThis as Record<symbol, unknown>;
afterEach(() => { delete context[key]; vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe("Pipeline review service transport", () => {
  it("uses the deployed binding with the resolved tenant and no browser or service credential", async () => {
    vi.stubEnv("NODE_ENV", "production");
    const bound = vi.fn(async () => Response.json({ data: [] }));
    const network = vi.fn();
    vi.stubGlobal("fetch", network);
    context[key] = { env: { PIPELINE: { fetch: bound } } };
    const response = await fetchPipelineReview("approved", "verified-tenant", { query: new URLSearchParams({ entity_id: "account/a", limit: "10" }) });
    expect(response.status).toBe(200);
    const request = bound.mock.calls[0][0] as Request;
    expect(request.url).toBe("https://pipeline.internal/v1/memory/promotion/approved?entity_id=account%2Fa&limit=10");
    expect(request.headers.get("x-tenant-id")).toBe("verified-tenant");
    expect(request.headers.get("authorization")).toBeNull();
    expect(request.headers.get("cf-worker")).toBeNull(); // named entrypoint is the private boundary
    expect(network).not.toHaveBeenCalled();
  });
  it("sends review decisions through the same binding", async () => {
    const bound = vi.fn(async (_request: Request) => Response.json({ success: true }));
    context[key] = { env: { PIPELINE: { fetch: bound } } };
    await fetchPipelineReview("decision", "verified-tenant", { body: { memory_id: "source-7", reviewer_id: "verified-user", decision: "reject" } });
    const request = bound.mock.calls[0][0];
    expect(request.method).toBe("POST");
    expect(await request.json()).toMatchObject({ reviewer_id: "verified-user", decision: "reject" });
  });
  it("fails closed in production without its binding even when a TEST fallback is configured", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("PIPELINE_URL", "https://pipeline.test.spineworkspace.com");
    vi.stubEnv("PIPELINE_SERVICE_SECRET", "fixture-secret");
    const network = vi.fn(); vi.stubGlobal("fetch", network);
    expect((await fetchPipelineReview("pending", "verified-tenant")).status).toBe(503);
    expect(network).not.toHaveBeenCalled();
  });
  it("requires an explicit local target and secret outside Workers", async () => {
    vi.stubEnv("NODE_ENV", "test");
    vi.stubEnv("PIPELINE_URL", "");
    const network = vi.fn(); vi.stubGlobal("fetch", network);
    expect((await fetchPipelineReview("pending", "verified-tenant")).status).toBe(503);
    expect((await fetchPipelineReview("pending", "")).status).toBe(401);
    expect(network).not.toHaveBeenCalled();
  });
});
