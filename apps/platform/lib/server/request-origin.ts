/** Next may reconstruct request.url using the listener rather than the public host. */
export function isSameOriginMutation(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  const rawOrigin = request.headers.get("origin");
  if (!rawOrigin || (site && site !== "same-origin")) return false;
  try {
    const origin = new URL(rawOrigin);
    if (origin.origin !== rawOrigin || !["https:", "http:"].includes(origin.protocol)) return false;
    if (origin.origin === new URL(request.url).origin) return true;
    // A browser's Fetch Metadata header is set by the user agent. Only use
    // Host to recover the public origin when that header confirms same-origin.
    return site === "same-origin" && origin.host === request.headers.get("host");
  } catch {
    return false;
  }
}
