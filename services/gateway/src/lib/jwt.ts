/**
 * Secure JWT Helper using Web Crypto APIs.
 * Product sessions are Neon Auth EdDSA JWTs. Gateway-issued tokens stay RS256/HS256.
 */

import { normalizeNeonAuthBaseUrl, verifyNeonAuthJwt } from "@spineworkspace/types";

export interface JWTPayload {
  iss: string;
  aud: string;
  sub: string;
  tenant_id: string;
  role: string;
  scope: string;
  exp: number;
  iat: number;
  nbf?: number;
  [key: string]: any;
}

// Canonical Public JWK used for token verification
export const PUBLIC_JWK = {
  kty: "RSA",
  n: "3wfpKSMezv56_-NVER1VBruZeNPJwKgbuVDIDDZ4HrgZXPqR0ng5MYiKl4jvwoWhFTGccD9CPVARh9o7bisECXnUJb9lOaFkxhTNlUz-zvg4Ghlbw855hLB_HNtm5xAicrvk8oU1iZ3aXfw4CinvuReutsXnvf4r7-gTOUfFRUmSr_Ri0Oo_IeGtz81ef31nORG6C-PMGnWRMiuIM2zYS2m0mKQEr-gMIxFdXSJRzLP-OMeJahH-rfGgM40RpUEB2yO3MWZ1oDgoSuqIl6Gv_p06XRs3WsXXAHalA41HZDEdMi_PJfnkpaa71pDuHLnEWy0ZLgetymlyZXBOxg5NhQ",
  e: "AQAB",
  kid: "iw-oauth-key-1",
  alg: "RS256",
  use: "sig",
};

// Descope public key for JWT verification (fetched from JWKS endpoint)
export const DESCOPE_PUBLIC_JWK = {
  kty: "RSA",
  n: "0FsSD0yzrKT_GVhkEOPSdDKfkq_liyeHSshpkqPsx3_rzkDiX3CMhxqWdRUJmS8hG4ReipWrBdwSXV4Qdo_XiXwTNRkUcfkB-OGg4x9GbpeolVk3ki_8GnK-ihUxUBS_ajKjCw17szdEecrtBGm76HAEN7RwWi1sa-P2ZPaCzo4URQjosyRMXyD0tEaF8XsOxGHREncbCqliWnI2GQO3b6CVHj0tYyFkLpK1_-uhGLV3doR5ZR3SOLhs5ee651-sCp1JLWuFCKTZseaSBJm9jKdg0f_DhV4g9t5WnWQA7hprEvCmanL9G6YbJ_xGAIIChqsH1hwTUBEQsJJkdQ3DEQ",
  e: "AQAB",
  kid: "SK3JXSS8f3cTylSYVlyhYhHAMIHA1",
  alg: "RS256",
  use: "sig",
};

// Base64URL encoding/decoding helper utilities
function base64UrlEncode(str: string): string {
  return btoa(str).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
}

function base64UrlDecode(str: string): string {
  const b64 = str.replace(/-/g, "+").replace(/_/g, "/");
  const pad = b64.length % 4;
  const padded = pad ? b64 + "=".repeat(4 - pad) : b64;
  return atob(padded);
}

function arrayBufferToBase64Url(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return base64UrlEncode(binary);
}

function base64UrlToArrayBuffer(base64url: string): ArrayBuffer {
  const binary = base64UrlDecode(base64url);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return buffer;
}

// HS256 signing/verification keys MUST come from env bindings — a literal in
// source is a forgeable-signing-material leak (security: removed 2026-09-28).

/**
 * Sign a JWT payload using RS256 with private key, or HS256 with secret key
 */
export async function signJWT(
  payload: Omit<JWTPayload, "iat">,
  privateJwkInput?: string | any,
  hs256SecretInput?: string | any
): Promise<string> {
  let privateJwkJson = "";
  if (privateJwkInput) {
    if (typeof privateJwkInput === "string") {
      privateJwkJson = privateJwkInput;
    } else if (typeof privateJwkInput.get === "function") {
      try {
        privateJwkJson = (await privateJwkInput.get()) || "";
      } catch {
        privateJwkJson = "";
      }
    }
  }

  const fullPayload = {
    ...payload,
    iat: Math.floor(Date.now() / 1000),
  } as JWTPayload;

  if (privateJwkJson) {
    // RS256 with JWK
    try {
      const privateJwk = JSON.parse(privateJwkJson);
      const header = {
        alg: "RS256",
        typ: "JWT",
        kid: privateJwk.kid || "iw-oauth-key-1",
      };

      const headerB64 = base64UrlEncode(JSON.stringify(header));
      const payloadB64 = base64UrlEncode(JSON.stringify(fullPayload));
      const signingData = `${headerB64}.${payloadB64}`;
      const dataBytes = new TextEncoder().encode(signingData);

      const cryptoKey = await crypto.subtle.importKey(
        "jwk",
        privateJwk,
        { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
        false,
        ["sign"]
      );

      const signature = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", cryptoKey, dataBytes);

      const signatureB64 = arrayBufferToBase64Url(signature);
      return `${signingData}.${signatureB64}`;
    } catch {
      // Fallback to HS256 if JWK parse fails
    }
  }

  // HS256 edge signing — only against an env-bound secret, never a literal.
  let hs256Secret = "";
  if (typeof hs256SecretInput === "string") {
    hs256Secret = hs256SecretInput;
  } else if (hs256SecretInput && typeof hs256SecretInput.get === "function") {
    try {
      hs256Secret = (await hs256SecretInput.get()) || "";
    } catch {
      hs256Secret = "";
    }
  }
  if (!hs256Secret) {
    throw new Error("JWT signing requires OAUTH_PRIVATE_KEY or OAUTH_HS256_SECRET");
  }

  const header = {
    alg: "HS256",
    typ: "JWT",
    kid: "iw-edge-key-1",
  };

  const headerB64 = base64UrlEncode(JSON.stringify(header));
  const payloadB64 = base64UrlEncode(JSON.stringify(fullPayload));
  const signingData = `${headerB64}.${payloadB64}`;
  const dataBytes = new TextEncoder().encode(signingData);

  const keyBytes = new TextEncoder().encode(hs256Secret);
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    keyBytes,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const signature = await crypto.subtle.sign("HMAC", cryptoKey, dataBytes);
  const signatureB64 = arrayBufferToBase64Url(signature);
  return `${signingData}.${signatureB64}`;
}

export interface VerifyJWTOptions {
  /** Trusted Descope project (env DESCOPE_PROJECT_ID). Descope-issued tokens
   *  from any other project — or when unset — are rejected. */
  descopeProjectId?: string;
  /** Product session issuer. JWKS is `${NEON_AUTH_BASE_URL}/.well-known/jwks.json`. */
  neonAuthBaseUrl?: string;
}

/**
 * Project id from a Descope issuer: `https://api.descope.com/v1/apps/<P>` or
 * `…/v1/apps/agentic/<P>/<server>`. Returns "" for anything else.
 */
function audienceValues(aud: unknown): string[] {
  if (typeof aud === "string" && aud.length > 0) return [aud];
  if (Array.isArray(aud)) return aud.filter((value): value is string => typeof value === "string" && value.length > 0);
  return [];
}

function audienceErrorValue(aud: unknown): string {
  const values = audienceValues(aud);
  return values.length > 0 ? values.join(",") : "missing";
}

/** No `aud` is allowed. A present `aud` must be the expected audience, a SpineWorkspace/Descope URL, or the Descope project id carried by `iss`. */
export function descopeAudienceAllowed(aud: unknown, iss: string | undefined, expectedAudience: string): boolean {
  const values = audienceValues(aud);
  if (values.length === 0) return true;
  const issuerProject = iss ? descopeIssuerProjectId(iss) : "";
  return values.some(
    (value) =>
      value === expectedAudience ||
      value.includes("spineworkspace") ||
      value.includes("descope") ||
      (issuerProject.length > 0 && value === issuerProject)
  );
}

export function descopeIssuerProjectId(iss: string): string {
  try {
    const u = new URL(iss);
    if (u.hostname !== "descope.com" && !u.hostname.endsWith(".descope.com")) return "";
    const parts = u.pathname.split("/").filter(Boolean); // v1, apps, [agentic], P, ...
    const i = parts.indexOf("apps");
    if (i < 0) return "";
    const next = parts[i + 1] === "agentic" ? parts[i + 2] : parts[i + 1];
    return next || "";
  } catch {
    return "";
  }
}

const descopeJwksCache = new Map<string, { at: number; keys: JsonWebKey[] }>();
const DESCOPE_JWKS_TTL_MS = 10 * 60 * 1000;

/** Fetch the configured project's JWKS (cached per isolate) and pick the key by kid. */
async function descopeJwkForKid(projectId: string, kid?: string): Promise<JsonWebKey | null> {
  let entry = descopeJwksCache.get(projectId);
  if (!entry || Date.now() - entry.at > DESCOPE_JWKS_TTL_MS) {
    try {
      const res = await fetch(`https://api.descope.com/${encodeURIComponent(projectId)}/.well-known/jwks.json`);
      if (!res.ok) return null;
      const jwks = (await res.json()) as { keys?: JsonWebKey[] };
      entry = { at: Date.now(), keys: jwks.keys || [] };
      descopeJwksCache.set(projectId, entry);
    } catch {
      return null;
    }
  }
  const keys = entry.keys;
  if (kid) return keys.find((k) => (k as { kid?: string }).kid === kid) || null;
  return keys.length === 1 ? keys[0] : null;
}

/**
 * Verify a JWT token signature and return the verified payload if valid
 */
export async function verifyJWT(
  token: string,
  expectedIssuer: string = "https://auth.spineworkspace.com",
  expectedAudience: string = "https://mcp.spineworkspace.com",
  publicJwkOverride?: JsonWebKey,
  hs256SecretInput?: string | { get(): Promise<string> },
  options: VerifyJWTOptions = {}
): Promise<{ valid: boolean; payload?: JWTPayload; error?: string }> {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) {
      return { valid: false, error: "Invalid token format" };
    }

    const [headerB64, payloadB64, signatureB64] = parts;
    const header = JSON.parse(base64UrlDecode(headerB64));
    const payload = JSON.parse(base64UrlDecode(payloadB64)) as JWTPayload;

    if (header.alg === "EdDSA") {
      const baseUrl = normalizeNeonAuthBaseUrl(options.neonAuthBaseUrl);
      if (!baseUrl) return { valid: false, error: "Neon Auth issuer is not configured" };
      const claims = await verifyNeonAuthJwt(token, baseUrl);
      if (!claims) return { valid: false, error: "Invalid Neon Auth session" };
      return {
        valid: true,
        payload: {
          ...payload,
          iss: claims.iss || baseUrl,
          sub: claims.sub,
          email: claims.email,
          name: claims.name,
          tenant_id: claims.tenantId || payload.tenant_id || "",
          role: claims.role && claims.role !== "authenticated" ? claims.role : payload.role || "",
          exp: claims.exp || payload.exp,
        },
      };
    }

    // Verify standard claims
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp && now > payload.exp) {
      return { valid: false, error: "Token expired" };
    }
    if (payload.nbf && now < payload.nbf) {
      return { valid: false, error: "Token not active yet" };
    }
    // Accept Descope issuer (https://api.descope.com/v1/apps/...) or SpineWorkspace issuer
    if (payload.iss && payload.iss !== expectedIssuer && !payload.iss.includes("spineworkspace") && !payload.iss.includes("descope")) {
      return { valid: false, error: `Invalid issuer: ${payload.iss}` };
    }
    // Descope session tokens set `aud` to the project id (the OIDC client id).
    // That id does not contain "descope". Accept it only when it matches the
    // project named by a Descope issuer; the project-binding check below still
    // requires that project to be this deployment's DESCOPE_PROJECT_ID.
    if (!descopeAudienceAllowed(payload.aud, payload.iss, expectedAudience)) {
      return { valid: false, error: `Invalid audience: ${audienceErrorValue(payload.aud)}` };
    }

    const dataBytes = new TextEncoder().encode(`${headerB64}.${payloadB64}`);
    const signatureBytes = base64UrlToArrayBuffer(signatureB64);

    if (header.alg === "HS256") {
      // Verified only against an env-bound secret — never a literal. Missing
      // secret → reject (the previous committed-fallback path allowed forgery).
      const hs256Secret =
        typeof hs256SecretInput === "string"
          ? hs256SecretInput
          : hs256SecretInput && typeof hs256SecretInput.get === "function"
            ? await hs256SecretInput.get().catch(() => "")
            : "";
      if (!hs256Secret) {
        return { valid: false, error: "HS256 verification requires OAUTH_HS256_SECRET" };
      }
      const keyBytes = new TextEncoder().encode(hs256Secret);
      const cryptoKey = await crypto.subtle.importKey(
        "raw",
        keyBytes,
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["verify"]
      );

      const isValid = await crypto.subtle.verify("HMAC", cryptoKey, signatureBytes, dataBytes);
      if (!isValid) {
        return { valid: false, error: "Invalid HMAC signature" };
      }
      return { valid: true, payload };
    }

    // RS256 verification
    // Fetch Descope's public key when issuer is Descope
    let verificationKey = publicJwkOverride || PUBLIC_JWK;
    if (payload.iss && payload.iss.includes("descope")) {
      if (normalizeNeonAuthBaseUrl(options.neonAuthBaseUrl)) {
        return { valid: false, error: "Descope is not the product identity provider" };
      }
      // Descope-issued tokens are trusted ONLY for the deployment's configured
      // project (env DESCOPE_PROJECT_ID). Previously the JWKS project was taken
      // from the token's own `iss`, so a JWT minted by ANY Descope project
      // (including an attacker's, or the retired P3HJ… project) verified here.
      const trustedProject = (options.descopeProjectId || "").trim();
      if (!trustedProject) {
        return { valid: false, error: "Descope-issued token but no trusted DESCOPE_PROJECT_ID configured" };
      }
      if (descopeIssuerProjectId(payload.iss) !== trustedProject) {
        return { valid: false, error: "Descope issuer is not the configured project" };
      }
      const jwk = await descopeJwkForKid(trustedProject, header.kid);
      if (!jwk) {
        return { valid: false, error: "Descope signing key not found for configured project" };
      }
      verificationKey = jwk;
    }

    const cryptoKey = await crypto.subtle.importKey(
      "jwk",
      verificationKey,
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
      false,
      ["verify"]
    );

    const isValid = await crypto.subtle.verify(
      "RSASSA-PKCS1-v1_5",
      cryptoKey,
      signatureBytes,
      dataBytes
    );

    if (!isValid) {
      return { valid: false, error: "Invalid cryptographic signature" };
    }

    return { valid: true, payload };
  } catch (err: any) {
    return { valid: false, error: err.message || String(err) };
  }
}
