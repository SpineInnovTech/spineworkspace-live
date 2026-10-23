import { resolveProjectionLabel } from "@/lib/projection-registry/registry";

/**
 * Derives the authority-bound work view path from a workspace Work URL.
 * Mirrors `apps/web/app/workspace/work/[...view]/page.tsx` segment rules.
 */
export function parseWorkRoutePathname(pathname: string): string | null {
  const domain = pathname.match(/^\/work\/domains\/[^/]+\/(.+)$/);
  if (domain) return domain[1];
  const match = pathname.match(/^\/(?:workspace\/)?work\/(.+)$/);
  if (!match) return null;
  const segments = match[1].split("/").filter(Boolean);
  if (segments.length === 0) return null;

  const requestedProjection = resolveProjectionLabel(segments[0]);
  const qualified = requestedProjection !== null && segments.length > 1;
  return qualified ? segments.slice(1).join("/") : segments.join("/");
}
