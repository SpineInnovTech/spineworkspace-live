import { beforeEach, describe, expect, it, vi } from "vitest";

let cookieValue: string | undefined;
const { verifyCredential } = vi.hoisted(() => ({ verifyCredential: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/server/credential", () => ({ verifyCredential }));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }) }));
// A Console session (ADR-2026-11-20-01): credential plus signed state.
vi.mock("@/lib/server/console-session", async (original) => ({
  ...(await original<typeof import("@/lib/server/console-session")>()),
  readConsoleSession: async () => cookieValue === undefined ? null : {
    credential: cookieValue,
    state: { principalId: "user-1", tenantId: "tenant-a", credentialBinding: "0".repeat(64),
      signedInAt: Math.floor(Date.now() / 1000), expiresAt: Math.floor(Date.now() / 1000) + 3600,
      credentialExpiresAt: Math.floor(Date.now() / 1000) + 900 },
  },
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

  it("returns 401 without a Console session", async () => {
    expect((await call("dev")).status).toBe(401);
  });

  it("returns 401 when Gateway rejects the cookie", async () => {
    cookieValue = "forged-local-cookie";
    expect((await call("dev")).status).toBe(401);
  });

  it("serves the profile config to a verified session", async () => {
    cookieValue = "verified-profile-token";
    verifyCredential.mockResolvedValue({ ok: true, userId: "user-1", tenantId: "tenant-a", workspaceId: "workspace-a", profile: "admin" });
    const response = await call("customer-zero");
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ profile: "customer-zero" });
  });

  it("returns 404 for an unknown profile with a verified session", async () => {
    cookieValue = "verified-unknown-profile-token";
    verifyCredential.mockResolvedValue({ ok: true, userId: "user-1", tenantId: "tenant-a", workspaceId: "workspace-a", profile: "admin" });
    expect((await call("nope")).status).toBe(404);
  });
});
