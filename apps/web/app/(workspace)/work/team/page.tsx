import type { Metadata } from "next";
import { headers } from "next/headers";
import { ProjectionRouteRuntime } from "@/components/projections/projection-route-runtime";
import { MyWorkCanvas } from "@/components/projections/my-work-canvas";
import { loadMyWorkProjection } from "@/lib/projection-route-loader";

export const metadata: Metadata = {
  title: "My Team – Work | SpineWorkspace",
  description: "Team-scoped work, assignments, priorities, and outcomes.",
};

export default async function TeamWorkPage({
  searchParams,
}: {
  searchParams: Promise<{ team?: string; entity?: string; entityId?: string; workId?: string }>;
}) {
  const [{ team, entity, entityId, workId }, incoming] = await Promise.all([
    searchParams,
    headers(),
  ]);
  const requestHeaders = new Headers(incoming);
  // The sidebar has no team authority. Resolve the permitted team list from
  // the canvas on direct entry; an explicit team is reauthorized there too.
  const membership = team?.trim() ? null : await loadMyWorkProjection({ requestHeaders });
  const teamId =
    team?.trim() ||
    (membership?.status === "ready" ? membership.scopeAvailable?.teamIds[0] : undefined);
  const result = teamId
    ? await loadMyWorkProjection({
        requestHeaders,
        scope: { scope: "team", teamId },
        selection: { entityId: entityId ?? entity, workId },
      })
    : membership && membership.status !== "ready"
      ? membership
      : {
          status: "forbidden" as const,
          message: "No team workspace is authorized for this membership.",
        };
  return (
    <ProjectionRouteRuntime
      result={result}
      requestedViewPath={result.status === "ready" ? result.view.path : ""}
      readyContent={result.status === "ready" ? <MyWorkCanvas result={result} /> : undefined}
    />
  );
}
