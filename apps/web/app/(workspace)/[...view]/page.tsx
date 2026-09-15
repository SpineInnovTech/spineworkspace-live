import { headers } from "next/headers";

// Work View Page — catch-all route for all Work section views.
// Resolves view path → loadProjectionRoute → ProjectionRouteRuntime → DomainViewShell.
// Part of the User path: subdomain → department → role → projection = f(role, dept, industry, policy).

import { ProjectionRouteRuntime } from "@/components/projections/projection-route-runtime";
import {
  loadProjectionRoute,
  type ProjectionRouteLoaderInput,
  type ProjectionRouteResult,
} from "@/lib/projection-route-loader";

import { HomeIAView } from "@/components/views/home-ia-view";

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
  const result = await loadRoute({
    viewPath,
    requestHeaders: incomingHeaders,
  });

  return <ProjectionRouteRuntime result={result} requestedViewPath={viewPath} />;
}
