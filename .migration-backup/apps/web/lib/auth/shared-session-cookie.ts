/**
 * Optional One Auth cookie scope for the separately deployed Platform console.
 * Only the owned product domains may share a browser session. Preview and
 * localhost stay host-only, and a misconfigured domain cannot widen scope.
 */
export function sharedSessionCookieDomain(publicOrigin: string): string | undefined {
  const configured = process.env.AUTH_COOKIE_DOMAIN?.trim().replace(/^\./, "").toLowerCase();
  if (configured !== "spineworkspace.com" && configured !== "test.spineworkspace.com") return undefined;
  try {
    const host = new URL(publicOrigin).hostname.toLowerCase();
    if ((host === "test.spineworkspace.com" || host.endsWith(".test.spineworkspace.com")) && configured !== "test.spineworkspace.com") return undefined;
    return host === configured || host.endsWith(`.${configured}`) ? configured : undefined;
  } catch {
    return undefined;
  }
}

/** Clear the old host-only cookie during a domain-cookie rollout and sign-out. */
export function hostOnlySessionExpiry(secure: boolean, name = "iw_session"): string {
  return `${name}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax${secure ? "; Secure" : ""}`;
}
