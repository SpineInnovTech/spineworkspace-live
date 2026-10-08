/**
 * Control-plane origin from environment — never hardcode platform host in UI.
 */

export function getControlPlaneOrigin(): string | null {
  const origin =
    process.env.NEXT_PUBLIC_PLATFORM_ORIGIN?.trim() ||
    process.env.NEXT_PUBLIC_PLATFORM_URL?.trim() ||
    "";
  if (!origin) return null;
  return origin.replace(/\/$/, "");
}

export function getControlPlaneUrl(controlPlanePath: string): string | null {
  const origin = getControlPlaneOrigin();
  if (!origin) return null;
  const path = controlPlanePath.startsWith("/") ? controlPlanePath : `/${controlPlanePath}`;
  return `${origin}${path}`;
}
