import { describe, expect, it } from "vitest";

import {
  DEMO_HARNESS_ISSUER,
  signDemoHarnessSegment,
  verifyDemoHarnessToken,
} from "./demo-harness-auth";

const SECRET = "test-demo-secret-0123456789abcdef-0123456789";
const NOW = 1_800_000_000;

function b64url(value: string): string {
  return btoa(value).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function mint(
  claims: Record<string, unknown>,
  secret = SECRET,
  header: Record<string, unknown> = { alg: "HS256", typ: "JWT" }
): Promise<string> {
  const h = b64url(JSON.stringify(header));
  const p = b64url(JSON.stringify(claims));
  const s = await signDemoHarnessSegment(secret, `${h}.${p}`);
  return `${h}.${p}.${s}`;
}

const validClaims = {
  iss: DEMO_HARNESS_ISSUER,
  sub: "demo-user-001",
  email: "demo@spineworkspace.com",
  exp: NOW + 600,
};

describe("demo harness token verification", () => {
  it("accepts a token signed with the provisioned secret", async () => {
    const token = await mint(validClaims);
    await expect(verifyDemoHarnessToken(token, SECRET, NOW)).resolves.toEqual({
      sub: "demo-user-001",
      email: "demo@spineworkspace.com",
    });
  });

  it("rejects an unsigned token that only claims the demo issuer (the forged-token hole)", async () => {
    const h = b64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
    const p = b64url(JSON.stringify(validClaims));
    await expect(verifyDemoHarnessToken(`${h}.${p}.x`, SECRET, NOW)).resolves.toBeNull();
    await expect(
      verifyDemoHarnessToken(`${h}.${p}.${b64url("demo-dev-only-not-cryptographic")}`, SECRET, NOW)
    ).resolves.toBeNull();
  });

  it("rejects a token signed with a different secret", async () => {
    const token = await mint(validClaims, "attacker-secret-0123456789abcdef-012345");
    await expect(verifyDemoHarnessToken(token, SECRET, NOW)).resolves.toBeNull();
  });

  it("fails closed when the Gateway has no (or a weak) secret", async () => {
    const token = await mint(validClaims);
    await expect(verifyDemoHarnessToken(token, undefined, NOW)).resolves.toBeNull();
    await expect(verifyDemoHarnessToken(token, "short", NOW)).resolves.toBeNull();
  });

  it("rejects expired tokens, wrong issuers, missing subjects and non-HS256 headers", async () => {
    await expect(
      verifyDemoHarnessToken(await mint({ ...validClaims, exp: NOW - 1 }), SECRET, NOW)
    ).resolves.toBeNull();
    await expect(
      verifyDemoHarnessToken(await mint({ ...validClaims, iss: "someone-else" }), SECRET, NOW)
    ).resolves.toBeNull();
    await expect(
      verifyDemoHarnessToken(await mint({ ...validClaims, sub: "" }), SECRET, NOW)
    ).resolves.toBeNull();
    await expect(
      verifyDemoHarnessToken(await mint(validClaims, SECRET, { alg: "none" }), SECRET, NOW)
    ).resolves.toBeNull();
  });

  it("rejects a payload tampered after signing", async () => {
    const token = await mint(validClaims);
    const [h, , s] = token.split(".");
    const tampered = b64url(JSON.stringify({ ...validClaims, sub: "founder-takeover" }));
    await expect(verifyDemoHarnessToken(`${h}.${tampered}.${s}`, SECRET, NOW)).resolves.toBeNull();
  });
});
