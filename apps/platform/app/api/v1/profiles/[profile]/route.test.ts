import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

let cookieValue: string | undefined;

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) =>
      name === "iw_session" && cookieValue !== undefined ? { name, value: cookieValue } : undefined,
  }),
}));

import { encodeSession } from "@/lib/server/session";

import { GET } from "./route";

const validPayload = {
  userId: "user-1",
  tenantId: "tenant-a",
  profile: "member" as const,
  exp: Date.now() + 60_000,
};

function call(profile: string) {
  return GET(new Request(`https://platform.test/api/v1/profiles/${profile}`), {
    params: Promise.resolve({ profile }),
  });
}

describe("GET /api/v1/profiles/[profile]", () => {
  beforeEach(() => {
    process.env.AUTH_SHARED_SECRET = "test-shared-secret";
    cookieValue = undefined;
  });

  afterEach(() => {
    delete process.env.AUTH_SHARED_SECRET;
  });

  it("returns 401 without a One Auth session", async () => {
    const response = await call("dev");
    expect(response.status).toBe(401);
  });

  it("returns 401 for a session signed with a different secret", async () => {
    process.env.AUTH_SHARED_SECRET = "attacker-secret";
    const forged = encodeSession(validPayload);
    process.env.AUTH_SHARED_SECRET = "test-shared-secret";
    cookieValue = forged;

    const response = await call("dev");
    expect(response.status).toBe(401);
  });

  it("serves the profile config to a valid session", async () => {
    cookieValue = encodeSession(validPayload);

    const response = await call("customer-zero");
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ profile: "customer-zero" });
  });

  it("returns 404 for an unknown profile with a valid session", async () => {
    cookieValue = encodeSession(validPayload);

    const response = await call("nope");
    expect(response.status).toBe(404);
  });
});
