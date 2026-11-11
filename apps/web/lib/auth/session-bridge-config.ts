/** Exact operator-configured browser origins; this list never supplies identity. */
export function sessionBridgeOrigins(env: {
  PLATFORM_CONSOLE_URL?: string; SESSION_BRIDGE_ALLOWED_ORIGINS?: string; NODE_ENV?: string;
}): string[] {
  const origins = new Set<string>();
  for (const value of [env.PLATFORM_CONSOLE_URL, ...(env.SESSION_BRIDGE_ALLOWED_ORIGINS ?? "").split(",")]) {
    if (!value?.trim()) continue;
    try {
      const url = new URL(value.trim());
      const local = env.NODE_ENV !== "production" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
      if (url.username || url.password || url.search || url.hash || url.pathname !== "/" || (url.protocol !== "https:" && !(local && url.protocol === "http:"))) continue;
      origins.add(url.origin);
    } catch { /* Invalid configuration grants no embedding permission. */ }
  }
  return [...origins];
}

export function sessionBridgeHeaders(origins: string[]): Record<string, string> {
  return { "Content-Security-Policy": `frame-ancestors 'self'${origins.length ? ` ${origins.join(" ")}` : ""}`,
    "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer", "X-Content-Type-Options": "nosniff" };
}
