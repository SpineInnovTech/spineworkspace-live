import { NextRequest } from "next/server";
import { beforeEach, afterEach, expect, it, vi } from "vitest";
import { GET, POST } from "./route";
import { decodeOnboardingState, encodeOnboardingState } from "@/lib/onboarding/server-state";
const mocks = vi.hoisted(() => ({ identity: vi.fn() }));
vi.mock("@/lib/server/workspace-identity", () => ({ readWorkspaceIdentity: mocks.identity }));
const user = {
  userId: "principal-a",
  tenantId: "org-a",
  needsTenantSelection: false,
  workProfile: { role: "sales-rep", projectionId: "sales" },
};
beforeEach(() => {
  mocks.identity.mockResolvedValue({ status: 200, user });
  vi.stubGlobal("fetch", vi.fn());
});
afterEach(() => {
  vi.resetAllMocks();
  vi.unstubAllGlobals();
});
const request = (body?: unknown, cookie = "iw_session=verified-fixture") =>
  new NextRequest("https://app.test/api/onboarding/state", {
    method: body === undefined ? "GET" : "POST",
    headers: { "content-type": "application/json", cookie },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
it("requires authentication before reading or signing any progress", async () => {
  for (const response of [
    await GET(request(undefined, "")),
    await POST(request({ completed: true, tenantId: "foreign" }, "")),
  ]) {
    expect(response.status).toBe(401);
    expect(response.headers.get("set-cookie")).toBeNull();
  }
  expect(mocks.identity).not.toHaveBeenCalled();
  expect(fetch).not.toHaveBeenCalled();
});
it("rejects a client-selected tenant and a client completion claim", async () => {
  expect((await POST(request({ tenantId: "foreign" }))).status).toBe(403);
  const response = await POST(request({ tenantId: "org-a", completed: true }));
  expect(response.status).toBe(409);
  expect(await response.json()).toEqual({ error: "onboarding_completion_requires_verification" });
  expect(response.headers.get("set-cookie")).toBeNull();
  expect(fetch).not.toHaveBeenCalled();
});
it("replaces stale cookie and forged draft fields with verified principal progress", async () => {
  const old = await encodeOnboardingState({
    completed: true,
    tenantId: "foreign",
    principalId: "other",
    steps: {},
    profile: { role: "founder" },
  });
  const response = await POST(
    request(
      {
        completed: false,
        steps: { organization: { completed: true, skipped: false } },
        profile: { role: "founder" },
      },
      `iw_session=verified-fixture; iw_onboarding=${old}`
    )
  );
  const state = await decodeOnboardingState(response.cookies.get("iw_onboarding")?.value);
  expect(state).toMatchObject({
    principalId: "principal-a",
    tenantId: "org-a",
    completed: false,
    profileReady: true,
    profile: { role: "sales-rep", department: "sales" },
    steps: { organization: { completed: false }, "work-profile": { completed: true } },
  });
  expect(await response.json()).toMatchObject({ durableSync: false });
  expect(fetch).not.toHaveBeenCalled();
});
it("refreshes entry progress on GET without declaring schema completion", async () => {
  const response = await GET(request());
  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ state: { profileReady: true, completed: false } });
  expect(response.headers.get("cache-control")).toBe("no-store");
});
it.each([401, 403, 503])(
  "does not sign progress when identity lookup returns %s",
  async (status) => {
    mocks.identity.mockResolvedValue({ status, user: null });
    const response = await GET(request());
    expect(response.status).toBe(status);
    expect(response.headers.get("set-cookie")).toBeNull();
  }
);
it("does not certify entry for a missing tenant/profile or ambiguous membership", async () => {
  mocks.identity.mockResolvedValueOnce({ status: 200, user: { ...user, needsWorkProfile: true } });
  expect(await (await GET(request())).json()).toMatchObject({
    state: { profileReady: false, completed: false },
  });
  mocks.identity.mockResolvedValueOnce({
    status: 200,
    user: { ...user, tenantId: null, workProfile: null },
  });
  expect(await (await GET(request())).json()).toMatchObject({
    state: { completed: false, profileReady: false },
  });
  mocks.identity.mockResolvedValueOnce({
    status: 200,
    user: { ...user, needsTenantSelection: true },
  });
  expect((await GET(request())).status).toBe(409);
});
