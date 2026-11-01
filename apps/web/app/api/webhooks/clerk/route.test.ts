import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("retired Clerk profile webhook", () => {
  it("rejects old user events even when the legacy signing secret is present", async () => {
    vi.stubEnv("CLERK_WEBHOOK_SECRET", "fixture-only-secret");
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);

    const response = await POST(new Request("https://app.spineworkspace.com/api/webhooks/clerk", {
      method: "POST",
      headers: { "content-type": "application/json", "svix-id": "legacy-event" },
      body: JSON.stringify({ type: "user.created", data: { id: "legacy-user" } }),
    }));

    expect(response.status).toBe(410);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(await response.json()).toEqual({ ok: false, error: "retired_webhook" });
    expect(fetcher).not.toHaveBeenCalled();
  });
});
