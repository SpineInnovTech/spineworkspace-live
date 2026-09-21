import { headers } from "next/headers";
import { ProjectionRouteRuntime } from "@/components/projections/projection-route-runtime";
import { HomeIAView } from "@/components/views/home-ia-view";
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
  const viewPath = route.view.join("/");

  if (viewPath === "home") {
    return <HomeIAView />;
  }

  const incomingHeaders = requestHeaders ?? new Headers(await headers());
  const result = await loadRoute({ viewPath, requestHeaders: incomingHeaders });

  return <ProjectionRouteRuntime result={result} requestedViewPath={viewPath} />;
}
