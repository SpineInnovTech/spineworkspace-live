/** Workspace app origin — session cookie is set on this host after handoff. */
export function webAppOrigin(env: Record<string, string | undefined> = process.env): string | null {
  const raw = env.NEXT_PUBLIC_WEB_APP_URL ?? env.WEB_APP_URL ?? "https://app.spineworkspace.com";
  try {
    const url = new URL(raw);
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if (
      url.username ||
      url.password ||
      url.pathname !== "/" ||
      url.search ||
      url.hash ||
      (url.protocol !== "https:" &&
        !(url.protocol === "http:" && local && env.NODE_ENV !== "production"))
    )
      return null;
    return url.origin;
  } catch {
    return null;
  }
}
