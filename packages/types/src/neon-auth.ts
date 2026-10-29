/**
 * Product session verification for Neon Auth (managed Better Auth).
 *
 * The issuer base URL comes from NEON_AUTH_BASE_URL. The JWKS document is
 * `${NEON_AUTH_BASE_URL}/.well-known/jwks.json`. Do not hardcode the host.
 */

export interface NeonAuthClaims {
  sub: string;
  email?: string;
  name?: string;
  role?: string;
  exp?: number;
  iat?: number;
  iss?: string;
  tenantId?: string;
}

interface NeonJwk {
  kty?: string;
  kid?: string;
  crv?: string;
  x?: string;
}

const JWKS_TTL_MS = 10 * 60 * 1000;
const jwksCache = new Map<string, { at: number; keys: NeonJwk[] }>();

export function clearNeonAuthJwksCache(): void {
  jwksCache.clear();
}

export function normalizeNeonAuthBaseUrl(value: string | undefined | null): string | null {
  const raw = (value ?? "").trim();
  if (!raw) return null;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash) return null;
  url.pathname = url.pathname.replace(/\/+$/, "");
  return url.toString().replace(/\/$/, "");
}

const PRODUCT_AUTH_ORIGINS = [
  "https://auth.spineworkspace.com",
  "https://app.spineworkspace.com",
  "https://spineworkspace.com",
  "https://www.spineworkspace.com",
] as const;

/** Origin sent to Neon Auth. Only the configured product hosts are trusted. */
export function productAuthOrigin(candidate?: string | null): string {
  const value = (candidate ?? "").trim().replace(/\/$/, "");
  if ((PRODUCT_AUTH_ORIGINS as readonly string[]).includes(value)) return value;
  return "https://app.spineworkspace.com";
}

export function neonAuthJwksUrl(baseUrl: string): string {
  return `${baseUrl}/.well-known/jwks.json`;
}

function issuerAllowed(iss: string | undefined, baseUrl: string): boolean {
  if (!iss) return true;
  if (iss === baseUrl) return true;
  try {
    return new URL(iss).origin === new URL(baseUrl).origin && (iss === new URL(baseUrl).origin || iss === baseUrl);
  } catch {
    return false;
  }
}

function audienceAllowed(aud: unknown, baseUrl: string): boolean {
  const values = Array.isArray(aud) ? aud : aud ? [aud] : [];
  if (values.length === 0) return true;
  const origin = new URL(baseUrl).origin;
  return values.some((value) => value === baseUrl || value === origin);
}

function bytesFromBase64Url(value: string): ArrayBuffer {
  const b64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
  const binary = atob(padded);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return buffer;
}

function decodeJson<T>(segment: string): T {
  return JSON.parse(new TextDecoder().decode(bytesFromBase64Url(segment))) as T;
}

function tenantFromPayload(payload: Record<string, unknown>): string | undefined {
  if (typeof payload.dct === "string" && payload.dct) return payload.dct;
  if (typeof payload.tenant_id === "string" && payload.tenant_id) return payload.tenant_id;
  const tenants = payload.tenants;
  if (Array.isArray(tenants)) {
    const first = tenants.find((item) => typeof item === "string" || (item && typeof item === "object"));
    if (typeof first === "string") return first;
    if (first && typeof first === "object" && typeof (first as { id?: unknown }).id === "string") {
      return (first as { id: string }).id;
    }
  }
  if (tenants && typeof tenants === "object") {
    const key = Object.keys(tenants as Record<string, unknown>)[0];
    if (key) return key;
  }
  return undefined;
}

async function fetchJwks(baseUrl: string, fetchImpl: typeof fetch): Promise<NeonJwk[]> {
  const cached = jwksCache.get(baseUrl);
  if (cached && Date.now() - cached.at < JWKS_TTL_MS) return cached.keys;
  const response = await fetchImpl(neonAuthJwksUrl(baseUrl), { headers: { accept: "application/json" } });
  if (!response.ok) return [];
  const body = (await response.json()) as { keys?: NeonJwk[] };
  const keys = Array.isArray(body.keys) ? body.keys : [];
  jwksCache.set(baseUrl, { at: Date.now(), keys });
  return keys;
}

async function verifyEd25519(signingInput: string, signature: string, jwk: NeonJwk): Promise<boolean> {
  if (jwk.kty !== "OKP" || !jwk.x || (jwk.crv && jwk.crv !== "Ed25519")) return false;
  const key = await crypto.subtle.importKey(
    "jwk",
    { kty: "OKP", crv: "Ed25519", x: jwk.x },
    { name: "Ed25519" },
    false,
    ["verify"]
  );
  const encoded = new TextEncoder().encode(signingInput);
  const data = new ArrayBuffer(encoded.byteLength);
  new Uint8Array(data).set(encoded);
  return crypto.subtle.verify({ name: "Ed25519" }, key, bytesFromBase64Url(signature), data);
}

/** Verify a Neon Auth session JWT against the configured issuer's JWKS. */
export async function verifyNeonAuthJwt(
  token: string,
  baseUrlInput: string,
  options: { fetchImpl?: typeof fetch; now?: number } = {}
): Promise<NeonAuthClaims | null> {
  const baseUrl = normalizeNeonAuthBaseUrl(baseUrlInput);
  if (!baseUrl) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  let header: { alg?: string; kid?: string };
  let payload: Record<string, unknown>;
  try {
    header = decodeJson(parts[0]);
    payload = decodeJson(parts[1]);
  } catch {
    return null;
  }
  if (header.alg !== "EdDSA") return null;
  const iss = typeof payload.iss === "string" ? payload.iss : undefined;
  if (!issuerAllowed(iss, baseUrl)) return null;
  if (!audienceAllowed(payload.aud, baseUrl)) return null;
  const now = options.now ?? Math.floor(Date.now() / 1000);
  const exp = typeof payload.exp === "number" ? payload.exp : 0;
  if (!exp || exp <= now) return null;
  if (typeof payload.nbf === "number" && payload.nbf > now) return null;
  const sub = typeof payload.sub === "string" ? payload.sub : "";
  if (!sub) return null;
  let keys: NeonJwk[];
  try {
    keys = await fetchJwks(baseUrl, options.fetchImpl ?? fetch);
  } catch {
    return null;
  }
  const jwk = header.kid ? keys.find((key) => key.kid === header.kid) : keys.length === 1 ? keys[0] : undefined;
  if (!jwk) return null;
  const valid = await verifyEd25519(`${parts[0]}.${parts[1]}`, parts[2], jwk).catch(() => false);
  if (!valid) return null;
  return {
    sub,
    email: typeof payload.email === "string" ? payload.email : undefined,
    name: typeof payload.name === "string" ? payload.name : undefined,
    role: typeof payload.role === "string" ? payload.role : undefined,
    exp,
    iat: typeof payload.iat === "number" ? payload.iat : undefined,
    iss,
    tenantId: tenantFromPayload(payload),
  };
}

function jwtFromUnknown(value: unknown): string | null {
  return typeof value === "string" && value.split(".").length === 3 ? value : null;
}

function readPath(body: unknown, path: string[]): unknown {
  let current = body;
  for (const key of path) {
    if (!current || typeof current !== "object") return undefined;
    current = (current as Record<string, unknown>)[key];
  }
  return current;
}

export function readNeonAccessToken(body: unknown, headers?: Headers): string | null {
  const headerToken = headers?.get("set-auth-jwt")?.trim();
  const fromHeader = jwtFromUnknown(headerToken);
  if (fromHeader) return fromHeader;
  return (
    jwtFromUnknown(readPath(body, ["session", "access_token"])) ||
    jwtFromUnknown(readPath(body, ["data", "session", "access_token"])) ||
    jwtFromUnknown(readPath(body, ["token"])) ||
    jwtFromUnknown(readPath(body, ["data", "token"]))
  );
}

function setCookieHeader(response: Response): string {
  const withList = response.headers as Headers & { getSetCookie?: () => string[] };
  const listed = typeof withList.getSetCookie === "function" ? withList.getSetCookie() : [];
  const single = response.headers.get("set-cookie");
  const raw = listed.length > 0 ? listed : single ? [single] : [];
  return raw
    .map((cookie) => cookie.split(";")[0]?.trim() ?? "")
    .filter((part) => part.length > 0)
    .join("; ");
}

export async function requestNeonSessionJwt(input: {
  baseUrl: string;
  email: string;
  password: string;
  mode?: "sign-in" | "sign-up";
  name?: string;
  origin?: string;
  fetchImpl?: typeof fetch;
}): Promise<{ jwt: string } | { error: "sign_in_failed" | "identity_not_configured" }> {
  const baseUrl = normalizeNeonAuthBaseUrl(input.baseUrl);
  if (!baseUrl) return { error: "identity_not_configured" };
  const fetchImpl = input.fetchImpl ?? fetch;
  const mode = input.mode === "sign-up" ? "sign-up" : "sign-in";
  const headers: Record<string, string> = {
    "content-type": "application/json",
    accept: "application/json",
    origin: productAuthOrigin(input.origin),
  };
  let response: Response;
  try {
    response = await fetchImpl(`${baseUrl}/${mode}/email`, {
      method: "POST",
      headers,
      body: JSON.stringify(
        mode === "sign-up"
          ? { email: input.email, password: input.password, name: input.name || input.email }
          : { email: input.email, password: input.password }
      ),
    });
  } catch {
    return { error: "sign_in_failed" };
  }
  if (!response.ok) return { error: "sign_in_failed" };
  const body = await response.json().catch(() => null);
  const direct = readNeonAccessToken(body, response.headers);
  if (direct) return { jwt: direct };
  const cookie = setCookieHeader(response);
  if (!cookie) return { error: "sign_in_failed" };
  let tokenResponse: Response;
  try {
    tokenResponse = await fetchImpl(`${baseUrl}/token`, {
      method: "GET",
      headers: { accept: "application/json", cookie, origin: productAuthOrigin(input.origin) },
    });
  } catch {
    return { error: "sign_in_failed" };
  }
  if (!tokenResponse.ok) return { error: "sign_in_failed" };
  const tokenBody = await tokenResponse.json().catch(() => null);
  const jwt = readNeonAccessToken(tokenBody, tokenResponse.headers);
  return jwt ? { jwt } : { error: "sign_in_failed" };
}
