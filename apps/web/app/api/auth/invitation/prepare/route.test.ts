import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { POST } from "./route";
import { pendingInvitation, PENDING_INVITATION_COOKIE } from "@/lib/auth/pending-invitation";
beforeEach(() => vi.stubEnv("IW_ONBOARDING_SECRET", "fixture-signed-pending-invitation"));
afterEach(() => vi.unstubAllEnvs());
const request = (body: unknown, origin = "https://app.fixture.test") =>
  new Request("https://app.fixture.test/api/auth/invitation/prepare", {
    method: "POST",
    headers: { origin, "content-type": "application/json" },
    body: JSON.stringify(body),
  });
it("stores token in protected short-lived cookie, never response body or redirect", async () => {
  const response = await POST(
    request({ token: "fixture-token", next: "/auth/platform?target=integrations" })
  );
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ ok: true });
  const cookie = response.cookies.get(PENDING_INVITATION_COOKIE)!;
  expect(cookie.httpOnly).toBe(true);
  expect(cookie.maxAge).toBe(900);
  expect(
    await pendingInvitation(new Headers({ cookie: `${cookie.name}=${cookie.value}` }))
  ).toMatchObject({ token: "fixture-token" });
  expect(response.headers.get("location")).toBeNull();
});
it("rejects cross-origin preparation", async () => {
  expect((await POST(request({ token: "fixture" }, "https://evil.test"))).status).toBe(403);
});
it("rejects oversized or authority-bearing payload", async () => {
  expect((await POST(request({ token: "x".repeat(5000) }))).status).toBe(400);
  expect((await POST(request({ token: "fixture", principalId: "forged" }))).status).toBe(400);
});
it("fails closed without signing configuration", async () => {
  vi.stubEnv("IW_ONBOARDING_SECRET", "");
  const response = await POST(request({ token: "fixture" }));
  expect(response.status).toBe(503);
  expect(response.headers.get("set-cookie")).toBeNull();
});
