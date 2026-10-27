/**
 * Spine MCP Gateway — Request Context
 *
 * Resolves the full request context for every MCP request:
 * identity, organization, account, work, permissions, connected connectors.
 */

export type SpineAccessProfile = "dev" | "customerzero" | "external";

export function resolveAccessProfile(
  tenantId: string,
  roles: string[] = [],
  profileClaim?: string
): SpineAccessProfile {
  if (profileClaim === "dev" || profileClaim === "customerzero" || profileClaim === "external") {
    return profileClaim;
  }
  if (tenantId === "dev" || tenantId === "local" || roles.includes("platform_owner")) {
    return "dev";
  }
  if (tenantId === "iw-customer-zero" || tenantId === "customer-zero") {
    return "customerzero";
  }
  return "external";
}

export interface SpineRequestContext {
  // Identity
  userId: string;
  tenantId: string;
  orgId?: string;
  clientId?: string;
  profile: SpineAccessProfile;

  // Account context
  accountId?: string;
  accountName?: string;

  // Work context
  workId?: string;
  workType?: string;

  // Permissions
  roles: string[];
  permissions: string[];
  allowedDomains: string[];
  allowedConnectors: string[];

  // Connected state
  connectedConnectors: string[];

  // Metadata
  authMethod: "oauth" | "api_key" | "service_token";
  authProvider?: string;
  sessionId?: string;
  requestId: string;
}

/**
 * Resolve request context from the incoming request.
 * This is the One Auth boundary — every request gets a full context.
 */
export async function resolveRequestContext(
  request: Request,
  env: {
    AUTH_SECRET?: string;
    JWKS_URL?: string;
    EDGE_DB?: D1Database;
    DATABASE_URL?: string;
    /** JSON map { "<jwt sub or email>": "<tenant_id>" } — per-principal tenant overrides. */
    TENANT_OVERRIDES?: string;
    /** Descope project id — enables access-key exchange for host principals. */
    DESCOPE_PROJECT_ID?: string;
    DESCOPE_BASE_URL?: string;
  }
): Promise<SpineRequestContext> {
  const requestId = crypto.randomUUID();

  // Extract auth token
  const authHeader = request.headers.get("Authorization");
  if (!authHeader) {
    throw new Error("Missing Authorization header");
  }

  const [scheme, token] = authHeader.split(" ");
  if (scheme !== "Bearer" || !token) {
    throw new Error("Invalid Authorization format");
  }

  // Resolve identity from token (JWT works without D1; api keys/service tokens need it)
  const identity = await resolveIdentity(token, env);

  // Extract optional context hints from headers
  const headerAccountId = request.headers.get("x-account-id") ?? undefined;
  const headerWorkId = request.headers.get("x-work-id") ?? undefined;
  const headerTenantId = request.headers.get("x-tenant-id") ?? undefined;
  const headerOrgId = request.headers.get("x-organization-id") ?? undefined;
  const headerClientId = request.headers.get("x-client-id") ?? undefined;

  // Enforce JWT/token claim precedence for security:
  const tenantId = identity.tenantId || headerTenantId || "spineworkspace";
  const orgId = identity.orgId ?? headerOrgId;
  const clientId = headerClientId;
  const accountId = headerAccountId ?? identity.defaultAccountId;

  // Resolve access profile (dev | customerzero | external)
  const profile = resolveAccessProfile(
    tenantId,
    identity.roles,
    identity.profileClaim
  );

  // Resolve connected connectors for this tenant
  const connectedConnectors = await resolveConnectedConnectors(tenantId, env);

  // Resolve allowed domains and connectors
  const { allowedDomains, allowedConnectors } = await resolvePermissions(
    identity.userId,
    tenantId,
    env
  );

  let effectivePermissions = identity.permissions;
  if (profile === "external") {
    // External profile enforcement (Kiro locked canon external.json)
    // Read-only, no admin/debug/mutation permissions
    effectivePermissions = identity.permissions.filter(
      (p) => !["write", "admin", "debug", "approve", "*"].includes(p)
    );
  }
  // Preserve business domain grants (sales, personal, account-success, etc.)
  const effectiveAllowedDomains = allowedDomains;

  return {
    userId: identity.userId,
    tenantId,
    orgId,
    clientId,
    profile,
    accountId,
    accountName: identity.defaultAccountName,
    workId: headerWorkId,
    roles: identity.roles,
    permissions: effectivePermissions,
    allowedDomains: effectiveAllowedDomains,
    allowedConnectors,
    connectedConnectors,
    authMethod: identity.authMethod,
    authProvider: identity.authProvider,
    sessionId: identity.sessionId,
    requestId,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Internal resolution helpers
// ─────────────────────────────────────────────────────────────────────────────

interface ResolvedIdentity {
  userId: string;
  tenantId: string;
  orgId?: string;
  profileClaim?: string;
  defaultAccountId?: string;
  defaultAccountName?: string;
  roles: string[];
  permissions: string[];
  authMethod: "oauth" | "api_key" | "service_token";
  authProvider?: string;
  sessionId?: string;
}

async function resolveIdentity(
  token: string,
  env: {
    AUTH_SECRET?: string;
    JWKS_URL?: string;
    EDGE_DB?: D1Database;
    TENANT_OVERRIDES?: string;
    DESCOPE_PROJECT_ID?: string;
    DESCOPE_BASE_URL?: string;
  }
): Promise<ResolvedIdentity> {
  // Database-backed token types require the identity store
  if ((token.startsWith("iw_") || token.startsWith("st_")) && !env.EDGE_DB) {
    throw new Error("Identity store not configured");
  }

  // Check if it's an API key
  if (token.startsWith("iw_")) {
    const keyRecord = (await env
      .EDGE_DB!.prepare(
        `SELECT user_id, tenant_id, roles, permissions FROM api_keys WHERE key_hash = ? AND status = 'active'`
      )
      .bind(await hashToken(token))
      .first()) as Record<string, unknown> | null;

    if (!keyRecord) {
      throw new Error("Invalid API key");
    }

    return {
      userId: keyRecord.user_id as string,
      tenantId: keyRecord.tenant_id as string,
      roles: JSON.parse((keyRecord.roles as string) ?? "[]"),
      permissions: JSON.parse((keyRecord.permissions as string) ?? "[]"),
      authMethod: "api_key",
    };
  }

  // Check if it's a service token
  if (token.startsWith("st_")) {
    const serviceRecord = (await env
      .EDGE_DB!.prepare(
        `SELECT service_id, tenant_id, capabilities FROM service_tokens WHERE token_hash = ? AND status = 'active'`
      )
      .bind(await hashToken(token))
      .first()) as Record<string, unknown> | null;

    if (!serviceRecord) {
      throw new Error("Invalid service token");
    }

    return {
      userId: serviceRecord.service_id as string,
      tenantId: serviceRecord.tenant_id as string,
      roles: ["service"],
      permissions: JSON.parse((serviceRecord.capabilities as string) ?? "[]"),
      authMethod: "service_token",
    };
  }

  // Otherwise, treat as OAuth JWT — HS256 service tokens via AUTH_SECRET,
  // asymmetric user tokens (Stack/Neon Auth, Descope) via JWKS_URL.
  let payload = await verifyJWT(token, env);
  let viaAccessKey = false;

  // One Auth host path: a non-JWT opaque token may be a Descope access key
  // (per-host machine credential, e.g. iw-host-<host>). Exchange it for a
  // session JWT and resolve claims from that — the host never holds a user
  // session, and every host principal is a distinct revocable Descope key.
  if (!payload && env.DESCOPE_PROJECT_ID && !token.includes(".")) {
    const exchanged = await exchangeDescopeAccessKey(token, env);
    if (exchanged) {
      payload = exchanged;
      viaAccessKey = true;
    }
  }
  if (!payload) {
    throw new Error("Invalid JWT token");
  }

  const claimTenant = (payload.tenant_id ??
    payload.dct ??
    payload.org_id ??
    payload.selected_team_id ??
    payload.aud) as string;
  // Per-principal tenant override — keyed on the verified `sub` (falls back to
  // `email`), so it cannot be forged or applied across users. Used when the
  // IdP's tenant claim can't be corrected at the source.
  let override: string | undefined;
  try {
    const map = env.TENANT_OVERRIDES
      ? (JSON.parse(env.TENANT_OVERRIDES) as Record<string, string>)
      : {};
    override = map[payload.sub as string] ?? map[payload.email as string];
  } catch {
    override = undefined;
  }

  // Descope tenant-scoped roles/permissions live under `tenants.<dct>` rather
  // than the top-level claims — merge them so a tenant-associated user isn't
  // resolved as role-less.
  const tenantClaims =
    (payload.tenants as Record<string, { roles?: string[]; permissions?: string[] }> | undefined)?.[
      payload.dct as string
    ] ?? {};

  return {
    userId: payload.sub as string,
    tenantId: override ?? claimTenant,
    orgId: payload.org_id as string | undefined,
    profileClaim: (payload.profile ?? payload.access_profile) as string | undefined,
    defaultAccountId: payload.default_account_id as string | undefined,
    defaultAccountName: payload.default_account_name as string | undefined,
    roles: [...((payload.roles as string[]) ?? []), ...(tenantClaims.roles ?? [])],
    permissions: [
      ...((payload.permissions as string[]) ?? []),
      ...(tenantClaims.permissions ?? []),
    ],
    authMethod: "oauth",
    authProvider: (payload.auth_provider as string | undefined) ??
      (viaAccessKey ? "descope-accesskey" : undefined),
    sessionId: payload.session_id as string | undefined,
  };
}

async function resolveConnectedConnectors(
  tenantId: string,
  env: { EDGE_DB?: D1Database }
): Promise<string[]> {
  if (!env.EDGE_DB) return [];

  const providers = new Set<string>();

  try {
    const rows = await env.EDGE_DB.prepare(
      `SELECT provider FROM connections WHERE tenant_id = ? AND status = 'connected'`
    )
      .bind(tenantId)
      .all();
    for (const r of rows.results ?? []) {
      const p = (r as { provider?: string }).provider;
      if (p) providers.add(p);
    }
  } catch {
    // connections table may be absent
  }

  try {
    const tcRows = await env.EDGE_DB.prepare(
      `SELECT provider, connector_id FROM tenant_connections WHERE tenant_id = ? AND status = 'healthy' AND (authorization_status = 'active' OR authorization_status IS NULL)`
    )
      .bind(tenantId)
      .all();
    for (const r of tcRows.results ?? []) {
      const p = (r as any).provider || (r as any).connector_id;
      if (p) providers.add(p);
    }
  } catch {
    // tenant_connections table may be absent
  }

  return Array.from(providers);
}

async function resolvePermissions(
  userId: string,
  tenantId: string,
  env: { EDGE_DB?: D1Database }
): Promise<{ allowedDomains: string[]; allowedConnectors: string[] }> {
  if (!env.EDGE_DB) {
    return { allowedDomains: [], allowedConnectors: [] };
  }

  const userRecord = await env.EDGE_DB.prepare(
    `SELECT allowed_domains, allowed_connectors FROM user_permissions WHERE user_id = ? AND tenant_id = ?`
  )
    .bind(userId, tenantId)
    .first();

  if (!userRecord) {
    return { allowedDomains: [], allowedConnectors: [] };
  }

  const record = userRecord as { allowed_domains: string; allowed_connectors: string };
  return {
    allowedDomains: JSON.parse(record.allowed_domains ?? "[]"),
    allowedConnectors: JSON.parse(record.allowed_connectors ?? "[]"),
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Crypto helpers
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Exchange a Descope access key for a session JWT and return its claims.
 * Auth: `Bearer <projectId>:<accessKey>` against the project's base URL
 * (defaults to api.descope.com). Returns null on any failure — the caller
 * falls through to the standard "invalid token" path.
 */
async function exchangeDescopeAccessKey(
  accessKey: string,
  env: { DESCOPE_PROJECT_ID?: string; DESCOPE_BASE_URL?: string }
): Promise<Record<string, unknown> | null> {
  const base = (env.DESCOPE_BASE_URL || "https://api.descope.com").replace(/\/+$/, "");
  try {
    const res = await fetch(`${base}/v1/auth/accesskey/exchange`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.DESCOPE_PROJECT_ID}:${accessKey}`,
        "Content-Type": "application/json",
      },
      body: "{}",
    });
    if (!res.ok) return null;
    const body = (await res.json()) as { sessionJwt?: string };
    if (!body.sessionJwt) return null;
    const parts = body.sessionJwt.split(".");
    if (parts.length !== 3) return null;
    return JSON.parse(base64UrlDecode(parts[1]));
  } catch {
    return null;
  }
}

async function hashToken(token: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function base64UrlToBytes(input: string): Uint8Array {
  const b64 = input.replace(/-/g, "+").replace(/_/g, "/");
  const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
  const bin = atob(padded);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function base64UrlDecode(input: string): string {
  return new TextDecoder().decode(base64UrlToBytes(input));
}

// JWKS cache — keyed by JWKS URL, refreshed after TTL or on unknown kid
const JWKS_TTL_MS = 5 * 60 * 1000;
const jwksCache = new Map<string, { keys: JsonWebKey[]; fetchedAt: number }>();

interface JsonWebKey {
  kty: string;
  kid?: string;
  use?: string;
  alg?: string;
  crv?: string;
  x?: string;
  y?: string;
  n?: string;
  e?: string;
}

async function fetchJwks(jwksUrl: string): Promise<JsonWebKey[]> {
  const cached = jwksCache.get(jwksUrl);
  if (cached && Date.now() - cached.fetchedAt < JWKS_TTL_MS) {
    return cached.keys;
  }

  const res = await fetch(jwksUrl);
  if (!res.ok) throw new Error(`JWKS fetch failed: ${res.status}`);
  const body = (await res.json()) as { keys?: JsonWebKey[] };
  const keys = body.keys ?? [];
  jwksCache.set(jwksUrl, { keys, fetchedAt: Date.now() });
  return keys;
}

async function verifyWithJwks(
  header: Record<string, unknown>,
  signingInput: string,
  signature: Uint8Array,
  jwksUrl: string
): Promise<boolean> {
  const alg = header.alg as string;
  const kid = header.kid as string | undefined;

  let keys = await fetchJwks(jwksUrl);
  let jwk = keys.find(
    (k) => (kid ? k.kid === kid : true) && (k.alg === alg || k.use === "sig" || !k.alg)
  );

  // Unknown kid — key may have rotated; refresh once
  if (!jwk) {
    jwksCache.delete(jwksUrl);
    keys = await fetchJwks(jwksUrl);
    jwk = keys.find((k) => (kid ? k.kid === kid : true));
  }
  if (!jwk) return false;

  const algorithm =
    alg === "ES256"
      ? { name: "ECDSA", namedCurve: "P-256" }
      : alg === "RS256"
        ? { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }
        : null;
  if (!algorithm) return false;

  const key = await crypto.subtle.importKey("jwk", jwk as globalThis.JsonWebKey, algorithm, false, [
    "verify",
  ]);

  const verifyAlg = alg === "ES256" ? { name: "ECDSA", hash: "SHA-256" } : algorithm;

  return crypto.subtle.verify(verifyAlg, key, signature, new TextEncoder().encode(signingInput));
}

async function verifyJWT(
  token: string,
  env: { AUTH_SECRET?: string; JWKS_URL?: string }
): Promise<Record<string, unknown> | null> {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const [headerB64, payloadB64, signatureB64] = parts;
    const header = JSON.parse(base64UrlDecode(headerB64));
    const signature = base64UrlToBytes(signatureB64);
    const signingInput = `${headerB64}.${payloadB64}`;

    let valid = false;
    if (header.alg === "HS256") {
      if (!env.AUTH_SECRET) return null;
      const key = await crypto.subtle.importKey(
        "raw",
        new TextEncoder().encode(env.AUTH_SECRET),
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["verify"]
      );
      valid = await crypto.subtle.verify(
        "HMAC",
        key,
        signature,
        new TextEncoder().encode(signingInput)
      );
    } else if ((header.alg === "ES256" || header.alg === "RS256") && env.JWKS_URL) {
      // JWKS_URL may be a comma-separated list of issuers (Descope, Stack/Neon Auth, ...)
      for (const jwksUrl of env.JWKS_URL.split(",")
        .map((u) => u.trim())
        .filter(Boolean)) {
        try {
          if (await verifyWithJwks(header, signingInput, signature, jwksUrl)) {
            valid = true;
            break;
          }
        } catch {
          // Try the next JWKS source
        }
      }
    } else {
      return null;
    }
    if (!valid) return null;

    const payload = JSON.parse(base64UrlDecode(payloadB64));
    if (payload.exp && payload.exp < Date.now() / 1000) {
      return null; // Expired
    }

    return payload;
  } catch {
    return null;
  }
}
