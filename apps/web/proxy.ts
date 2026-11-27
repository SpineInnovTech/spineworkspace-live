import { NextResponse, type NextRequest } from "next/server";

import {
  PROJECTION_HINT_HEADER,
  STRIPPED_ENTRY_HEADERS,
  TENANT_SLUG_HINT_HEADER,
  WORKSPACE_PATH_HEADER,
  parseEntryHostname,
} from "./lib/entry-context";
import {
  DOMAIN_CLASS_HEADER,
  DOMAIN_REQUEST_HEADER,
  resolveRequestedDomain,
} from "@spineworkspace/workbench-config";
import { ONBOARDING_COOKIE, decodeOnboardingState } from "./lib/onboarding/server-state";
import { publicRequestOrigin } from "./lib/public-request-origin";
import { sessionBridgeHeaders, sessionBridgeOrigins } from "./lib/auth/session-bridge-config";

/**
 * Entry proxy — hostname becomes a landing hint, never authority.
 *
 * Phase A (projection hints):
 *   Runs first on every request. Hostname-derived hints are injected as
 *   request headers but are never authority — they are requests, not decisions.
 *
 * Phase B (session guard):
 *   When identity is configured, guarded routes require a session credential.
 *   The server layout verifies the durable work profile before workspace entry.
 *   Production fails closed when the identity configuration is missing.
 *
 * Guarded: /workspace, /app, /inbox, /platform.
 * Exempt: /, /onboarding, /api, _next, static assets, favicon, docs.
 */

const GUARDED_PREFIXES = ["/workspace", "/inbox", "/app", "/platform"];
const PUBLIC_ROOT_PATHS = new Set(["/", "/onboarding", "/login", "/signup"]);

function isGuarded(pathname: string): boolean {
  if (PUBLIC_ROOT_PATHS.has(pathname)) return false;
  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.startsWith("/docs")
  )
    return false;
  if (/\.(ico|png|jpg|jpeg|svg|webp|css|js|map|txt|xml|woff2?)$/.test(pathname)) return false;
  return GUARDED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "";
  const entry = parseEntryHostname(host);

  /* --- Phase A: projection hints + subdomain rewrite --- */
  const responseHeaders = new Headers(request.headers);

  if (entry.kind === "invalid") {
    const target = request.nextUrl.clone();
    target.pathname = "/404-workspace";
    target.search = "";
    return NextResponse.rewrite(target);
  }

  // Vercel Services may replace the request URL with an internal listener.
  // Redirect only to the validated public host, never to that listener or a
  // malformed forwarded authority. Host hints still cannot grant access.
  const publicOrigin = publicRequestOrigin(request.headers, request.url);
  if (!publicOrigin) return NextResponse.json({ error: "origin_rejected" }, { status: 403 });

  // Canon IA §7: annotate only — never redirect, rewrite, or block.
  // Projection subdomains carry their hint as request headers; the
  // /entry/* landing pages remain directly addressable. Every mapped host
  // (work / common / internal — DOMAIN_MAP) is annotated with the requested
  // domain and its class. Annotations are requests, never authority: the
  // Gateway (One Access) decides, and internal hosts never resolve for
  // customer tenants. Client-supplied copies are always stripped.
  const requested = resolveRequestedDomain({ host });
  const entryHeaders = [...STRIPPED_ENTRY_HEADERS, DOMAIN_REQUEST_HEADER, DOMAIN_CLASS_HEADER];
  const spoofed = entryHeaders.some((header) => request.headers.has(header));
  if (entry.projectionHint || requested.domainClass || spoofed) {
    for (const header of entryHeaders) responseHeaders.delete(header);
    if (entry.projectionHint) {
      responseHeaders.set("x-projection-id", entry.projectionHint);
      responseHeaders.set(PROJECTION_HINT_HEADER, entry.projectionHint);
    }
    if (entry.tenantSlugHint) {
      responseHeaders.set(TENANT_SLUG_HINT_HEADER, entry.tenantSlugHint);
    }
    if (requested.domain) responseHeaders.set(DOMAIN_REQUEST_HEADER, requested.domain);
    if (requested.domainClass) responseHeaders.set(DOMAIN_CLASS_HEADER, requested.domainClass);
  }
  responseHeaders.set(WORKSPACE_PATH_HEADER, pathname + search);

  // Mirror the (non-authoritative) annotation on the response so the host →
  // domain/class tagging is observable at the edge. Never authority.
  const tag = <T extends NextResponse>(response: T): T => {
    if (pathname.startsWith("/invitations/")) {
      response.headers.set("Referrer-Policy", "no-referrer");
      response.headers.set("Cache-Control", "private, no-store");
    }
    if (pathname === "/auth/session-bridge") {
      for (const [key, value] of Object.entries(sessionBridgeHeaders(sessionBridgeOrigins(process.env)))) response.headers.set(key, value);
      response.headers.delete("X-Frame-Options");
    }
    if (requested.domain) response.headers.set(DOMAIN_REQUEST_HEADER, requested.domain);
    if (requested.domainClass) response.headers.set(DOMAIN_CLASS_HEADER, requested.domainClass);
    return response;
  };

  /* --- Phase B: credential presence guard; server verifies membership/profile. --- */
  if (isGuarded(pathname)) {
    // Visual QA bypass: explicit x-workbench-qa header or iw_qa cookie in non-prod
    const isQaMode =
      process.env.NODE_ENV !== "production" &&
      (request.headers.get("x-workbench-qa") === "true" ||
        request.cookies.get("iw_qa")?.value === "true" ||
        request.headers.get("cookie")?.includes("iw_qa=true"));

    if (!isQaMode) {
      // 1. Session gate: evaluate FIRST.
      // When the identity authority is configured (production, test, or Clerk key set),
      // guarded surfaces require a session credential (iw_session or the Clerk __session cookie).
      // Unauthenticated requests fail closed with a redirect (HTTP 307) to /login?next=... (never /onboarding).
      const identityConfigured =
        process.env.NODE_ENV === "production" ||
        process.env.NODE_ENV === "test" ||
        Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
      const hasSession = Boolean(
        request.cookies.get("iw_session")?.value ||
          request.cookies.get("__session")?.value ||
          request.headers.get("authorization")
      );
      if (identityConfigured && !hasSession) {
        const url = new URL("/login", publicOrigin);
        url.search = `?next=${encodeURIComponent(pathname + search)}`;
        return tag(NextResponse.redirect(url));
      }

      // 2. Onboarding gate: evaluate SECOND (only for authenticated principals).
      // A verified profile can enter an empty workspace while organization setup
      // remains pending. Legacy completed cookies remain compatible; neither
      // cookie field grants membership or certifies current schema readiness.
      const strictOnboarding = process.env.IW_WORK_ENTRY_STRICT_ONBOARDING !== "false";
      if (strictOnboarding) {
        const onboardingCookie = request.cookies.get(ONBOARDING_COOKIE)?.value;
        const onboardingState = await decodeOnboardingState(onboardingCookie);
        if (!onboardingState || (!onboardingState.profileReady && !onboardingState.completed)) {
          const url = new URL("/onboarding", publicOrigin);
          url.search = `?next=${encodeURIComponent(pathname + search)}`;
          return tag(NextResponse.redirect(url));
        }
      }
    }
  }

  if (responseHeaders) {
    return tag(NextResponse.next({ request: { headers: responseHeaders } }));
  }
  return tag(NextResponse.next());
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
