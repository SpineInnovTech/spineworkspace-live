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

  it("forwards status to gateway and returns ok", async () => {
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
    expect(json.ok).toBe(true);
    expect(json.ui_status).toBe("done");
  });

  it("propagates gateway 403", async () => {
    global.fetch = vi.fn(async () =>
      new Response(JSON.stringify({ error: "projection_not_authorized" }), { status: 403 })
    ) as typeof fetch;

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
