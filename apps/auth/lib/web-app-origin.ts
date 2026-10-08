/** Workspace app origin — session cookie is set on this host after handoff. */
export function webAppOrigin(): string {
  const raw =
    process.env.NEXT_PUBLIC_WEB_APP_URL ??
    process.env.WEB_APP_URL ??
    "https://app.spineworkspace.com";
  return raw.replace(/\/+$/, "");
}
