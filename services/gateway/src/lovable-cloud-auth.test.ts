import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { clearLovableCloudJwksCache, resolveLovableCloudPrincipal, verifyLovableCloudJwt } from "./lovable-cloud-auth";

const issuer = "https://project.example.test/auth/v1";
let keys: CryptoKeyPair;
let jwk: JsonWebKey;

beforeAll(async () => {
  keys = (await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"])) as CryptoKeyPair;
  jwk = (await crypto.subtle.exportKey("jwk", keys.publicKey)) as JsonWebKey;
});
afterEach(() => { clearLovableCloudJwksCache(); vi.unstubAllGlobals(); });

async function token(payload: Record<string, unknown> = {}, header: Record<string, unknown> = {}) {
  const enc = (o: unknown) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const input = `${enc({ alg: "ES256", kid: "k1", typ: "JWT", ...header })}.${enc({ sub: "u1", iss: issuer, aud: "authenticated", exp: Math.floor(Date.now() / 1000) + 600, email: "p@example.test", ...payload })}`;
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, keys.privateKey, new TextEncoder().encode(input));
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({ keys: [{ ...jwk, kid: "k1", alg: "ES256" }] })));
  return `${input}.${Buffer.from(sig).toString("base64url")}`;
}

function db(row: unknown) {
  return { prepare: () => ({ bind: () => ({ first: async () => row }) }) } as never;
}

describe("Lovable Cloud session verification", () => {
  it("accepts a valid ES256 token from the pinned issuer", async () => {
    expect((await verifyLovableCloudJwt(await token(), issuer))?.sub).toBe("u1");
  });
  it("rejects another issuer", async () => {
    expect(await verifyLovableCloudJwt(await token({ iss: "https://other.example.test/auth/v1" }), issuer)).toBeNull();
  });
  it("rejects an expired token", async () => {
    expect(await verifyLovableCloudJwt(await token({ exp: Math.floor(Date.now() / 1000) - 3600 }), issuer)).toBeNull();
  });
  it("rejects the wrong audience", async () => {
    expect(await verifyLovableCloudJwt(await token({ aud: "anon" }), issuer)).toBeNull();
  });
  it("rejects HS256 and tampered payloads", async () => {
    expect(await verifyLovableCloudJwt(await token({}, { alg: "HS256" }), issuer)).toBeNull();
    const [h, , s] = (await token()).split(".");
    const forged = Buffer.from(JSON.stringify({ sub: "admin", iss: issuer, aud: "authenticated", exp: 9999999999 })).toString("base64url");
    expect(await verifyLovableCloudJwt(`${h}.${forged}.${s}`, issuer)).toBeNull();
  });
});

describe("Lovable Cloud principal binding", () => {
  it("is disabled without a configured issuer", async () => {
    expect(await resolveLovableCloudPrincipal(await token(), {})).toBeNull();
  });
  it("an unbound user verifies but has no tenant", async () => {
    const p = await resolveLovableCloudPrincipal(await token(), { LOVABLE_CLOUD_AUTH_ISSUER: issuer, DB: db(null) });
    expect(p?.tenantId).toBe("");
    expect(p?.roles).toEqual([]);
  });
  it("tenant and role come from the binding, not token claims", async () => {
    const p = await resolveLovableCloudPrincipal(await token({ role: "owner", tenant_id: "forged" }), { LOVABLE_CLOUD_AUTH_ISSUER: issuer, DB: db({ tenant_id: "t1", role: "member", host_adapter: null }) });
    expect(p?.tenantId).toBe("t1");
    expect(p?.roles).toEqual(["member"]);
    expect(p?.hostAdapter).toBeUndefined();
  });
  it("host identity comes only from a host binding", async () => {
    const forged = await resolveLovableCloudPrincipal(await token({ host_adapter: "lovable" }), { LOVABLE_CLOUD_AUTH_ISSUER: issuer, DB: db(null) });
    expect(forged?.hostAdapter).toBeUndefined();
    const host = await resolveLovableCloudPrincipal(await token(), { LOVABLE_CLOUD_AUTH_ISSUER: issuer, DB: db({ tenant_id: "t1", role: "host", host_adapter: "lovable" }) });
    expect(host?.hostAdapter).toBe("lovable");
    expect(host?.roles).toEqual(["host"]);
    expect(host?.email).toBeFalsy();
  });
});
