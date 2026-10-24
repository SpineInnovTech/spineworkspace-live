import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { canonicalProductPath, relocationFor, resolveDomainRoute } from "@spineworkspace/workbench-config";
import { ProjectionRouteRuntime } from "@/components/projections/projection-route-runtime";
import { loadProjectionRoute } from "@/lib/projection-route-loader";
import { getViewCanvasBlocks, resolveProjectionLabel } from "@/lib/projection-registry/registry";

export default async function DomainWorkPage({ params, searchParams }: {
  params: Promise<{ domain: string; view: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ domain, view }, query, incoming] = await Promise.all([params, searchParams, headers()]);
  const first = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;
  const context = resolveDomainRoute(domain, first(query.projection));
  if (!context) notFound();
  const projectionId = context.projectionId ? resolveProjectionLabel(context.projectionId) ?? context.projectionId : null;
  const relocated = relocationFor(projectionId, view.join("/"));
  if (relocated) {
    const destination = new URL(canonicalProductPath(relocated.to.href) ?? relocated.to.href, "https://product.invalid");
    for (const [key, value] of Object.entries(query)) {
      if (destination.searchParams.has(key)) continue;
      for (const item of Array.isArray(value) ? value : value === undefined ? [] : [value]) destination.searchParams.append(key, item);
    }
    redirect(destination.pathname + destination.search);
  }
  if (!context.projectionId) return <section className="p-6 space-y-3" role="status">
    <h1 className="text-xl font-semibold">Platform work view unavailable</h1>
    <p>This catalog entry has no active Work projection.</p>
    <a href="/platform" className="underline">Open Platform</a>
  </section>;
  const result = await loadProjectionRoute({
    requestHeaders: new Headers(incoming),
    projectionId: projectionId!,
    viewPath: view.join("/"),
    selection: { entityId: first(query.entityId) ?? first(query.entity), workId: first(query.workId) },
    scope: first(query.scope) === "team" || first(query.scope) === "organization" || first(query.scope) === "personal"
      ? { scope: first(query.scope) as "team" | "organization" | "personal", teamId: first(query.team) } : undefined,
  });
  return <ProjectionRouteRuntime result={result} requestedViewPath={view.join("/")}
    canvasBlocks={result.status === "ready" ? getViewCanvasBlocks(result.profile.projectionId ?? "", result.view) : undefined} />;
}
