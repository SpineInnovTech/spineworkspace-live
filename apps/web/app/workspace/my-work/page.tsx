import { headers } from "next/headers";
import { ProjectionRouteRuntime } from "@/components/projections/projection-route-runtime";
import { loadMyWorkProjection } from "@/lib/projection-route-loader";

export default async function MyWorkPage({
  searchParams,
}: {
  searchParams: Promise<{ projection?: string }>;
}) {
  const { projection } = await searchParams;
  const incoming = new Headers(await headers());
  if (projection?.trim()) {
    incoming.set("x-projection-query", projection.trim());
  }
  const result = await loadMyWorkProjection({
    requestHeaders: incoming,
    projectionHint: projection ?? null,
  });
  const requestedViewPath = result.status === "ready" ? result.view.path : "";
  return <ProjectionRouteRuntime result={result} requestedViewPath={requestedViewPath} />;
}
