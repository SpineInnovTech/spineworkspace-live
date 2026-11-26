/**
 * Console sign-in paths (ADR-2026-11-20-01). Safe in client and server code.
 *
 * A `next` path is only ever a same-origin Console path. It never carries a
 * credential and never points at the sign-in or API routes. The operator
 * Control Board left Platform (ADR-2026-11-26-04), so `/control` is no longer a
 * destination for anyone; operators use the external operator console link.
 */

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
  const pathname = url.pathname;
  if (pathname === CONSOLE_LOGIN_PATH || pathname.startsWith(`${CONSOLE_LOGIN_PATH}/`)) return null;
  if (pathname === "/api" || pathname.startsWith("/api/")) return null;
  return `${pathname}${url.search}${url.hash}`;
}

function isRetiredControlBoard(path: string): boolean {
  const pathname = new URL(path, "https://console.invalid").pathname;
  return pathname === "/control" || pathname.startsWith("/control/");
}

/** The Console sign-in page, returning to `currentPath` afterwards when it is safe. */
export function consoleLoginPath(currentPath?: string | null): string {
  const next = boundedConsolePath(currentPath);
  return next && next !== "/" ? `${CONSOLE_LOGIN_PATH}?${new URLSearchParams({ next })}` : CONSOLE_LOGIN_PATH;
}

/** Where a verified administrator, platform owner or not, lands after sign-in. */
export function consoleDestination(next: string | null | undefined): string {
  const path = boundedConsolePath(next);
  if (path && path !== "/" && !isRetiredControlBoard(path)) return path;
  return "/overview";
}
