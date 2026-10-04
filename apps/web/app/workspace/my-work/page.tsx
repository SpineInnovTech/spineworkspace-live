import { headers } from "next/headers";
import { ProjectionRouteRuntime } from "@/components/projections/projection-route-runtime";
import { loadMyWorkProjection } from "@/lib/projection-route-loader";

export default async function MyWorkPage() {
  const result = await loadMyWorkProjection({
    requestHeaders: new Headers(await headers()),
  });
  const requestedViewPath = result.status === "ready" ? result.view.path : "";
  return <ProjectionRouteRuntime result={result} requestedViewPath={requestedViewPath} />;
}
