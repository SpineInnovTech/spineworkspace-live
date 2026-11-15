/** Keep the Console journey explicit without changing other frontend returns. */
export function platformLoginUrl(configured: string | null, currentPath?: string): string | null {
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
    const bounded = currentPath && currentPath.startsWith("/") && !currentPath.startsWith("//")
      && !currentPath.includes("\\") && ![...currentPath].some(char => char.charCodeAt(0) <= 32 || char.charCodeAt(0) === 127) && currentPath.length <= 2048
      && !/(?:^|[&#])(?:token|access_token|session_token|credential|code)=/i.test(new URL(currentPath, "https://console.invalid").hash)
      && ![...new URL(currentPath, "https://console.invalid").searchParams.keys()].some(key => /^(token|access_token|session_token|credential|code)$/i.test(key));
    url.searchParams.set("next", bounded
      ? `/auth/platform?${new URLSearchParams({ target: "resume", path: currentPath })}`
      : "/auth/platform?target=integrations");
    url.hash = "";
    return url.href;
  } catch {
    return null;
  }
}
