import { describe, expect, it } from "vitest";

import { completeSignIn } from "./complete-sign-in";
import { sessionCodec, SESSION_COOKIE } from "./session";

const SECRET = "test-secret-at-least-16-chars";
const codec = sessionCodec({ IW_ONBOARDING_SECRET: SECRET });
const NOW = 1_800_000_000;
const actor = { actor_id: "user_1", actor_type: "human", tenant_id: "tenant_acme", workspace_id: "ws_1", roles: ["lead"], entitlements: ["spine-fabric"], credential_expires_at: NOW + 600 } as const;

const base = {
  cookieName: SESSION_COOKIE,
  codec,
  now: () => NOW,
  requestedDestination: "https://cs.spineworkspace.com/accounts?page=2",
};

describe("complete sign in", () => {
  it("mints an application session bound to the credential, and redirects to the validated destination", async () => {
    const outcome = await completeSignIn({ ...base, token: "tok_live", resolveActor: async () => actor });
    expect(outcome.kind).toBe("established");
    if (outcome.kind !== "established") return;
    expect(outcome.redirectTo).toBe("https://cs.spineworkspace.com/accounts?page=2");
    expect(outcome.cookie.options).toMatchObject({ httpOnly: true, secure: true, sameSite: "strict", path: "/" });

    const decoded = await codec.decode(outcome.cookie.value, "tok_live", NOW);
    expect(decoded).toMatchObject({ principalId: "user_1", tenantId: "tenant_acme" });
    // the session is bound to this credential: another token cannot reuse it
    expect(await codec.decode(outcome.cookie.value, "tok_other", NOW)).toBeNull();
  });

  it("refuses when no credential came back", async () => {
    expect(await completeSignIn({ ...base, token: null, resolveActor: async () => actor })).toEqual({
      kind: "unauthenticated", status: 401, reason: "no credential returned by the identity provider",
    });
  });

  it("refuses when the gateway rejects the credential", async () => {
    const outcome = await completeSignIn({ ...base, token: "tok_bad", resolveActor: async () => { throw new Error("401"); } });
    expect(outcome).toMatchObject({ kind: "unauthenticated", status: 401 });
  });

  it("refuses an actor with no tenant or an unknown role, without setting a cookie", async () => {
    const noTenant = await completeSignIn({ ...base, token: "tok", resolveActor: async () => ({ ...actor, tenant_id: null }) });
    expect(noTenant).toMatchObject({ kind: "forbidden", status: 403 });
    const badRole = await completeSignIn({ ...base, token: "tok", resolveActor: async () => ({ ...actor, roles: ["superuser"] }) });
    expect(badRole).toMatchObject({ kind: "forbidden", status: 403 });
  });

  it("refuses an already expired credential", async () => {
    const outcome = await completeSignIn({ ...base, token: "tok", resolveActor: async () => ({ ...actor, credential_expires_at: NOW - 1 }) });
    expect(outcome).toMatchObject({ kind: "unauthenticated", status: 401, reason: "the credential is already expired" });
  });

  it("never extends the session beyond the credential lifetime", async () => {
    const outcome = await completeSignIn({ ...base, token: "tok", resolveActor: async () => ({ ...actor, credential_expires_at: NOW + 120 }) });
    if (outcome.kind !== "established") throw new Error("expected a session");
    const decoded = await codec.decode(outcome.cookie.value, "tok", NOW);
    expect(decoded!.expiresAt).toBe(NOW + 120);
  });

  it("falls back to the default destination when the requested one is not registered", async () => {
    const outcome = await completeSignIn({ ...base, token: "tok", requestedDestination: "https://evil.test/", resolveActor: async () => actor });
    if (outcome.kind !== "established") throw new Error("expected a session");
    expect(outcome.redirectTo).toBe("https://cs.spineworkspace.com");
  });
});
