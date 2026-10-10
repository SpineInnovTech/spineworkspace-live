import { headers } from "next/headers";
import { ProjectionRouteRuntime } from "@/components/projections/projection-route-runtime";
import { MyWorkCanvas } from "@/components/projections/my-work-canvas";
import { loadMyWorkProjection } from "@/lib/projection-route-loader";

export default async function MyWorkPage({
  searchParams,
}: {
  searchParams: Promise<{ projection?: string; scope?: string; team?: string }>;
}) {
  const [{ projection, scope, team }, headerList] = await Promise.all([searchParams, headers()]);
  const incoming = new Headers(headerList);
  if (projection?.trim()) {
    incoming.set("x-projection-query", projection.trim());
  }
  const requestedScope =
    scope === "team" || scope === "organization" || scope === "personal"
      ? ({ scope, teamId: team?.trim() || undefined } as const)
      : undefined;
  const result = await loadMyWorkProjection({
    requestHeaders: incoming,
    projectionHint: projection ?? null,
    scope: requestedScope,
  });
  const requestedViewPath = result.status === "ready" ? result.view.path : "";
  return (
    <>
      {result.status === "ready" ? <MyWorkCanvas result={result} /> : null}
      <ProjectionRouteRuntime result={result} requestedViewPath={requestedViewPath} />
    </>
  );
}
