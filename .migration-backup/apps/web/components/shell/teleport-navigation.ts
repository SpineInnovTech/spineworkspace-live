import { domainWorkRoute, safeWorkspacePath, workProfileHomePath } from "@spineworkspace/workbench-config";
import {
  getViewByPath,
  projectionHomeViewPath,
  resolveProjectionLabel,
} from "@/lib/projection-registry/registry";

/** Current Web routes only. Catalog resolution is not an authorization grant. */
export function workspaceViewHref(projectionLabel: string, viewPath?: string, resolvedHref?: string): string | null {
  const projection = resolveProjectionLabel(projectionLabel);
  if (!projection) return null;
  if (projection === "personal" && !viewPath) {
    return workProfileHomePath({ role: "personal", projectionId: projection });
  }
  const view = viewPath ?? projectionHomeViewPath(projection);
  if (!getViewByPath(projection, view)) return null;
  const destination = domainWorkRoute(projection, view);
  if (!resolvedHref) return destination;

  // Preserve context supplied by the resolved menu for this exact view. Never
  // carry an unrelated domain's entity/work selection or an external href.
  const safeHref = safeWorkspacePath(resolvedHref);
  if (!safeHref) return destination;
  const url = new URL(safeHref, "https://workspace.invalid");
  const segments = url.pathname.match(/^\/workspace\/work\/([^/]+)\/(.+)$/);
  return segments && resolveProjectionLabel(segments[1]) === projection && segments[2] === view
    ? destination + url.search + url.hash
    : destination;
}

export { resolveProjectionLabel };
