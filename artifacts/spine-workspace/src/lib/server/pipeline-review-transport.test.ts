import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fetchPipelineReview } from "./pipeline-review-transport";

vi.mock("@opennextjs/cloudflare", () => ({ getCloudflareContext: vi.fn(async () => { throw new Error("No Worker context"); }) }));
const key = Symbol.for("__cloudflare-context__");
const context = globalThis as Record<symbol, unknown>;
beforeEach(() => {
  for (const name of ["VERCEL", "SPINE_VERCEL_SERVICES", "GATEWAY_INTERNAL_URL", "NEXT_PHASE"]) vi.stubEnv(name, undefined);
});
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

  it("uses authenticated private Gateway HTTP for approved reads and preserves query and denial", async () => {
    vi.stubEnv("VERCEL", "1"); vi.stubEnv("GATEWAY_INTERNAL_URL", "http://gateway.private:8080/service");
    const network = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => Response.json({ error: "forbidden" }, { status: 403 }));
    vi.stubGlobal("fetch", network);
    const response = await fetchPipelineReview("approved", "verified-tenant", {
      bearer: "Bearer user-session", requestOrigin: "https://app.spineworkspace.com",
      query: new URLSearchParams({ entity_id: "account/a", limit: "10" }),
    });
    expect(response.status).toBe(403);
    const [url, init] = network.mock.calls[0];
    expect(String(url)).toBe("http://gateway.private:8080/service/api/v1/workspace/memory-review/approved?entity_id=account%2Fa&limit=10");
    expect(init?.method).toBe("GET");
    expect(new Headers(init?.headers).get("authorization")).toBe("Bearer user-session");
    expect(new Headers(init?.headers).get("x-tenant-id")).toBe("verified-tenant");
    expect(new Headers(init?.headers).get("x-request-origin")).toBe("https://app.spineworkspace.com");
    expect(new Headers(init?.headers).get("cf-worker")).toBeNull();
  });

  it("lets the HTTP Gateway derive the reviewer from the actual session", async () => {
    vi.stubEnv("SPINE_VERCEL_SERVICES", "1"); vi.stubEnv("GATEWAY_INTERNAL_URL", "https://gateway.private");
    const network = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => Response.json({ success: true }));
    vi.stubGlobal("fetch", network);
    await fetchPipelineReview("decision", "verified-tenant", { bearer: "user-session", body: {
      memory_id: "candidate-a", decision: "reject", reason: "Not relevant", reviewer_id: "must-not-forward",
    } });
    expect(JSON.parse(String(network.mock.calls[0][1]?.body))).toEqual({ memory_id: "candidate-a", decision: "reject", reason: "Not relevant" });
  });

  it("cannot use a service secret or public fallback when the Vercel binding/session is absent", async () => {
    vi.stubEnv("VERCEL", "1"); vi.stubEnv("IW_GATEWAY_URL", "https://gateway.spineworkspace.com");
    vi.stubEnv("PIPELINE_URL", "https://pipeline.test.spineworkspace.com"); vi.stubEnv("PIPELINE_SERVICE_SECRET", "fixture-secret");
    const network = vi.fn(); vi.stubGlobal("fetch", network);
    expect((await fetchPipelineReview("pending", "verified-tenant", { bearer: "user-session" })).status).toBe(503);
    vi.stubEnv("GATEWAY_INTERNAL_URL", "https://gateway.private");
    expect((await fetchPipelineReview("pending", "verified-tenant")).status).toBe(401);
    expect(network).not.toHaveBeenCalled();
  });
});
