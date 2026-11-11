import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const cookieJar = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (cookieJar.has(name) ? { name, value: cookieJar.get(name) } : undefined),
  }),
}));

vi.mock("./credential", () => ({ verifyCredential: vi.fn() }));
vi.mock("react", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react")>()),
  cache: <T,>(fn: T) => fn,
}));

import { verifyCredential } from "./credential";
import { getSession, resolveActor } from "./session";

const verified = { ok: true as const, userId: "user_1", tenantId: "tenant_1", profile: "admin" as const };
const request = (headers: Record<string, string> = {}) => new Request("https://platform.test/api", { headers });

describe("Platform session reads One Auth, never issues", () => {
  beforeEach(() => {
    cookieJar.clear();
    vi.mocked(verifyCredential).mockReset();
  });

  it("verifies the One Auth iw_session JWT through the Gateway", async () => {
    cookieJar.set("iw_session", "header.payload.signature");
    vi.mocked(verifyCredential).mockResolvedValue(verified);

    expect(await getSession()).toEqual({ userId: "user_1", tenantId: "tenant_1", profile: "admin" });
    expect(verifyCredential).toHaveBeenCalledWith("header.payload.signature");
  });

  it("still accepts the legacy DS cookie that One Auth reads", async () => {
    cookieJar.set("DS", "legacy.jwt.value");
    vi.mocked(verifyCredential).mockResolvedValue(verified);

    expect((await getSession())?.userId).toBe("user_1");
  });

  it("treats a credential the Gateway rejects as signed out", async () => {
    cookieJar.set("iw_session", "forged.jwt.value");
    vi.mocked(verifyCredential).mockResolvedValue({ ok: false, error: "Invalid or expired credential.", status: 401 });

    expect(await getSession()).toBeNull();
    expect(await resolveActor(request())).toBeNull();
  });

  it("is signed out with no cookie and does not call the Gateway", async () => {
    expect(await getSession()).toBeNull();
    expect(verifyCredential).not.toHaveBeenCalled();
  });

  it("resolves a bearer credential through the Gateway, not a local signature", async () => {
    vi.mocked(verifyCredential).mockResolvedValue(verified);

    const actor = await resolveActor(request({ authorization: "Bearer one.auth.jwt" }));

    expect(actor).toMatchObject({ userId: "user_1", via: "session" });
    expect(verifyCredential).toHaveBeenCalledWith("one.auth.jwt");
  });

  it("does not export a session issuer", async () => {
    const mod = await import("./session");
    expect(mod).not.toHaveProperty("createSession");
    expect(mod).not.toHaveProperty("encodeSession");
    expect(mod).not.toHaveProperty("destroySession");
  });
});
