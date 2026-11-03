import { describe, expect, it } from "vitest";
import { isSpineWorkspaceIssuer, verifyJWT } from "./jwt";

function unsignedToken(payload: Record<string, unknown>): string {
  const b64 = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
  return `${b64({ alg: "HS256", typ: "JWT" })}.${b64(payload)}.c2ln`;
}

describe("isSpineWorkspaceIssuer", () => {
  it.each([
    "https://auth.spineworkspace.com",
    "https://auth.test.spineworkspace.com",
    "https://spineworkspace.com",
  ])("accepts %s", (iss) => {
    expect(isSpineWorkspaceIssuer(iss)).toBe(true);
  });

  it.each([
    "https://evil.example/spineworkspace",
    "https://spineworkspace.com.evil.example",
    "https://evilspineworkspace.com",
    "http://auth.spineworkspace.com",
    "spineworkspace",
  ])("rejects %s", (iss) => {
    expect(isSpineWorkspaceIssuer(iss)).toBe(false);
  });
});

describe("verifyJWT issuer origin", () => {
  it("rejects a lookalike issuer before any signature work", async () => {
    const token = unsignedToken({
      iss: "https://evil.example/spineworkspace",
      exp: Math.floor(Date.now() / 1000) + 60,
    });
    const result = await verifyJWT(token);
    expect(result.valid).toBe(false);
    expect(result.error).toBe("Invalid issuer: https://evil.example/spineworkspace");
  });
});
