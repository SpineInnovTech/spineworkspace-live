import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";

import { PATCH } from "./route";

describe("PATCH /api/spine/work/[workId]", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    vi.stubEnv("IW_GATEWAY_URL", "http://127.0.0.1:8786");
  });

  afterEach(() => {
    global.fetch = originalFetch;
    vi.unstubAllEnvs();
  });

  it("canonical mode: loads work then POSTs pipeline upsert", async () => {
    vi.stubEnv("IW_WORK_WRITE_MODE", "canonical");
    const calls: string[] = [];
    global.fetch = vi.fn(async (input, init) => {
      const url = String(input);
      calls.push(`${init?.method ?? "GET"} ${url}`);
      if (url.includes("/api/v1/spine/work?limit=100")) {
        return new Response(
          JSON.stringify({
            tenant_id: "tenant-demo",
            data: [
              {
                work_id: "work-mock-task-1",
                title: "Confirm renewal owner",
                objective: "Owner must be named",
                work_type: "task",
                owner_id: "principal-demo",
                status: "in_progress",
              },
            ],
          }),
          { status: 200 }
        );
      }
      if (url.includes("/api/v1/pipeline/v1/spine/work")) {
        expect(init?.method).toBe("POST");
        const parsed = JSON.parse(String(init?.body)) as { work?: { status?: string } };
        expect(parsed.work?.status).toBe("done");
        expect(init?.headers && (init.headers as Record<string, string>)["x-tenant-id"]).toBe(
          "tenant-demo"
        );
        return new Response(JSON.stringify({ success: true, work_id: "work-mock-task-1" }), {
          status: 200,
        });
      }
      throw new Error(`unexpected fetch ${url}`);
    }) as typeof fetch;

    const res = await PATCH(
      new Request("http://localhost/api/spine/work/work-mock-task-1", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: "Bearer ok" },
        body: JSON.stringify({ status: "done" }),
      }),
      { params: Promise.resolve({ workId: "work-mock-task-1" }) }
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.ok).toBe(true);
    expect(json.write_mode).toBe("canonical");
    expect(calls.some((c) => c.startsWith("GET"))).toBe(true);
    expect(calls.some((c) => c.startsWith("POST"))).toBe(true);
  });

  it("patch mode: forwards PATCH to gateway spine work", async () => {
    vi.stubEnv("IW_WORK_WRITE_MODE", "patch");
    global.fetch = vi.fn(async (input, init) => {
      expect(String(input)).toBe("http://127.0.0.1:8786/api/v1/spine/work/work-mock-task-1");
      expect(init?.method).toBe("PATCH");
      const parsed = JSON.parse(String(init?.body));
      expect(parsed.status).toBe("done");
      return new Response(JSON.stringify({ success: true }), { status: 200 });
    }) as typeof fetch;

    const res = await PATCH(
      new Request("http://localhost/api/spine/work/work-mock-task-1", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: "Bearer ok" },
        body: JSON.stringify({ status: "done" }),
      }),
      { params: Promise.resolve({ workId: "work-mock-task-1" }) }
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.write_mode).toBe("patch");
  });

  it("propagates gateway 403 on canonical pipeline write", async () => {
    vi.stubEnv("IW_WORK_WRITE_MODE", "canonical");
    global.fetch = vi.fn(async (input, _init) => {
      const url = String(input);
      if (url.includes("/api/v1/spine/work?")) {
        return new Response(
          JSON.stringify({
            tenant_id: "tenant-demo",
            data: [{ work_id: "work-mock-task-1", title: "T", work_type: "task", owner_id: "u" }],
          }),
          { status: 200 }
        );
      }
      if (url.includes("/api/v1/pipeline/v1/spine/work")) {
        return new Response(JSON.stringify({ error: "projection_not_authorized" }), { status: 403 });
      }
      throw new Error(url);
    }) as typeof fetch;

    const res = await PATCH(
      new Request("http://localhost/api/spine/work/work-mock-task-1", {
        method: "PATCH",
        headers: { Authorization: "Bearer denied-token" },
        body: JSON.stringify({ status: "done" }),
      }),
      { params: Promise.resolve({ workId: "work-mock-task-1" }) }
    );
    expect(res.status).toBe(403);
  });
});
