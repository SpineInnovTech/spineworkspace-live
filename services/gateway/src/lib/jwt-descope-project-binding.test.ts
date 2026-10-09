import { afterEach, describe, expect, it, vi } from "vitest";
import { descopeIssuerProjectId, verifyJWT } from "./jwt";

/**
 * Descope-issued RS256 tokens must verify ONLY against the deployment's
 * configured DESCOPE_PROJECT_ID. Before this fix the JWKS project came from the
 * token's own `iss`, so a token minted by any Descope project verified.
 */
const TRUSTED = "P3KImTrustedProject000000000";
const OTHER = "P9AttackerOwnedProject000000";
const TRUSTED_FRESH = "P3KImFreshCacheProject000000"; // avoids the per-isolate JWKS cache

const b64url = (b: ArrayBuffer | Uint8Array | string) =>
  Buffer.from(typeof b === "string" ? b : b instanceof Uint8Array ? b : new Uint8Array(b))
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

async function keypair(kid: string) {
  const kp = (await crypto.subtle.generateKey(
    { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" },
    true,
    ["sign", "verify"]
  )) as CryptoKeyPair;
  const jwk: JsonWebKey = { ...((await crypto.subtle.exportKey("jwk", kp.publicKey)) as JsonWebKey), kid, alg: "RS256", use: "sig" } as JsonWebKey;
  return { kp, jwk };
}

async function sign(privateKey: CryptoKey, kid: string, payload: Record<string, unknown>) {
  const h = b64url(JSON.stringify({ alg: "RS256", typ: "JWT", kid }));
  const p = b64url(JSON.stringify(payload));
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", privateKey, new TextEncoder().encode(`${h}.${p}`));
  return `${h}.${p}.${b64url(sig)}`;
}

function mockJwks(byProject: Record<string, JsonWebKey[]>) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      const project = decodeURIComponent(String(url).split("api.descope.com/")[1]?.split("/")[0] || "");
      const keys = byProject[project];
      return keys
        ? new Response(JSON.stringify({ keys }), { status: 200 })
        : new Response("not found", { status: 404 });
    })
  );
}

afterEach(() => vi.unstubAllGlobals());

const claims = (project: string) => ({
  iss: `https://api.descope.com/v1/apps/${project}`,
  sub: "U-test",
  tenant_id: "tenant-x",
  exp: Math.floor(Date.now() / 1000) + 600,
});

describe("verifyJWT Descope project binding", () => {
  it("parses project ids from Descope issuers", () => {
    expect(descopeIssuerProjectId(`https://api.descope.com/v1/apps/${TRUSTED}`)).toBe(TRUSTED);
    expect(descopeIssuerProjectId(`https://api.descope.com/v1/apps/agentic/${TRUSTED}/MS123`)).toBe(TRUSTED);
    expect(descopeIssuerProjectId(`https://evil.example/descope/v1/apps/${TRUSTED}`)).toBe("");
  });

  it("accepts a Descope session whose audience is the project id", async () => {
    const project = "P3KImAudProject000000000000";
    const { kp, jwk } = await keypair("k-aud");
    mockJwks({ [project]: [jwk] });
    const token = await sign(kp.privateKey, "k-aud", { ...claims(project), aud: project });
    const r = await verifyJWT(token, undefined, undefined, undefined, undefined, { descopeProjectId: project });
    expect(r.valid).toBe(true);
  });

  it("rejects a Descope token whose audience is not the issuer project", async () => {
    const project = "P3KImBadAudProject0000000000";
    const { kp, jwk } = await keypair("k-bad-aud");
    mockJwks({ [project]: [jwk] });
    const token = await sign(kp.privateKey, "k-bad-aud", { ...claims(project), aud: "https://evil.example" });
    const r = await verifyJWT(token, undefined, undefined, undefined, undefined, { descopeProjectId: project });
    expect(r).toMatchObject({ valid: false, error: "Invalid audience: https://evil.example" });
  });

  it("accepts a token from the configured project", async () => {
    const { kp, jwk } = await keypair("k-trusted");
    mockJwks({ [TRUSTED]: [jwk] });
    const token = await sign(kp.privateKey, "k-trusted", claims(TRUSTED));
    const r = await verifyJWT(token, undefined, undefined, undefined, undefined, { descopeProjectId: TRUSTED });
    expect(r.valid).toBe(true);
  });

  it("rejects a validly-signed token from a different Descope project", async () => {
    const { kp, jwk } = await keypair("k-other");
    mockJwks({ [OTHER]: [jwk], [TRUSTED]: [] });
    const token = await sign(kp.privateKey, "k-other", claims(OTHER));
    const r = await verifyJWT(token, undefined, undefined, undefined, undefined, { descopeProjectId: TRUSTED });
    expect(r).toMatchObject({ valid: false, error: "Descope issuer is not the configured project" });
  });

  it("rejects Descope-issued tokens when no project is configured", async () => {
    const { kp, jwk } = await keypair("k-other");
    mockJwks({ [OTHER]: [jwk] });
    const token = await sign(kp.privateKey, "k-other", claims(OTHER));
    const r = await verifyJWT(token);
    expect(r.valid).toBe(false);
  });

  it("rejects a token claiming the trusted issuer but signed by a foreign key", async () => {
    const trusted = await keypair("k-trusted-2");
    const foreign = await keypair("k-trusted-2"); // same kid, different key
    mockJwks({ [TRUSTED_FRESH]: [trusted.jwk] });
    const token = await sign(foreign.kp.privateKey, "k-trusted-2", claims(TRUSTED_FRESH));
    const r = await verifyJWT(token, undefined, undefined, undefined, undefined, { descopeProjectId: TRUSTED_FRESH });
    expect(r).toMatchObject({ valid: false, error: "Invalid cryptographic signature" });
  });
});
