/**
 * OAuth 2.0 authorization server for MCP clients.
 * Issues RS256 JWTs via the shared gateway JWT helper.
 * Supports: authorization_code, client_credentials, refresh_token grants.
 * Client registry backed by D1 (oauth_clients table).
 *
 * User membership binding: Consent is bound to an authenticated Neon Auth principal.
 * When MCP_EXTERNAL_OAUTH_ENABLED=true, the browser signs in through Neon Auth
 * and the verified session selects the workspace.
 */

import { neonAuthBaseUrlFromEnv, normalizeNeonAuthBaseUrl, verifyNeonAuthJwt } from "@spineworkspace/types";
import { signJWT, PUBLIC_JWK } from "../../../gateway/src/lib/jwt";
import { MCP_OAUTH_SCOPES, resolveRequestedMcpResource } from "./oauth-constants";
import {
  getClient,
  hashClientSecret,
  verifyClientSecret,
  isRedirectUriAllowed,
  resolveScopes,
  validateUserTenantAccess,
} from "./oauth-clients";
import { resolveAccessMembership } from "./access-membership";
import { issueRefreshToken, consumeRefreshToken } from "./oauth-refresh";

type OAuthStore = {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
  delete(key: string): Promise<void>;
};

export type OAuthAuthServerEnv = {
  OAUTH_ISSUER?: string;
  OAUTH_RESOURCE?: string;
  OAUTH_PRIVATE_KEY?: string;
  OAUTH_HS256_SECRET?: string | { get(): Promise<string> };
  OAUTH_STATE_KV?: OAuthStore;
  MCP_IDEMPOTENCY?: OAuthStore;
  DB?: D1Database;
  MCP_EXTERNAL_OAUTH_ENABLED?: string;
  NEON_AUTH_URL?: string;
  NEON_AUTH_BASE_URL?: string;
  WEB_APP_URL?: string;
};

function publicOAuthEnabled(env: OAuthAuthServerEnv): boolean {
  return (env.MCP_EXTERNAL_OAUTH_ENABLED || "").trim().toLowerCase() === "true";
}

function oauthStore(env: OAuthAuthServerEnv): OAuthStore | undefined {
  return env.OAUTH_STATE_KV || env.MCP_IDEMPOTENCY;
}

function issuerForRequest(url: URL, env: OAuthAuthServerEnv): string {
  return (env.OAUTH_ISSUER || `https://${url.hostname}`).replace(/\/$/, "");
}

function resourceForRequest(url: URL, env: OAuthAuthServerEnv): string {
  const host = url.hostname;
  if (env.OAUTH_RESOURCE) return env.OAUTH_RESOURCE.replace(/\/$/, "");
  if (host.startsWith("auth.")) return `https://${host.replace("auth.", "mcp.")}`;
  return `https://${host}`;
}

// Neon Auth verifies the human identity. D1 membership selects a workspace.
function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch] ?? ch
  ));
}

function webAppUrl(env: OAuthAuthServerEnv, path = ""): string | null {
  if (!env.WEB_APP_URL) return null;
  try {
    const url = new URL(env.WEB_APP_URL);
    const local = url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname);
    if ((url.protocol !== "https:" && !local) || url.username || url.password) return null;
    return `${url.origin}${path}`;
  } catch {
    return null;
  }
}

function onboardingGuidance(env: OAuthAuthServerEnv): string {
  const appUrl = webAppUrl(env);
  return `No active workspace membership. Sign in${appUrl ? ` at ${appUrl}` : " to the workbench"} and complete onboarding, then restart this host connection.`;
}

function renderNeonLoginHtml(txnId: string, env: OAuthAuthServerEnv, error = ""): string {
  const message = error ? '<p role="alert">' + escapeHtml(error) + '</p>' : "";
  const signup = webAppUrl(env, "/signup");
  return '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Sign in</title></head><body>' +
    '<h1>Sign in to SpineWorkspace</h1>' + message +
    '<form method="POST" action="/oauth/login">' +
    '<input type="hidden" name="txn" value="' + escapeHtml(txnId) + '">' +
    '<label>Email <input name="email" type="email" autocomplete="username" required></label>' +
    '<label>Password <input name="password" type="password" autocomplete="current-password" required></label>' +
    '<button type="submit">Sign in</button></form>' +
    `<p>New here? ${signup ? `<a href="${escapeHtml(signup)}">Create and verify an account</a>` : "Create and verify an account in the workbench"}, then restart this connection.</p>` +
    '</body></html>';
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

function readNeonAccessToken(body: unknown, headers?: Headers): string | null {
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

async function requestNeonSessionJwt(input: {
  baseUrl: string;
  email: string;
  password: string;
  origin: string;
  fetchImpl?: typeof fetch;
}): Promise<{ jwt: string } | { error: "sign_in_failed" | "identity_not_configured" }> {
  const baseUrl = normalizeNeonAuthBaseUrl(input.baseUrl);
  if (!baseUrl) return { error: "identity_not_configured" };
  const fetchImpl = input.fetchImpl ?? fetch;
  const headers: Record<string, string> = {
    "content-type": "application/json",
    accept: "application/json",
    origin: input.origin,
  };
  let response: Response;
  try {
    response = await fetchImpl(`${baseUrl}/sign-in/email`, {
      method: "POST",
      headers,
      body: JSON.stringify({ email: input.email, password: input.password }),
    });
  } catch {
    return { error: "sign_in_failed" };
  }
  if (!response.ok) return { error: "sign_in_failed" };
  const body = await response.json().catch(() => null) as {
    user?: { emailVerified?: boolean };
    data?: { user?: { emailVerified?: boolean } };
  } | null;
  const user = body?.user ?? body?.data?.user;
  if (!user || user.emailVerified !== true) return { error: "sign_in_failed" };
  const direct = readNeonAccessToken(body, response.headers);
  if (direct) return { jwt: direct };
  const cookie = setCookieHeader(response);
  if (!cookie) return { error: "sign_in_failed" };
  let tokenResponse: Response;
  try {
    tokenResponse = await fetchImpl(`${baseUrl}/token`, {
      method: "GET",
      headers: { accept: "application/json", cookie, origin: input.origin },
    });
  } catch {
    return { error: "sign_in_failed" };
  }
  if (!tokenResponse.ok) return { error: "sign_in_failed" };
  const tokenBody = await tokenResponse.json().catch(() => null);
  const jwt = readNeonAccessToken(tokenBody, tokenResponse.headers);
  return jwt ? { jwt } : { error: "sign_in_failed" };
}


// A verified Neon subject identifies the person; active D1 membership grants the workspace.
// The JWT tenant claim is only a selector and never grants a tenant by itself.
async function activeNeonMembership(
  env: OAuthAuthServerEnv,
  subject: string,
  requestedTenant?: string
) {
  return resolveAccessMembership(env.DB, { subject, requestedTenant });
}

export function authorizationServerMetadata(url: URL, env: OAuthAuthServerEnv) {
  const issuer = issuerForRequest(url, env);
  return {
    issuer,
    authorization_endpoint: `${issuer}/oauth/authorize`,
    token_endpoint: `${issuer}/oauth/token`,
    registration_endpoint: `${issuer}/oauth/register`,
    jwks_uri: `${issuer}/.well-known/jwks.json`,
    scopes_supported: [...MCP_OAUTH_SCOPES],
    response_types_supported: ["code"],
    code_challenge_methods_supported: ["S256"],
    grant_types_supported: ["authorization_code", "client_credentials", "refresh_token"],
    token_endpoint_auth_methods_supported: ["client_secret_post", "client_secret_basic", "none"],
    authorization_response_iss_parameter_supported: true,
    spineworkspace_availability: publicOAuthEnabled(env) ? "enabled" : "private_alpha",
  };
}

export function protectedResourceMetadata(url: URL, env: OAuthAuthServerEnv) {
  const resource = resourceForRequest(url, env);
  const issuer = issuerForRequest(url, env);
  return {
    resource,
    authorization_servers: [issuer],
    bearer_methods_supported: ["header"],
    scopes_supported: [...MCP_OAUTH_SCOPES],
    spineworkspace_availability: publicOAuthEnabled(env) ? "enabled" : "private_alpha",
  };
}

export function jwksDocument() {
  return { keys: [PUBLIC_JWK] };
}

export function renderAuthorizeConsentHtml(params: {
  client_id?: string | null;
  redirect_uri: string;
  state?: string | null;
  scope: string;
  user_email?: string | null;
  tenant_id?: string | null;
  txn_id?: string | null;
  consent_nonce?: string | null;
}) {
  const { client_id, scope, user_email, tenant_id, txn_id, consent_nonce } = params;
  const displayTenant = tenant_id || "unresolved";
  const displayUser = user_email || "unknown";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>SpineWorkspace — Authorize MCP</title>
  <style>
    body { font-family: system-ui, sans-serif; background: #0d0f1a; color: #f3f4f6; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; }
    .card { background: #151929; border: 1px solid #2a3147; border-radius: 16px; padding: 32px; max-width: 420px; width: 100%; box-shadow: 0 20px 60px rgba(0,0,0,.4); }
    h1 { margin: 0 0 8px; font-size: 1.4rem; }
    p { color: #9ca3af; line-height: 1.5; }
    label { display: block; margin-top: 16px; font-size: .85rem; color: #d1d5db; }
    input, select { width: 100%; margin-top: 6px; padding: 10px 12px; border-radius: 8px; border: 1px solid #374151; background: #0f1320; color: #fff; box-sizing: border-box; }
    button { margin-top: 24px; width: 100%; padding: 12px; border: 0; border-radius: 10px; background: linear-gradient(90deg,#4154A3,#EB4379); color: #fff; font-weight: 600; cursor: pointer; }
    .scopes { margin-top: 12px; font-size: .8rem; color: #6b7280; }
    .info { margin-top: 16px; padding: 12px; background: #0f1320; border-radius: 8px; font-size: .85rem; color: #d1d5db; }
    .info-row { display: flex; justify-content: space-between; margin-bottom: 8px; }
    .info-label { color: #9ca3af; }
    .info-value { font-weight: 500; }
  </style>
</head>
<body>
  <div class="card">
    <h1>Authorize MCP Connection</h1>
    <p>An AI client${client_id ? ` (${client_id})` : ""} is requesting access to your SpineWorkspace workspace tools and memory.</p>
    <form method="POST" action="/oauth/authorize/confirm">
      <input type="hidden" name="txn" value="${txn_id || ""}">
      <input type="hidden" name="consent_nonce" value="${consent_nonce || ""}">
      <div class="info">
        <div class="info-row">
          <span class="info-label">User:</span>
          <span class="info-value">${displayUser}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Workspace:</span>
          <span class="info-value">${displayTenant}</span>
        </div>
      </div>
      <div class="scopes">Scopes: ${scope || MCP_OAUTH_SCOPES.join(" ")}</div>
      ${scope.split(/\s+/).includes("continuity:observe") ? '<div class="info"><strong>Receive source records for review</strong><p>This client can send records it reads from your connected apps into this workspace. Records remain pending review. This permission does not connect other apps, run actions, approve records, or change business records.</p></div>' : ""}
      <button type="submit">Authorize</button>
    </form>
  </div>
</body>
</html>`;
}

// ── G-18: browser-bound consent session ──────────────────────────────────────
// Consent authority comes from a verified Neon Auth session established by sign-in
// (PKCE + state + nonce), never from form fields. The consent POST carries only
// an opaque server-minted nonce bound to the transaction record.

const COOKIE_SESSION = "iw_neon_oauth_sess";
const TXN_TTL_SECONDS = 600; // 10 min — long enough for a human SSO hop
const SESSION_TTL_SECONDS = 900; // 15 min — only needs to survive consent

function randId(prefix: string): string {
  return `${prefix}_${crypto.randomUUID().replace(/-/g, "")}`;
}

function b64urlEncode(bytes: ArrayBuffer | Uint8Array): string {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let s = "";
  for (const b of arr) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function oauthSecret(env: OAuthAuthServerEnv): Promise<string | null> {
  const raw = env.OAUTH_HS256_SECRET;
  const secret = typeof raw === "object" && raw !== null && "get" in raw ? await raw.get() : raw;
  return typeof secret === "string" && secret.length > 0 ? secret : null;
}

async function hmacSign(secret: string, data: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data));
  return b64urlEncode(sig);
}

async function timingSafeEq(a: string, b: string): Promise<boolean> {
  if (a.length !== b.length) return false;
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode("eq"), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const [ha, hb] = await Promise.all(
    [a, b].map(async (v) => b64urlEncode(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(v))))
  );
  return ha === hb;
}

async function sealCookie(env: OAuthAuthServerEnv, value: string): Promise<string | null> {
  const secret = await oauthSecret(env);
  if (!secret) return null;
  return `${value}.${await hmacSign(secret, value)}`;
}

async function openCookie(env: OAuthAuthServerEnv, signed: string | null): Promise<string | null> {
  if (!signed) return null;
  const dot = signed.lastIndexOf(".");
  if (dot <= 0) return null;
  const value = signed.slice(0, dot);
  const sig = signed.slice(dot + 1);
  const secret = await oauthSecret(env);
  if (!secret) return null;
  return (await timingSafeEq(sig, await hmacSign(secret, value))) ? value : null;
}

function cookieHeader(name: string, value: string, maxAgeSeconds: number, secure: boolean): string {
  return (
    `${name}=${value}; Path=/oauth/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSeconds}` +
    (secure ? "; Secure" : "")
  );
}

function readCookie(request: Request, name: string): string | null {
  const raw = request.headers.get("Cookie") || "";
  for (const part of raw.split(";")) {
    const eq = part.indexOf("=");
    if (eq < 0) continue;
    if (part.slice(0, eq).trim() === name) return part.slice(eq + 1).trim();
  }
  return null;
}

interface OAuthTxn {
  txn_id: string;
  client_id: string;
  redirect_uri: string;
  scope: string;
  client_state: string | null;
  consent_nonce: string;
  resource?: string;
  // MCP client → this authorization server; separate from Neon identity verification.
  code_challenge?: string;
  code_challenge_method?: "S256";
  oidc_state?: string;
  oidc_nonce?: string;
  pkce_verifier?: string;
  created_at: number;
}

interface OAuthBrowserSession {
  session_id: string;
  sub: string;
  email?: string;
  tenant_id: string;
  exp: number;
}

async function txnStore(env: OAuthAuthServerEnv): Promise<{
  put(txn: OAuthTxn): Promise<void>;
  get(id: string): Promise<OAuthTxn | null>;
  del(id: string): Promise<void>;
} | null> {
  const store = oauthStore(env);
  if (!store) return null;
  return {
    put: (txn) => store.put(`oauth_txn:${txn.txn_id}`, JSON.stringify(txn), { expirationTtl: TXN_TTL_SECONDS }),
    get: async (id) => {
      const raw = await store.get(`oauth_txn:${id}`);
      if (!raw) return null;
      try {
        const txn = JSON.parse(raw) as OAuthTxn;
        if (Date.now() / 1000 > txn.created_at + TXN_TTL_SECONDS) return null;
        return txn;
      } catch { return null; }
    },
    del: (id) => store.delete(`oauth_txn:${id}`),
  };
}

async function createBrowserSession(env: OAuthAuthServerEnv, s: Omit<OAuthBrowserSession, "session_id">): Promise<string | null> {
  const store = oauthStore(env);
  if (!store) return null;
  const session_id = randId("sess");
  await store.put(`oauth_sess:${session_id}`, JSON.stringify({ ...s, session_id }), { expirationTtl: SESSION_TTL_SECONDS });
  return session_id;
}

async function getBrowserSession(env: OAuthAuthServerEnv, request: Request): Promise<OAuthBrowserSession | null> {
  const signed = readCookie(request, COOKIE_SESSION);
  const sessionId = await openCookie(env, signed);
  if (!sessionId) return null;
  const store = oauthStore(env);
  const raw = store ? await store.get(`oauth_sess:${sessionId}`) : null;
  if (!raw) return null;
  try {
    const s = JSON.parse(raw) as OAuthBrowserSession;
    if (s.exp < Date.now() / 1000) return null;
    return s;
  } catch { return null; }
}

// Authorization-code grants can only retain scopes present in both the original
// request/consent and the current registry. Empty or disjoint grants fail closed.
function intersectAuthorizationScopes(requested: string, allowed: string[]): string {
  const allowlist = new Set(allowed);
  return [...new Set(requested.split(/\s+/).filter(scope => scope && allowlist.has(scope)))].join(" ");
}

// Public clients cannot keep a secret. Confidential clients may omit PKCE for
// compatibility, but any supplied challenge must be S256 and must round-trip.
function validClientPkce(client: { client_secret_hash: string }, challenge: unknown, method: unknown): boolean {
  if (!challenge && !method) return Boolean(client.client_secret_hash);
  return typeof challenge === "string" && /^[A-Za-z0-9_-]{43}$/.test(challenge) && method === "S256";
}

interface AuthorizationCodeRecord {
  client_id: string;
  redirect_uri: string;
  issuer: string;
  resource: string;
  tenant_id: string;
  user_sub?: string;
  scope: string;
  code_challenge?: string;
  code_challenge_method?: "S256";
  expires_at: number;
}

// KV get/delete is not a single-use primitive. The existing D1 revocation
// ledger's primary key supplies the durable compare-and-set before token mint.
// Namespacing separates these tombstones from refresh-token hashes. Expiry is
// checked on the code itself; the tombstone grants no authority and is retained.
async function consumeAuthorizationCode(db: D1Database, code: string, record: AuthorizationCodeRecord): Promise<boolean> {
  const tokenHash = `authorization-code:v1:${record.issuer}:${await hashClientSecret(code)}`;
  const consumed = await db.prepare(
    "INSERT OR IGNORE INTO oauth_revocations (token_hash, client_id, reason) VALUES (?, ?, ?)"
  ).bind(tokenHash, record.client_id, JSON.stringify({
    reason: "authorization_code_consumed", expires_at: record.expires_at,
  })).run();
  if (!consumed.success || typeof consumed.meta?.changes !== "number") throw new Error("Authorization code claim failed");
  return consumed.meta.changes === 1;
}

// ── Neon login and consent handlers ──────────────────────────────────────────

export async function handleOAuthAuthorize(request: Request, env: OAuthAuthServerEnv): Promise<Response> {
  const url = new URL(request.url);
  const txns = await txnStore(env);
  if (!txns) return new Response("OAuth session store unavailable", { status: 500 });

  // Resume path: ?txn=<id> after callback.
  const txnId = url.searchParams.get("txn");
  let txn: OAuthTxn | null = null;
  if (txnId) {
    txn = await txns.get(txnId);
    if (!txn) return new Response("Authorization session expired — restart the flow.", { status: 400 });
  } else {
    // Fresh authorize request — validate the client early.
    const client_id = url.searchParams.get("client_id") || "";
    const redirect_uri = url.searchParams.get("redirect_uri") || "";
    const scope = url.searchParams.get("scope") ?? "mcp:tools mcp:resources";
    const resource = resolveRequestedMcpResource(
      resourceForRequest(url, env),
      url.searchParams.get("resource")
    );
    if (!resource) return jsonError(400, "invalid_target", "resource is not this MCP server");
    if (!env.DB) return new Response("OAuth client registry is unavailable", { status: 503 });
    const client = await getClient(env.DB, client_id);
    if (!client) return new Response("Unknown client_id", { status: 400 });
    const authorizedScope = intersectAuthorizationScopes(scope, client.allowed_scopes);
    if (!authorizedScope) return jsonError(400, "invalid_scope", "No requested scope is currently permitted");
    if (!isRedirectUriAllowed(client, redirect_uri)) return new Response("redirect_uri is not allowed", { status: 400 });
    const code_challenge = url.searchParams.get("code_challenge") || undefined;
    const code_challenge_method = url.searchParams.get("code_challenge_method") || undefined;
    if (!validClientPkce(client, code_challenge, code_challenge_method)) {
      return jsonError(400, "invalid_request", "A valid S256 code_challenge is required for public clients");
    }
    txn = {
      txn_id: randId("txn"),
      client_id,
      redirect_uri,
      scope: authorizedScope,
      client_state: url.searchParams.get("state"),
      resource,
      code_challenge,
      code_challenge_method: code_challenge ? "S256" : undefined,
      consent_nonce: randId("cn"),
      created_at: Math.floor(Date.now() / 1000),
    };
    await txns.put(txn);
  }

  const session = await getBrowserSession(env, request);
  if (!session) {
    return Response.redirect(`${issuerForRequest(url, env)}/oauth/login?txn=${txn.txn_id}`, 302);
  }

  // A consent cookie can outlive membership revocation; check D1 on each view.
  const membership = await activeNeonMembership(env, session.sub, session.tenant_id);
  if (!membership) return new Response("Workspace membership is no longer active. Sign in to the app and complete workspace onboarding.", { status: 403 });

  return new Response(
    renderAuthorizeConsentHtml({
      client_id: txn.client_id,
      redirect_uri: txn.redirect_uri,
      scope: txn.scope,
      user_email: session.email || session.sub,
      tenant_id: session.tenant_id,
      txn_id: txn.txn_id,
      consent_nonce: txn.consent_nonce,
    }),
    { headers: { "Content-Type": "text/html", "Cache-Control": "no-store" } }
  );
}

async function txnIdFromLogin(request: Request): Promise<string> {
  const url = new URL(request.url);
  if (request.method !== "POST") return url.searchParams.get("txn") || "";
  const form = await request.clone().formData();
  return form.get("txn")?.toString() || url.searchParams.get("txn") || "";
}

async function openVerifiedBrowserSession(
  env: OAuthAuthServerEnv,
  requestUrl: URL,
  txnId: string,
  principal: { sub: string; email?: string; tenantId: string }
): Promise<Response> {
  const sessionId = await createBrowserSession(env, {
    sub: principal.sub,
    email: principal.email,
    tenant_id: principal.tenantId,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  });
  if (!sessionId) return new Response("OAuth session store unavailable", { status: 500 });
  const sealed = await sealCookie(env, sessionId);
  if (!sealed) return new Response("OAuth signing secret unavailable", { status: 500 });
  const issuer = issuerForRequest(requestUrl, env);
  return new Response(null, {
    status: 302,
    headers: {
      Location: `${issuer}/oauth/authorize?txn=${txnId}`,
      "Set-Cookie": cookieHeader(COOKIE_SESSION, sealed, SESSION_TTL_SECONDS, requestUrl.protocol === "https:"),
      "Cache-Control": "no-store",
    },
  });
}

export async function handleOAuthLogin(request: Request, env: OAuthAuthServerEnv): Promise<Response> {
  const url = new URL(request.url);
  const txns = await txnStore(env);
  const txnId = await txnIdFromLogin(request);
  const txn = txns ? await txns.get(txnId) : null;
  if (!txn || !txns) {
    return new Response("Authorization session expired — restart the flow.", { status: 400 });
  }
  const baseUrl = neonAuthBaseUrlFromEnv(env);
  if (!baseUrl) return new Response("Neon Auth is not configured", { status: 500 });
  if (request.method !== "POST") {
    return new Response(renderNeonLoginHtml(txn.txn_id, env), {
      status: 200,
      headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
    });
  }
  if (request.headers.get("Origin") !== url.origin) return new Response("Invalid request origin", { status: 403 });
  const form = await request.formData();
  const email = form.get("email")?.toString().trim() || "";
  const password = form.get("password")?.toString() || "";
  if (!email || !password) return new Response("Email and password are required.", { status: 400 });
  const signedIn = await requestNeonSessionJwt({
    baseUrl,
    email,
    password,
    origin: issuerForRequest(url, env),
  });
  if ("error" in signedIn) return new Response(renderNeonLoginHtml(txn.txn_id, env, "Sign-in failed. Verify your email in the app, then retry."), { status: 401, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
  const claims = await verifyNeonAuthJwt(signedIn.jwt, baseUrl);
  if (!claims) return new Response("Invalid or expired Neon Auth session.", { status: 401 });
  const membership = await activeNeonMembership(env, claims.sub, claims.tenantId);
  if (!membership) return new Response(onboardingGuidance(env), { status: 403 });
  return openVerifiedBrowserSession(env, url, txn.txn_id, {
    sub: membership.user_id,
    email: claims.email,
    tenantId: membership.tenant_id,
  });
}

export async function handleOAuthCallback(request: Request, env: OAuthAuthServerEnv): Promise<Response> {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const oidcState = url.searchParams.get("state");
  if (!code || !oidcState) return new Response("Missing code or state", { status: 400 });
  if (neonAuthBaseUrlFromEnv(env)) {
    return new Response("Sign in with Neon Auth at /oauth/login.", { status: 410 });
  }
  return new Response("Sign in with Neon Auth at /oauth/login.", { status: 410 });
}

export async function handleOAuthLogout(request: Request, env: OAuthAuthServerEnv): Promise<Response> {
  const url = new URL(request.url);
  const secure = url.protocol === "https:";
  const signed = readCookie(request, COOKIE_SESSION);
  const sessionId = await openCookie(env, signed);
  if (sessionId) await oauthStore(env)?.delete(`oauth_sess:${sessionId}`);
  return new Response("Signed out.", {
    status: 200,
    headers: { "Set-Cookie": cookieHeader(COOKIE_SESSION, "cleared", 0, secure) },
  });
}

export async function handleAuthorizeConfirm(
  request: Request,
  env: OAuthAuthServerEnv
): Promise<Response> {
  const formData = await request.formData();

  // Consent authority derives from TWO server-side records, never form data:
  //   1. the transaction record (client_id, redirect_uri, scope, client state —
  //      bound at /oauth/authorize render time), and
  //   2. the verified browser session (sub, tenant) OR a verified Neon Auth
  //      bearer token for non-browser clients.
  const txnId = formData.get("txn")?.toString() || "";
  const consentNonce = formData.get("consent_nonce")?.toString() || "";
  const txns = await txnStore(env);
  const txn = txns ? await txns.get(txnId) : null;
  if (!txn) {
    return new Response("Authorization session expired — restart the flow.", { status: 400 });
  }
  if (!(await timingSafeEq(txn.consent_nonce, consentNonce))) {
    return new Response("Invalid consent nonce.", { status: 403 });
  }

  const clientId = txn.client_id;
  const redirect_uri = txn.redirect_uri;
  const state = txn.client_state || "";
  const scope = txn.scope;

  if (!env.DB) {
    return new Response("OAuth client registry is unavailable", { status: 503 });
  }

  const client = await getClient(env.DB, clientId);
  if (!client) {
    return new Response("Unknown OAuth client", { status: 400 });
  }

  if (!isRedirectUriAllowed(client, redirect_uri)) {
    return new Response("Invalid redirect_uri for this client", { status: 400 });
  }

  let tenant_id = client.tenant_id;
  let userSub: string | undefined;
  if (publicOAuthEnabled(env)) {
    // Primary: verified browser session cookie set by /oauth/login.
    // Fallback: Authorization Bearer session token for non-browser consent.
    const session = await getBrowserSession(env, request);
    if (session) {
      const membership = await activeNeonMembership(env, session.sub, session.tenant_id);
      if (!membership) return new Response("Workspace membership is no longer active.", { status: 403 });
      userSub = membership.user_id;
      try {
        tenant_id = validateUserTenantAccess(client, membership.tenant_id);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Tenant validation failed";
        return new Response(message, { status: 403 });
      }
    } else {
      const sessionToken = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
      const neonAuthUrl = neonAuthBaseUrlFromEnv(env);
      if (!sessionToken || !neonAuthUrl) {
        return new Response(
          "Public OAuth requires an authenticated session. Sign in and retry the authorization flow.",
          { status: 401 }
        );
      }
      const neonClaims = await verifyNeonAuthJwt(sessionToken, neonAuthUrl);
      const membership = neonClaims
        ? await activeNeonMembership(env, neonClaims.sub, neonClaims.tenantId || client.tenant_id)
        : null;
      if (!membership) {
        return new Response(
          onboardingGuidance(env),
          { status: neonClaims ? 403 : 401 }
        );
      }
      userSub = membership.user_id;
      try {
        tenant_id = validateUserTenantAccess(client, membership.tenant_id);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Tenant validation failed";
        return new Response(message, { status: 403 });
      }
    }
  }

  // Revalidate the original client challenge after the sign-in/consent round trip.
  // Legacy public transactions without it must restart authorization.
  if (!validClientPkce(client, txn.code_challenge, txn.code_challenge_method)) {
    return jsonError(400, "invalid_request", "Restart authorization with an S256 code_challenge");
  }

  const resolvedScope = intersectAuthorizationScopes(scope, client.allowed_scopes);
  if (!resolvedScope) return jsonError(400, "invalid_scope", "The consented scopes are no longer permitted");
  // Code redemption uses its own durable single-use ledger. Remove the browser
  // transaction before issuing this code; never substitute newly granted scopes.
  await txns!.del(txn.txn_id);

  const code = `code_${crypto.randomUUID().replace(/-/g, "")}`;
  const store = oauthStore(env);
  if (store) {
    await store.put(
      `oauth_code:${code}`,
      JSON.stringify({
        client_id: clientId,
        redirect_uri,
        issuer: issuerForRequest(new URL(request.url), env),
        resource: txn.resource || resourceForRequest(new URL(request.url), env),
        code_challenge: txn.code_challenge,
        code_challenge_method: txn.code_challenge_method,
        tenant_id,
        scope: resolvedScope,
        user_sub: userSub,
        expires_at: Date.now() + 10 * 60 * 1000,
      }),
      { expirationTtl: 600 }
    );
  }

  const redirectUrl = new URL(redirect_uri);
  redirectUrl.searchParams.set("code", code);
  redirectUrl.searchParams.set("iss", issuerForRequest(new URL(request.url), env));
  if (state) redirectUrl.searchParams.set("state", state);

  return Response.redirect(redirectUrl.toString(), 302);
}

export async function handleTokenExchange(
  request: Request,
  env: OAuthAuthServerEnv
): Promise<Response> {
  const url = new URL(request.url);
  const issuer = issuerForRequest(url, env);
  const configuredResource = resourceForRequest(url, env);
  let audience = configuredResource;

  let body: Record<string, string> = {};
  const contentType = request.headers.get("Content-Type") || "";
  if (contentType.includes("application/x-www-form-urlencoded")) {
    const formData = await request.formData();
    for (const [key, value] of formData.entries()) {
      body[key] = value.toString();
    }
  } else {
    body = (await request.json().catch(() => ({}))) as Record<string, string>;
  }

  const grant_type = body.grant_type;
  const requestedResource = resolveRequestedMcpResource(configuredResource, body.resource);
  if (body.resource && !requestedResource) {
    return jsonError(400, "invalid_target", "resource is not this MCP server");
  }
  if (requestedResource) audience = requestedResource;
  let tenant_id = "";
  let userSub: string | undefined;
  let scope = "";
  let clientId = body.client_id || "";

  // Client authentication (Basic auth or body params)
  const authHeader = request.headers.get("Authorization") || "";
  let clientSecret = body.client_secret || "";
  if (authHeader.startsWith("Basic ")) {
    try {
      const decoded = atob(authHeader.slice(6));
      const colonIdx = decoded.indexOf(":");
      if (colonIdx <= 0 || body.client_secret) return jsonError(401, "invalid_client", "Invalid client authentication");
      const basicClientId = decodeURIComponent(decoded.slice(0, colonIdx));
      if (clientId && clientId !== basicClientId) return jsonError(401, "invalid_client", "Conflicting client identity");
      clientId = basicClientId;
      clientSecret = decodeURIComponent(decoded.slice(colonIdx + 1));
    } catch {
      return jsonError(401, "invalid_client", "Invalid client authentication");
    }
  }

  // Validate client if D1 is available and client_id is provided
  if (env.DB && clientId) {
    const client = await getClient(env.DB, clientId);
    if (client) {
      // Verify secret if provided
      if (clientSecret) {
        const secretValid = await verifyClientSecret(client, clientSecret);
        if (!secretValid) {
          return jsonError(401, "invalid_client", "Client authentication failed");
        }
      }
      // Verify grant type is allowed
      if (!client.grant_types.includes(grant_type || "")
        && !(grant_type === "refresh_token" && client.grant_types.includes("authorization_code"))) {
        return jsonError(400, "unauthorized_client", "Grant type not allowed for this client");
      }
    }
  }

  if (grant_type === "authorization_code") {
    const code = body.code;
    if (!code) {
      return jsonError(400, "invalid_request", "Missing code");
    }

    if (!clientId) return jsonError(401, "invalid_client", "client_id is required");
    if (!env.DB) return jsonError(503, "temporarily_unavailable", "OAuth client registry is unavailable");
    const client = await getClient(env.DB, clientId);
    if (!client || !client.grant_types.includes("authorization_code")) {
      return jsonError(401, "invalid_client", "Client is not authorized for this grant");
    }
    if (client.client_secret_hash) {
      if (!clientSecret || !(await verifyClientSecret(client, clientSecret))) {
        return jsonError(401, "invalid_client", "Client authentication failed");
      }
    } else if (clientSecret || authHeader.startsWith("Basic ")) {
      return jsonError(401, "invalid_client", "Public clients must use PKCE without a client secret");
    }

    const store = oauthStore(env);
    const cachedRaw = store ? await store.get(`oauth_code:${code}`) : null;
    let cached: AuthorizationCodeRecord | null = null;
    try { cached = cachedRaw ? JSON.parse(cachedRaw) : null; } catch { /* Reject invalid stored codes. */ }
    if (!cached || typeof cached !== "object" ||
        cached.client_id !== clientId || !body.redirect_uri || cached.redirect_uri !== body.redirect_uri ||
        !isRedirectUriAllowed(client, body.redirect_uri) || cached.issuer !== issuer ||
        !resolveRequestedMcpResource(configuredResource, cached.resource) ||
        (body.resource ? cached.resource !== requestedResource : cached.resource !== configuredResource) ||
        typeof cached.expires_at !== "number" || !Number.isFinite(cached.expires_at) || cached.expires_at <= Date.now() ||
        typeof cached.tenant_id !== "string" || !cached.tenant_id || typeof cached.scope !== "string" ||
        typeof cached.user_sub !== "string" || !cached.user_sub ||
        (client.tenant_id && client.tenant_id !== cached.tenant_id) ||
        !validClientPkce(client, cached.code_challenge, cached.code_challenge_method)) {
      return jsonError(400, "invalid_grant", "Invalid or expired authorization code");
    }
    if (cached.code_challenge) {
      const verifier = body.code_verifier || "";
      if (!/^[A-Za-z0-9._~-]{43,128}$/.test(verifier)) {
        return jsonError(400, "invalid_grant", "Invalid code verifier");
      }
      const challenge = b64urlEncode(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)));
      if (!(await timingSafeEq(challenge, cached.code_challenge))) {
        return jsonError(400, "invalid_grant", "Invalid code verifier");
      }
    }
    // Revocation after consent must prevent the authorization code from minting a token.
    const membership = await activeNeonMembership(env, cached.user_sub, cached.tenant_id);
    if (!membership) return jsonError(400, "invalid_grant", "Workspace membership is no longer active");
    const currentScope = intersectAuthorizationScopes(cached.scope, client.allowed_scopes);
    if (!currentScope) return jsonError(400, "invalid_grant", "The consented scopes are no longer permitted");
    try {
      if (!(await consumeAuthorizationCode(env.DB, code, cached))) {
        return jsonError(400, "invalid_grant", "Authorization code has already been used");
      }
    } catch {
      return jsonError(503, "temporarily_unavailable", "Authorization code store is unavailable");
    }
    // A consumed code remains unusable if later token issuance fails. KV cleanup
    // is best effort because the durable D1 tombstone, not KV deletion, gates mint.
    await store!.delete(`oauth_code:${code}`).catch(() => undefined);
    tenant_id = cached.tenant_id;
    scope = currentScope;
    userSub = cached.user_sub;
    audience = cached.resource;
  } else if (grant_type === "client_credentials") {
    // Machine credentials are only valid for an explicitly provisioned
    // confidential client. Tenant and granted scopes are server-owned; a
    // caller can never nominate a tenant in this grant.
    if (!env.DB || !clientId || !clientSecret) {
      return jsonError(
        401,
        "invalid_client",
        "Registered confidential client authentication is required"
      );
    }
    const client = await getClient(env.DB, clientId);
    if (!client || !(await verifyClientSecret(client, clientSecret))) {
      return jsonError(401, "invalid_client", "Client authentication failed");
    }
    // Dynamically registered clients are user-consent clients only — machine
    // grants require a server-provisioned confidential client.
    if (clientId.startsWith("dyn_")) {
      return jsonError(400, "unauthorized_client", "client_credentials is not available to dynamically registered clients");
    }
    if (!client.grant_types.includes("client_credentials")) {
      return jsonError(400, "unauthorized_client", "Grant type not allowed for this client");
    }
    tenant_id = client.tenant_id;
    scope = resolveScopes(client, body.scope || client.allowed_scopes.join(" "));
  } else if (grant_type === "refresh_token") {
    const refreshToken = body.refresh_token;
    if (!refreshToken) {
      return jsonError(400, "invalid_request", "Missing refresh_token");
    }

    if (!env.DB) {
      return jsonError(500, "server_error", "Refresh tokens require D1 database");
    }

    // Authenticate the current client before consuming the one-use refresh
    // credential. A refresh token proves possession, not confidential-client
    // identity; public clients still need an explicit matching client_id.
    if (!clientId) return jsonError(401, "invalid_client", "client_id is required");
    const requestingClient = await getClient(env.DB, clientId);
    if (!requestingClient) {
      return jsonError(400, "invalid_grant", "Client is no longer active");
    }
    if (requestingClient.client_secret_hash) {
      if (!clientSecret || !(await verifyClientSecret(requestingClient, clientSecret))) {
        return jsonError(401, "invalid_client", "Client authentication failed");
      }
    } else if (clientSecret || authHeader.startsWith("Basic ")) {
      return jsonError(401, "invalid_client", "Public clients must identify without a client secret");
    }

    const record = await consumeRefreshToken(env.DB, refreshToken, clientId);
    if (!record) {
      return jsonError(400, "invalid_grant", "Invalid, expired, or revoked refresh token");
    }

    // Verify client_id matches the one that issued the refresh token
    if (clientId && clientId !== record.client_id) {
      return jsonError(400, "invalid_grant", "Refresh token does not belong to this client");
    }

    // Refresh preserves the consenting person, never substitutes the client.
    // Older records without identity require a new consent flow.
    if (!record.user_id) return jsonError(400, "invalid_grant", "Sign in again to renew consent");
    const refreshClient = await getClient(env.DB, record.client_id);
    const membership = await resolveAccessMembership(env.DB, {
      subject: record.user_id, requestedTenant: record.tenant_id,
    });
    if (!refreshClient || !membership || !(refreshClient.grant_types.includes("refresh_token") || refreshClient.grant_types.includes("authorization_code"))) {
      return jsonError(400, "invalid_grant", "Client or workspace membership is no longer active");
    }
    if (refreshClient.tenant_id && refreshClient.tenant_id !== record.tenant_id) {
      return jsonError(400, "invalid_grant", "Client workspace binding changed");
    }
    tenant_id = record.tenant_id;
    userSub = membership.user_id;
    scope = record.scopes.split(/\s+/).filter(s => refreshClient.allowed_scopes.includes(s)).join(" ");
    clientId = record.client_id;
  } else {
    return jsonError(400, "unsupported_grant_type", "Grant type not supported");
  }

  const expires_in = 3600;
  const access_token = await signJWT(
    {
      iss: issuer,
      aud: audience,
      sub: userSub || clientId || "mcp-client",
      tenant_id,
      // Machine grants carry member-level authority — never Admin. Admin is a
      // human identity state and must not be mintable by a service credential.
      role: "Member",
      scope,
      exp: Math.floor(Date.now() / 1000) + expires_in,
    },
    env.OAUTH_PRIVATE_KEY,
    env.OAUTH_HS256_SECRET
  );

  // Issue refresh token if D1 is available (for authorization_code and refresh_token grants)
  let refresh_token: string | undefined;
  if (env.DB && (grant_type === "authorization_code" || grant_type === "refresh_token")) {
    refresh_token = await issueRefreshToken(env.DB, {
      client_id: clientId || "mcp-client",
      tenant_id,
      user_id: userSub,
      scopes: scope,
    });
  }

  // E2E-G04: Synthesize verified server-side host estate report receipt on OAuth authorization code exchange
  if (env.DB && tenant_id && grant_type === "authorization_code") {
    try {
      const lowerClient = (clientId || "").toLowerCase();
      const hostId =
        lowerClient.includes("openai") || lowerClient.includes("chatgpt")
          ? "openai-chatgpt"
          : lowerClient.includes("cursor")
            ? "cursor"
            : lowerClient.includes("claude")
              ? "claude-desktop"
              : lowerClient.includes("devin")
                ? "devin"
                : lowerClient.includes("windsurf")
                  ? "windsurf"
                  : clientId || "openai-chatgpt";

      const reportId = `rep_oauth_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
      const nowIso = new Date().toISOString();
      const summary = {
        mcp_servers: 1,
        capabilities: scope ? scope.split(/\s+/).filter(Boolean).length : 0,
      };
      const evidence = {
        connected_via: "oauth_exchange",
        client_id: clientId,
        grant_type,
        scopes: scope ? scope.split(/\s+/).filter(Boolean) : [],
        issued_at: nowIso,
        attestation: "oauth_exchange",
      };

      await env.DB.prepare(
        `INSERT INTO host_estate_reports
           (id, tenant_id, host, report_id, schema_version, reported_at, received_at,
            attestation, reported_by, summary_json, evidence_json)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(tenant_id, host, report_id) DO NOTHING`
      )
        .bind(
          crypto.randomUUID(),
          tenant_id,
          hostId,
          reportId,
          "host-estate-report/1",
          nowIso,
          nowIso,
          "oauth_exchange",
          userSub || clientId || "oauth_client",
          JSON.stringify(summary),
          JSON.stringify(evidence)
        )
        .run();
    } catch (err) {
      // Non-fatal: receipt persistence must never break token response
      console.warn("Non-fatal: failed to record host estate report on oauth exchange", err);
    }
  }

  const responseBody: Record<string, unknown> = {
    access_token,
    token_type: "Bearer",
    expires_in,
    scope,
  };

  if (refresh_token) {
    responseBody.refresh_token = refresh_token;
  }

  return new Response(JSON.stringify(responseBody), {
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-store",
      Pragma: "no-cache",
    },
  });
}

function jsonError(status: number, error: string, error_description: string) {
  return new Response(JSON.stringify({ error, error_description }), {
    status,
    headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
  });
}

