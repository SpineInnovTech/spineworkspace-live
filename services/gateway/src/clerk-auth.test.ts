import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DEFAULT_CLERK_AUTHORIZED_PARTIES,
  resolveClerkAuthorizedParties,
  verifyClerkToken,
} from "./clerk-auth";
import { resolveIdentityPrincipal } from "./identity-principal";

function makeJwt(payload: Record<string, unknown>): string {
  const encode = (v: unknown) => Buffer.from(JSON.stringify(v)).toString("base64url");
  return `${encode({ alg: "RS256", typ: "JWT" })}.${encode(payload)}.sig`;
}

describe("Unified Clerk One Auth adapter & principal resolution", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("includes cs, platform, app, auth, and gateway origins in default Clerk authorized parties", () => {
    expect(DEFAULT_CLERK_AUTHORIZED_PARTIES).toContain("https://cs.spineworkspace.com");
    expect(DEFAULT_CLERK_AUTHORIZED_PARTIES).toContain("https://platform.spineworkspace.com");
    expect(DEFAULT_CLERK_AUTHORIZED_PARTIES).toContain("https://app.spineworkspace.com");
    expect(DEFAULT_CLERK_AUTHORIZED_PARTIES).toContain("https://gateway.spineworkspace.com");

    const extended = resolveClerkAuthorizedParties("https://custom.spineworkspace.com/");
    expect(extended).toContain("https://custom.spineworkspace.com");
    expect(extended).toContain("https://cs.spineworkspace.com");
  });

  it("rejects Clerk tokens whose azp origin is not an authorized SpineWorkspace party", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const token = makeJwt({ sid: "sess_1", azp: "https://evil.example.com" });
    const res = await verifyClerkToken(token, "sk_test_123");
    expect(res).toBeNull();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("verifies Clerk tokens for authorized parties and maps VerifiedPrincipal via resolveIdentityPrincipal", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = typeof input === "string" ? input : input instanceof Request ? input.url : String(input);
      if (url.includes("/v1/sessions/sess_ok/verify")) {
        return Response.json({ status: "active", user_id: "user_clerk_1" });
      }
      if (url.endsWith("/v1/users/user_clerk_1")) {
        return Response.json({
          first_name: "Nirmal",
          last_name: "Prince",
          email_addresses: [{ email_address: "nirmal@spineworkspace.com" }],
          public_metadata: {},
        });
      }
      if (url.includes("/organization_memberships")) {
        return Response.json({
          data: [{ organization: { id: "org_spine_1" }, role: "org:admin" }],
        });
      }
      return new Response("Not Found", { status: 404 });
    });

    const token = makeJwt({ sid: "sess_ok", azp: "https://cs.spineworkspace.com" });
    const principal = await resolveIdentityPrincipal(token, {
      CLERK_SECRET_KEY: "sk_live_test",
    });

    expect(principal).toMatchObject({
      userId: "user_clerk_1",
      email: "nirmal@spineworkspace.com",
      tenantId: "org_spine_1",
      roles: ["org:admin"],
      surface: "spineworkspace-web",
    });
  });
});
