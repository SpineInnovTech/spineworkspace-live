import { headers } from "next/headers";

import { ProjectionRouteRuntime } from "@/components/projections/projection-route-runtime";
import {
  loadProjectionRoute,
  type ProjectionRouteLoaderInput,
  type ProjectionRouteResult,
} from "@/lib/projection-route-loader";

interface WorkViewPageProps {
  params: Promise<{ view: string[] }>;
  requestHeaders?: Headers;
  loadRoute?: (input: ProjectionRouteLoaderInput) => Promise<ProjectionRouteResult>;
}

export default async function WorkViewPage({
  params,
  requestHeaders,
  loadRoute = loadProjectionRoute,
}: WorkViewPageProps) {
  const route = await params;
  const incomingHeaders = requestHeaders ?? new Headers(await headers());
  const result = await loadRoute({
    viewPath: route.view.join("/"),
    requestHeaders: incomingHeaders,
  });

  return <ProjectionRouteRuntime result={result} />;
}
