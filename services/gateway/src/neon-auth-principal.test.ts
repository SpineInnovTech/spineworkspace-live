import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { clearNeonAuthJwksCache, verifyNeonAuthJwt } from "@spineworkspace/types";
import { resolveNeonAuthPrincipal } from "./neon-auth-principal";

const BASE = "https://auth.fixture.example/auth";

describe("Neon Auth session verification", () => {
  let privateKey: CryptoKey;
  let publicJwk: JsonWebKey;
  let fetchSpy: ReturnType<typeof vi.spyOn>;

  beforeAll(async () => {
    const pair = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])) as CryptoKeyPair;
    privateKey = pair.privateKey;
    publicJwk = (await crypto.subtle.exportKey("jwk", pair.publicKey)) as JsonWebKey;
    (publicJwk as { kid?: string }).kid = "fixture-neon";
    clearNeonAuthJwksCache();
    fetchSpy = vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      if (url === `${BASE}/.well-known/jwks.json`) {
        return Response.json({ keys: [publicJwk] });
      }
      return new Response("not found", { status: 404 });
    });
  });

  afterAll(() => fetchSpy.mockRestore());

  async function sign(claims: Record<string, unknown>) {
    const header = { alg: "EdDSA", typ: "JWT", kid: "fixture-neon" };
    const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
    const signingInput = `${encode(header)}.${encode(claims)}`;
    const signature = await crypto.subtle.sign({ name: "Ed25519" }, privateKey, new TextEncoder().encode(signingInput));
    return `${signingInput}.${Buffer.from(signature).toString("base64url")}`;
  }

  it("accepts a JWT signed by the mocked issuer JWKS and does not invent a tenant", async () => {
    const token = await sign({
      iss: BASE,
      sub: "user-1",
      email: "person@example.test",
      role: "authenticated",
      exp: Math.floor(Date.now() / 1000) + 600,
    });
    const claims = await verifyNeonAuthJwt(token, BASE);
    expect(claims?.sub).toBe("user-1");
    expect(claims?.email).toBe("person@example.test");
    expect(claims?.tenantId).toBeUndefined();
    const principal = await resolveNeonAuthPrincipal(token, { NEON_AUTH_BASE_URL: BASE });
    expect(principal?.userId).toBe("user-1");
    expect(principal?.tenantId).toBe("");
  });

  it("rejects a token whose issuer is not the configured base", async () => {
    const token = await sign({
      iss: "https://other.example/auth",
      sub: "user-1",
      exp: Math.floor(Date.now() / 1000) + 600,
    });
    expect(await verifyNeonAuthJwt(token, BASE)).toBeNull();
  });
});
