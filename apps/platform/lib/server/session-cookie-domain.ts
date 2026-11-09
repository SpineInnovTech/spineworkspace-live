/** Only the owned product domains may carry a cross-host One Auth session. */
export function sessionCookieDomain(): string | undefined {
  const configured = process.env.AUTH_COOKIE_DOMAIN?.trim().replace(/^\./, "").toLowerCase();
  return configured === "spineworkspace.com" || configured === "test.spineworkspace.com"
    ? configured
    : undefined;
}
