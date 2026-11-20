import "server-only";

function configuredUrl(raw: string | undefined, keepPath: boolean): string | null {
  if (!raw) return null;
  try {
    const url = new URL(raw);
    const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if (url.username || url.password) return null;
    if (url.protocol !== "https:" && !(url.protocol === "http:" && loopback && process.env.NODE_ENV !== "production")) {
      return null;
    }
    return keepPath ? `${url.origin}${url.pathname}`.replace(/\/$/, "") : url.origin;
  } catch {
    return null;
  }
}

/** One Auth (Neon Auth) endpoint the Console sign-in and renewal call from the browser. */
export function consoleAuthUrl(): string | null {
  return configuredUrl(process.env.NEON_AUTH_URL ?? process.env.NEXT_PUBLIC_NEON_AUTH_URL, true);
}

/** The Workbench origin, for password recovery and for non-administrators. */
export function workbenchOrigin(): string | null {
  return configuredUrl(process.env.ONE_ACCESS_LOGIN_URL, false);
}
