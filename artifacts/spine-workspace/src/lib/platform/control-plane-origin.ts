/**
 * Control-plane origin from environment — never hardcode platform host in UI.
 */

export function getControlPlaneOrigin(): string | null {
  const configured =
    process.env.NEXT_PUBLIC_PLATFORM_ORIGIN?.trim() ||
    process.env.NEXT_PUBLIC_PLATFORM_URL?.trim() ||
    "";
  if (!configured) return null;
  try {
    const url = new URL(configured);
    if ((url.protocol !== "https:" && url.protocol !== "http:") || url.username || url.password || url.pathname !== "/" || url.search || url.hash) return null;
    return url.origin;
  } catch {
    return null;
  }
}

export function getControlPlaneUrl(controlPlanePath: string): string | null {
  const origin = getControlPlaneOrigin();
  if (!origin) return null;
  const path = controlPlanePath.startsWith("/") ? controlPlanePath : `/${controlPlanePath}`;
  return `${origin}${path}`;
}
