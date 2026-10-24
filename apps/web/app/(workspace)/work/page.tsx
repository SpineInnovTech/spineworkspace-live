import { headers } from "next/headers";
import { ProjectionRouteRuntime } from "@/components/projections/projection-route-runtime";
import { MyWorkCanvas } from "@/components/projections/my-work-canvas";
import { loadMyWorkProjection } from "@/lib/projection-route-loader";

export default async function MyWorkPage({
  searchParams,
}: {
  searchParams: Promise<{
    projection?: string;
    scope?: string;
    team?: string;
    entity?: string;
    entityId?: string;
    workId?: string;
  }>;
}) {
  const [{ projection, scope, team, entity, entityId, workId }, headerList] = await Promise.all([
    searchParams,
    headers(),
  ]);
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
    selection: { entityId: entityId ?? entity, workId },
    scope: requestedScope,
  });
  const requestedViewPath = result.status === "ready" ? result.view.path : "";
  // Blueprint composition: authorized-ready → MyWorkCanvas is the surface;
  // the runtime keeps authority states, nav-summary publishing, and the Twin
  // rail. No duplicate domain dashboard on this route.
  return (
    <ProjectionRouteRuntime
      result={result}
      requestedViewPath={requestedViewPath}
      readyContent={result.status === "ready" ? <MyWorkCanvas result={result} /> : undefined}
    />
  );
}
