/**
 * Console sign-in paths (ADR-2026-11-20-01). Safe in client and server code.
 *
 * A `next` path is only ever a same-origin Console path. It never carries a
 * credential and never points at the sign-in or API routes. The operator
 * Control Board left Platform (ADR-2026-11-26-04), so `/control` is no longer a
 * destination for anyone; operators use the external operator console link.
 */

import { consolePath, withoutConsoleBasePath } from "./console-path";

export const CONSOLE_LOGIN_PATH = "/login";

const CREDENTIAL_KEYS = /^(token|access_token|session_token|credential|code)$/i;

export function boundedConsolePath(path: string | null | undefined): string | null {
  if (typeof path !== "string" || !path.startsWith("/") || path.startsWith("//")) return null;
  if (path.length > 2048 || path.includes("\\")) return null;
  if ([...path].some((char) => char.charCodeAt(0) <= 32 || char.charCodeAt(0) === 127)) return null;
  let url: URL;
  try {
    url = new URL(path, "https://console.invalid");
  } catch {
    return null;
  }
  if (url.origin !== "https://console.invalid") return null;
  if ([...url.searchParams.keys()].some((key) => CREDENTIAL_KEYS.test(key))) return null;
  if (/(?:^#|[&#])(?:token|access_token|session_token|credential|code)=/i.test(url.hash)) return null;
  const pathname = withoutConsoleBasePath(url.pathname);
  // Encoded separators must not turn an allowed return into a different route
  // after the browser or framework decodes it.
  if (/%(?:2f|5c|25|0[0-9a-f]|1[0-9a-f]|7f)/i.test(pathname)) return null;
  let decoded: string;
  try { decoded = decodeURIComponent(pathname); } catch { return null; }
  if (decoded === CONSOLE_LOGIN_PATH || decoded.startsWith(`${CONSOLE_LOGIN_PATH}/`)) return null;
  if (decoded === "/api" || decoded.startsWith("/api/")) return null;
  return `${pathname}${url.search}${url.hash}`;
}

function isRetiredControlBoard(path: string): boolean {
  const pathname = decodeURIComponent(new URL(path, "https://console.invalid").pathname);
  return pathname === "/control" || pathname.startsWith("/control/");
}

/** The Console sign-in page, returning to `currentPath` afterwards when it is safe. */
export function consoleLoginPath(currentPath?: string | null): string {
  const next = boundedConsolePath(currentPath);
  const login = consolePath(CONSOLE_LOGIN_PATH);
  return next && next !== "/" ? `${login}?${new URLSearchParams({ next })}` : login;
}

/** Where a verified administrator, platform owner or not, lands after sign-in. */
export function consoleDestination(next: string | null | undefined): string {
  const path = boundedConsolePath(next);
  if (path && path !== "/" && !isRetiredControlBoard(path)) return path;
  return "/";
}

/**
 * Create Account hands the readiness return to the Workbench as `console_next`
 * and keeps a first-party copy so the return survives a fresh visit to /login.
 * The value is always a bounded Console path — never a credential, never
 * cross-origin — and both write and read re-validate it.
 */
export const CONSOLE_SIGNUP_RETURN_COOKIE = "spine_console_signup_next";
const SIGNUP_RETURN_MAX_AGE_SECONDS = 600;

export function signupReturnCookie(next: string | null | undefined): { name: string; value: string; maxAge: number } | null {
  const path = boundedConsolePath(next);
  if (!path || path === "/") return null;
  // Cookie-octets exclude `;`, `,` and friends, so the bounded path travels
  // percent-encoded and is re-validated after decoding.
  return { name: CONSOLE_SIGNUP_RETURN_COOKIE, value: encodeURIComponent(path), maxAge: SIGNUP_RETURN_MAX_AGE_SECONDS };
}

/** The bounded return a previous Create Account click preserved, if any. */
export function readSignupReturn(value: string | null | undefined): string | null {
  if (typeof value !== "string" || !value) return null;
  let candidate = value;
  if (!candidate.startsWith("/")) {
    try {
      candidate = decodeURIComponent(value);
    } catch {
      return null;
    }
  }
  const path = boundedConsolePath(candidate);
  return path && path !== "/" ? path : null;
}
