import { beforeEach, describe, expect, it, vi } from "vitest";

let cookieValue: string | undefined;
const { verifyCredential } = vi.hoisted(() => ({ verifyCredential: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/server/credential", () => ({ verifyCredential }));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => name === "iw_session" && cookieValue !== undefined
      ? { name, value: cookieValue } : undefined,
  }),
}));

import { GET } from "./route";

function call(profile: string) {
  return GET(new Request(`https://platform.test/api/v1/profiles/${profile}`), {
    params: Promise.resolve({ profile }),
  });
}

describe("GET /api/v1/profiles/[profile]", () => {
  beforeEach(() => {
    cookieValue = undefined;
    verifyCredential.mockReset();
    verifyCredential.mockResolvedValue({ ok: false, error: "Invalid credential", status: 401 });
  });

  it("returns 401 without a One Auth session", async () => {
    expect((await call("dev")).status).toBe(401);
  });

  it("returns 401 when Gateway rejects the cookie", async () => {
    cookieValue = "forged-local-cookie";
    expect((await call("dev")).status).toBe(401);
  });

  it("serves the profile config to a verified session", async () => {
    cookieValue = "verified-profile-token";
    verifyCredential.mockResolvedValue({ ok: true, userId: "user-1", tenantId: "tenant-a", workspaceId: "workspace-a", profile: "member" });
    const response = await call("customer-zero");
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ profile: "customer-zero" });
  });

  it("returns 404 for an unknown profile with a verified session", async () => {
    cookieValue = "verified-unknown-profile-token";
    verifyCredential.mockResolvedValue({ ok: true, userId: "user-1", tenantId: "tenant-a", workspaceId: "workspace-a", profile: "member" });
    expect((await call("nope")).status).toBe(404);
  });
});
