import {
  DEFAULT_CLERK_API_URL,
  DEFAULT_CLERK_ISSUER,
  resolveClerkAuthorizedParties,
  verifyClerkToken,
} from "./clerk-auth";

const DESTINATIONS = [
  "https://cs.spineworkspace.com",
  "https://app.spineworkspace.com",
  "https://ai.spineworkspace.com",
  "https://fabric.spineworkspace.com",
  "https://platform.spineworkspace.com",
  "https://admin.spineworkspace.com",
  "https://docs.spineworkspace.com",
  "https://spineworkspace.com",
  "https://cs.test.spineworkspace.com",
  "https://app.test.spineworkspace.com",
  "https://ai.test.spineworkspace.com",
  "https://fabric.test.spineworkspace.com",
  "https://platform.test.spineworkspace.com",
  "https://admin.test.spineworkspace.com",
  "https://docs.test.spineworkspace.com",
] as const;

const DEFAULT_DESTINATION = "https://cs.spineworkspace.com/";
const SESSION_COOKIE = "iw_session";
const CLERK_SESSION_COOKIE = "__session";
const SESSION_MAX_AGE_SECONDS = 60 * 60;

export const ONE_AUTH_RESPONSE_HEADERS = {
  "Cache-Control": "private, no-store",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
} as const;

type SecretBinding = string | { get(): Promise<string> };

export interface OneAuthEnv {
  ENVIRONMENT?: string;
  CLERK_SECRET_KEY?: SecretBinding;
  CLERK_JWT_KEY?: SecretBinding;
  CLERK_ISSUER?: string;
  CLERK_API_URL?: string;
  CLERK_AUTHORIZED_PARTIES?: string;
}

export interface OneAuthDeps {
  verifyToken?: (
    token: string,
    secret: string | undefined,
    options: {
      authorizedParties: readonly string[];
      jwtKey?: string;
      apiUrl: string;
      issuer: string;
    }
  ) => Promise<unknown | null>;
  revokeSession?: (sessionId: string, secret: string, apiUrl: string) => Promise<boolean>;
  now?: () => number;
}

function withOneAuthHeaders(response: Response): Response {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(ONE_AUTH_RESPONSE_HEADERS)) {
    headers.set(name, value);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function redirect(location: string, status = 302): Response {
  return withOneAuthHeaders(new Response(null, { status, headers: { Location: location } }));
}

function json(body: unknown, status: number): Response {
  return withOneAuthHeaders(Response.json(body, { status }));
}

async function secretValue(binding: SecretBinding | undefined): Promise<string | undefined> {
  if (!binding) return undefined;
  if (typeof binding === "string") return binding.trim() || undefined;
  try {
    return (await binding.get())?.trim() || undefined;
  } catch {
    return undefined;
  }
}

/** Only exact HTTPS origins in the registry can receive a browser after sign-in. */
export function resolveOneAuthDestination(requested: string | null | undefined): string {
  if (!requested) return DEFAULT_DESTINATION;
  let url: URL;
  try {
    url = new URL(requested);
  } catch {
    return DEFAULT_DESTINATION;
  }
  if (url.protocol !== "https:" || url.username || url.password || url.origin === "null") {
    return DEFAULT_DESTINATION;
  }
  if (!(DESTINATIONS as readonly string[]).includes(url.origin)) return DEFAULT_DESTINATION;
  return `${url.origin}${url.pathname}${url.search}${url.hash}`;
}

function authHostRoot(hostname: string): { cookieDomain?: string; secure: boolean } | null {
  const match = /^auth\.(test\.)?spineworkspace\.(com|local)$/.exec(hostname.toLowerCase());
  if (!match) return null;
  if (match[2] === "local") return { secure: false };
  return {
    cookieDomain: match[1] ? ".test.spineworkspace.com" : ".spineworkspace.com",
    secure: true,
  };
}

function clerkIssuer(env: OneAuthEnv): string {
  const raw = env.CLERK_ISSUER?.trim() || DEFAULT_CLERK_ISSUER;
  try {
    const url = new URL(raw);
    if (url.protocol === "https:" && !url.username && !url.password) {
      return url.origin;
    }
  } catch {
    // Invalid deployment configuration fails closed to the known issuer.
  }
  return DEFAULT_CLERK_ISSUER;
}

function cookieLine(name: string, value: string, options: {
  maxAge: number;
  secure: boolean;
  domain?: string;
}): string {
  return [
    `${name}=${value}`,
    "Path=/",
    ...(options.domain ? [`Domain=${options.domain}`] : []),
    "HttpOnly",
    "SameSite=Lax",
    ...(options.secure ? ["Secure"] : []),
    `Max-Age=${Math.max(0, Math.floor(options.maxAge))}`,
  ].join("; ");
}

function expireCookie(name: string, options: { secure: boolean; domain?: string }): string {
  return cookieLine(name, "", { ...options, maxAge: 0 });
}

function cookieValue(header: string | null, name: string): string | null {
  if (!header) return null;
  for (const part of header.split(";")) {
    const equals = part.indexOf("=");
    if (equals < 0 || part.slice(0, equals).trim() !== name) continue;
    try {
      const value = decodeURIComponent(part.slice(equals + 1).trim());
      return value || null;
    } catch {
      return null;
    }
  }
  return null;
}

function decodeClaims(token: string): Record<string, unknown> | null {
  const payload = token.split(".")[1];
  if (!payload) return null;
  try {
    const padded = payload.replace(/-/g, "+").replace(/_/g, "/")
      .padEnd(Math.ceil(payload.length / 4) * 4, "=");
    const parsed: unknown = JSON.parse(atob(padded));
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? parsed as Record<string, unknown>
      : null;
  } catch {
    return null;
  }
}

function issuerForVerification(env: OneAuthEnv): string {
  return env.CLERK_ISSUER?.trim() || DEFAULT_CLERK_ISSUER;
}

async function verifyCredential(
  token: string,
  env: OneAuthEnv,
  deps: OneAuthDeps
): Promise<{ expiresAt: number; sessionId: string } | null> {
  const claims = decodeClaims(token);
  if (
    typeof claims?.exp !== "number" ||
    !Number.isSafeInteger(claims.exp) ||
    typeof claims.sid !== "string" ||
    !claims.sid.trim()
  ) return null;

  const secret = await secretValue(env.CLERK_SECRET_KEY);
  const jwtKey = await secretValue(env.CLERK_JWT_KEY);
  const verify = deps.verifyToken ?? verifyClerkToken;
  const verified = await verify(token, secret, {
    authorizedParties: resolveClerkAuthorizedParties(env.CLERK_AUTHORIZED_PARTIES),
    jwtKey,
    apiUrl: env.CLERK_API_URL || DEFAULT_CLERK_API_URL,
    issuer: issuerForVerification(env),
  }).catch(() => null);
  if (!verified) return null;

  const now = deps.now?.() ?? Math.floor(Date.now() / 1000);
  if (claims.exp <= now) return null;
  return { expiresAt: claims.exp, sessionId: claims.sid };
}

async function revokeClerkSession(
  sessionId: string,
  secret: string,
  apiUrl: string,
  fetchImpl: typeof fetch = fetch
): Promise<boolean> {
  try {
    const response = await fetchImpl(
      `${apiUrl.replace(/\/+$/, "")}/v1/sessions/${encodeURIComponent(sessionId)}/revoke`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${secret}`,
          Accept: "application/json",
        },
      }
    );
    return response.ok;
  } catch {
    return false;
  }
}

function signInRedirect(
  url: URL,
  env: OneAuthEnv,
  mode: "sign-in" | "sign-up"
): string {
  const destination = resolveOneAuthDestination(
    url.searchParams.get("redirect_url") ?? url.searchParams.get("next")
  );
  const callback = new URL("/callback", url.origin);
  callback.searchParams.set("redirect_url", destination);
  const hosted = new URL(`/${mode}`, clerkIssuer(env));
  hosted.searchParams.set("redirect_url", callback.toString());
  return hosted.toString();
}

function signOutDestination(url: URL): string {
  return resolveOneAuthDestination(url.searchParams.get("redirect_url") ?? url.searchParams.get("next"));
}

function appendCookie(response: Response, cookie: string): Response {
  const headers = new Headers(response.headers);
  headers.append("Set-Cookie", cookie);
  return withOneAuthHeaders(new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  }));
}

/**
 * Handle browser-facing One Auth routes on auth.spineworkspace.com.
 * Returns null only for paths owned by another Gateway surface.
 */
export async function handleAuthHostBrowserEntry(
  request: Request,
  env: OneAuthEnv,
  deps: OneAuthDeps = {}
): Promise<Response | null> {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const hostConfig = authHostRoot(url.hostname);
  if (!hostConfig) return null;

  const signInPath = path === "/" || ["/login", "/signin", "/sign-in"].includes(path);
  const signUpPath = ["/signup", "/sign-up"].includes(path);
  if (signInPath || signUpPath) {
    if (!["GET", "HEAD"].includes(request.method.toUpperCase())) {
      return json({ error: "method_not_allowed" }, 405);
    }
    return redirect(signInRedirect(url, env, signUpPath ? "sign-up" : "sign-in"));
  }

  if (path === "/callback") {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return json({ error: "method_not_allowed" }, 405);
    }
    const token =
      cookieValue(request.headers.get("cookie"), CLERK_SESSION_COOKIE) ??
      url.searchParams.get("token") ??
      url.searchParams.get(CLERK_SESSION_COOKIE);
    if (!token) return json({ error: "session_credential_missing" }, 401);

    const session = await verifyCredential(token, env, deps);
    if (!session) return json({ error: "session_credential_invalid" }, 401);

    const now = deps.now?.() ?? Math.floor(Date.now() / 1000);
    const age = Math.min(SESSION_MAX_AGE_SECONDS, session.expiresAt - now);
    if (age <= 0) return json({ error: "session_credential_expired" }, 401);

    const destination = resolveOneAuthDestination(url.searchParams.get("redirect_url"));
    const response = redirect(destination);
    return appendCookie(response, cookieLine(SESSION_COOKIE, token, {
      maxAge: age,
      secure: hostConfig.secure,
      domain: hostConfig.cookieDomain,
    }));
  }

  if (path === "/sign-out" || path === "/signout") {
    if (!["GET", "HEAD", "POST"].includes(request.method.toUpperCase())) {
      return json({ error: "method_not_allowed" }, 405);
    }

    const token =
      cookieValue(request.headers.get("cookie"), SESSION_COOKIE) ??
      cookieValue(request.headers.get("cookie"), CLERK_SESSION_COOKIE);
    let session: { expiresAt: number; sessionId: string } | null = null;
    if (token) session = await verifyCredential(token, env, deps);

    let revoked = true;
    if (session) {
      const secret = await secretValue(env.CLERK_SECRET_KEY);
      if (!secret) {
        revoked = false;
      } else {
        const revoke = deps.revokeSession ?? revokeClerkSession;
        revoked = await revoke(
          session.sessionId,
          secret,
          (env.CLERK_API_URL || DEFAULT_CLERK_API_URL).replace(/\/+$/, "")
        );
      }
    }

    const response = revoked
      ? redirect(signOutDestination(url))
      : json({
          error: "clerk_sign_out_unavailable",
          message: "The local session was cleared, but Clerk did not confirm session revocation.",
        }, 503);

    const cookieOptions = { secure: hostConfig.secure, domain: hostConfig.cookieDomain };
    let withClearedCookies = appendCookie(response, expireCookie(SESSION_COOKIE, cookieOptions));
    withClearedCookies = appendCookie(withClearedCookies, expireCookie(CLERK_SESSION_COOKIE, cookieOptions));
    // Clear legacy host-only cookies too, so an older callback cannot restore the session.
    withClearedCookies = appendCookie(withClearedCookies, expireCookie(SESSION_COOKIE, { secure: hostConfig.secure }));
    withClearedCookies = appendCookie(withClearedCookies, expireCookie(CLERK_SESSION_COOKIE, { secure: hostConfig.secure }));
    return withClearedCookies;
  }

  return null;
}

/** Safe 404 for unrecognized browser paths on the One Auth host. */
export function authHostBrowserNotFound(): Response {
  return json({ error: "not_found" }, 404);
}
