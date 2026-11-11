/** Retired prototype routes delegate to the configured, authenticated Console. */
export function platformEntry(
  route: "grants" | "connections",
  configured: string | undefined,
  production: boolean
): string | null {
  if (!configured) return null;
  try {
    const origin = new URL(configured),
      loopback = ["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname);
    if (
      origin.username ||
      origin.password ||
      origin.search ||
      origin.hash ||
      origin.pathname !== "/" ||
      (origin.protocol !== "https:" && !(origin.protocol === "http:" && loopback && !production))
    )
      return null;
    return new URL(route === "grants" ? "/account#host-consent" : "/integrate", origin).href;
  } catch {
    return null;
  }
}
