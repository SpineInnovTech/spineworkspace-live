/** Keep the Console journey explicit without changing other frontend returns. */
export function platformLoginUrl(configured: string | null): string | null {
  if (!configured) return null;
  try {
    const url = new URL(configured);
    const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if (
      url.username ||
      url.password ||
      (url.protocol !== "https:" &&
        !(url.protocol === "http:" && loopback && process.env.NODE_ENV !== "production"))
    )
      return null;
    url.searchParams.delete("return");
    url.searchParams.delete("returnTo");
    url.searchParams.set("next", "/auth/platform?target=integrations");
    url.hash = "";
    return url.href;
  } catch {
    return null;
  }
}
