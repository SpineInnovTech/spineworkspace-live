import { NextResponse, type NextRequest } from "next/server";

import {
  PROJECTION_HINT_HEADER,
  STRIPPED_ENTRY_HEADERS,
  TENANT_SLUG_HINT_HEADER,
  parseEntryHostname,
} from "./lib/entry-context";
import { ONBOARDING_COOKIE, decodeOnboardingState } from "@/lib/onboarding/server-state";

/**
 * Entry proxy — hostname becomes a landing hint, never authority.
 *
 * Phase A (projection hints):
 *   Runs first on every request. Hostname-derived hints are injected as
 *   request headers but are never authority — they are requests, not decisions.
 *
 * Phase B (onboarding guard):
 *   Authenticated navigation into work surfaces requires completed onboarding.
 *   Missing or tampered cookie means incomplete (fail-closed).
 *
 * Guarded: /workspace, /app, /inbox, /platform.
 * Exempt: /, /onboarding, /api, _next, static assets, favicon, docs.
 */

const GUARDED_PREFIXES = ["/workspace", "/inbox", "/app", "/platform"];
const PUBLIC_ROOT_PATHS = new Set(["/", "/onboarding", "/login", "/signup"]);
const ENTRY_PREFIX = "/entry/";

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
  let responseHeaders: Headers | undefined;

  if (entry.kind === "invalid") {
    const target = request.nextUrl.clone();
    target.pathname = "/404-workspace";
    target.search = "";
    return NextResponse.rewrite(target);
  }

  // Projection subdomain on root path → rewrite to domain landing page
  // e.g. sales.spineworkspace.com/ → /entry/sales
  if (entry.projectionHint && pathname === "/") {
    const target = request.nextUrl.clone();
    target.pathname = `${ENTRY_PREFIX}${entry.projectionHint}`;
    target.search = "";
    return NextResponse.rewrite(target);
  }

  if (entry.projectionHint) {
    responseHeaders = new Headers(request.headers);
    for (const header of STRIPPED_ENTRY_HEADERS) responseHeaders.delete(header);
    responseHeaders.set("x-projection-id", entry.projectionHint);
    responseHeaders.set(PROJECTION_HINT_HEADER, entry.projectionHint);
    if (entry.tenantSlugHint) {
      responseHeaders.set(TENANT_SLUG_HINT_HEADER, entry.tenantSlugHint);
    }
  }

  /* --- Phase B: session + onboarding guards --- */
  if (isGuarded(pathname)) {
    // Session gate: when the identity authority is configured, guarded
    // surfaces require a session credential (iw_session platform cookie or
    // the Descope DS cookie). Authorization headers on document requests are
    // not expected but accepted. When Descope is not configured the app runs
    // in preview mode and this gate is skipped.
    const identityConfigured = Boolean(process.env.NEXT_PUBLIC_DESCOPE_PROJECT_ID);
    const hasSession = Boolean(
      request.cookies.get("iw_session")?.value ||
        request.cookies.get("DS")?.value ||
        request.headers.get("authorization")
    );
    if (identityConfigured && !hasSession) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.search = `?next=${encodeURIComponent(pathname + search)}`;
      return NextResponse.redirect(url);
    }

    // Onboarding gate: required for workspace routes when identity is configured.
    // In preview mode (no Descope), skip — the workspace is accessible for
    // visual verification and development. The onboarding flow works without
    // Descope but the HMAC-signed cookie requires completing the full flow.
    if (identityConfigured) {
      const state = await decodeOnboardingState(request.cookies.get(ONBOARDING_COOKIE)?.value);
      if (!state || !state.completed) {
        const url = request.nextUrl.clone();
        url.pathname = "/onboarding";
        url.search = pathname === "/" ? "" : `?next=${encodeURIComponent(pathname + search)}`;
        return NextResponse.redirect(url);
      }
    }
  }

  if (responseHeaders) {
    return NextResponse.next({ request: { headers: responseHeaders } });
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
