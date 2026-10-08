import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";

import { POST } from "./route";

function jwtWith(payload: Record<string, unknown>): string {
  const header = Buffer.from(JSON.stringify({ alg: "none", typ: "JWT" })).toString("base64url");
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${header}.${body}.sig`;
}

describe("POST /api/spine/work", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    vi.stubEnv("IW_GATEWAY_URL", "http://127.0.0.1:8786");
    vi.stubEnv("IW_WORK_WRITE_MODE", "canonical");
  });

  afterEach(() => {
    global.fetch = originalFetch;
    vi.unstubAllEnvs();
  });

  it("POSTs new task work to pipeline", async () => {
    global.fetch = vi.fn(async (input, init) => {
      const url = String(input);
      if (url.includes("/api/v1/spine/work?limit=1")) {
        return new Response(JSON.stringify({ tenant_id: "tenant-demo", data: [] }), { status: 200 });
      }
      if (url.includes("/api/v1/pipeline/v1/spine/work")) {
        expect(init?.method).toBe("POST");
        const parsed = JSON.parse(String(init?.body)) as { work?: { title?: string; work_type?: string } };
        expect(parsed.work?.title).toBe("New renewal follow-up");
        expect(parsed.work?.work_type).toBe("task");
        return new Response(JSON.stringify({ success: true }), { status: 200 });
      }
      throw new Error(url);
    }) as typeof fetch;

    const res = await POST(
      new Request("http://localhost/api/spine/work", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwtWith({ sub: "user-ada", tenant_id: "tenant-demo" })}`,
        },
        body: JSON.stringify({ title: "New renewal follow-up" }),
      })
    );
    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json.ok).toBe(true);
    expect(String(json.work_id)).toMatch(/^work-/);
  });
});
