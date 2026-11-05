import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

let cookieValue: string | undefined;

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) =>
      name === "iw_session" && cookieValue !== undefined ? { name, value: cookieValue } : undefined,
  }),
}));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));

import { encodeSession, resolveActor } from "./session";
import { getViewer, requirePlatformOwner } from "./viewer";

const validPayload = {
  userId: "user-1",
  tenantId: "tenant-a",
  profile: "member" as const,
  exp: Date.now() + 60_000,
};

function request(headers: Record<string, string> = {}): Request {
  return new Request("https://platform.test/api/v1/anything", { headers });
}

describe("Platform identity authority", () => {
  beforeEach(() => {
    process.env.AUTH_SHARED_SECRET = "test-shared-secret";
    cookieValue = undefined;
  });

  afterEach(() => {
    delete process.env.AUTH_SHARED_SECRET;
    vi.unstubAllEnvs();
  });

  it.each(["development", "test", "production"])(
    "rejects a request with no session in %s, even with a spoofed x-tenant-id",
    async (nodeEnv) => {
      vi.stubEnv("NODE_ENV", nodeEnv);
      expect(await resolveActor(request({ "x-tenant-id": "tenant-a" }))).toBeNull();
      expect(await getViewer()).toBeNull();
    },
  );

  it("rejects a session cookie signed with a different secret", async () => {
    process.env.AUTH_SHARED_SECRET = "attacker-secret";
    const forged = encodeSession(validPayload);
    process.env.AUTH_SHARED_SECRET = "test-shared-secret";
    cookieValue = forged;

    expect(await resolveActor(request())).toBeNull();
    expect(await getViewer()).toBeNull();
  });

  it("rejects a tampered session body", async () => {
    const [body, signature] = encodeSession(validPayload).split(".");
    const tampered = Buffer.from(
      JSON.stringify({ ...validPayload, profile: "admin" }),
    ).toString("base64url");
    cookieValue = `${tampered}.${signature}`;

    expect(body).not.toBe(tampered);
    expect(await resolveActor(request())).toBeNull();
  });

  it("rejects an expired session", async () => {
    cookieValue = encodeSession({ ...validPayload, exp: Date.now() - 1 });

    expect(await resolveActor(request())).toBeNull();
    expect(await getViewer()).toBeNull();
  });

  it("fails closed when the shared secret is not configured", async () => {
    cookieValue = encodeSession(validPayload);
    delete process.env.AUTH_SHARED_SECRET;

    expect(await resolveActor(request())).toBeNull();
    expect(await getViewer()).toBeNull();
  });

  it("resolves a valid session and never labels it as a preview identity", async () => {
    cookieValue = encodeSession(validPayload);

    const actor = await resolveActor(request());
    expect(actor).toMatchObject({ userId: "user-1", tenantId: "tenant-a", via: "session" });

    const viewer = await getViewer();
    expect(viewer).toMatchObject({ userId: "user-1", tenantId: "tenant-a", via: "session" });
  });

  it("hides platform-owner surfaces from an unauthenticated request and from a customer admin", async () => {
    await expect(requirePlatformOwner()).rejects.toThrow("NEXT_NOT_FOUND");

    cookieValue = encodeSession({ ...validPayload, tenantId: "customer-tenant", profile: "admin" });
    await expect(requirePlatformOwner()).rejects.toThrow("NEXT_NOT_FOUND");
  });
});
