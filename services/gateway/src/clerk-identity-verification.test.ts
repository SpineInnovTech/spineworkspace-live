/**
 * Clerk identity verification — the rejection paths.
 *
 * `clerk-auth.test.ts` already covers the happy path and the `azp` party check. What it does not cover is the set of inputs a hostile or
 * broken client actually sends: a token with no subject, a token minted by a different issuer, and a Clerk API that fails. Each of those
 * must produce `null` — the caller treats `null` as unauthenticated, so a permissive branch here is an authentication bypass, not a bug.
 *
 * These run entirely against mocks. They prove the adapter's contract; they do not prove live Clerk acceptance, which needs a provisioned
 * identity and deployment access.
 */
import { afterEach, describe, expect, it, vi } from "vitest";

import { verifyClerkToken } from "./clerk-auth";

function makeJwt(payload: Record<string, unknown>): string {
  const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
  return `${encode({ alg: "RS256", typ: "JWT" })}.${encode(payload)}.sig`;
}

const SESSION_OK = (userId = "user_1") => Response.json({ status: "active", user_id: userId });

describe("Clerk identity verification rejects what it must", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("refuses a token carrying neither a session nor a subject, without calling Clerk", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const result = await verifyClerkToken(makeJwt({ iss: "https://clerk.spineworkspace.com" }), "sk_test");
    expect(result).toBeNull();
    // A token with no identity must be refused locally; spending a network call on it invites a permissive fallback.
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("refuses a token minted by a different issuer, without calling Clerk", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const token = makeJwt({ sid: "sess_1", iss: "https://clerk.attacker.example" });
    const result = await verifyClerkToken(token, "sk_test");
    expect(result).toBeNull();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("refuses a session Clerk reports as not active", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async () =>
      Response.json({ status: "ended", user_id: "user_1" })
    );
    const result = await verifyClerkToken(makeJwt({ sid: "sess_ended", iss: "https://clerk.spineworkspace.com" }), "sk_test");
    expect(result).toBeNull();
  });

  it("fails closed when Clerk answers with a server error", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async () => new Response("boom", { status: 500 }));
    const result = await verifyClerkToken(makeJwt({ sid: "sess_1", iss: "https://clerk.spineworkspace.com" }), "sk_test");
    expect(result).toBeNull();
  });

  it("fails closed when Clerk cannot be reached at all", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async () => {
      throw new Error("network down");
    });
    const result = await verifyClerkToken(makeJwt({ sid: "sess_1", iss: "https://clerk.spineworkspace.com" }), "sk_test");
    expect(result).toBeNull();
  });

  it("does not treat an empty subject as an identity", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async () => SESSION_OK(""));
    const result = await verifyClerkToken(makeJwt({ sid: "sess_1", sub: "", iss: "https://clerk.spineworkspace.com" }), "sk_test");
    expect(result).toBeNull();
  });
});
