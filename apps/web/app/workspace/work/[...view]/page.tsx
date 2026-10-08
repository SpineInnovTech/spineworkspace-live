import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { relocationFor } from "@spineworkspace/workbench-config";
import { ProjectionRouteRuntime } from "@/components/projections/projection-route-runtime";
import { HomeIASurface } from "@/components/views/home-ia-surface";
import {
  getViewCanvasBlocks,
  projectionHomeViewPath,
  resolveProjectionLabel,
} from "@/lib/projection-registry/registry";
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
  const segments = route.view;

  if (segments.join("/") === "home") {
    return <HomeIASurface />;
  }

  const incomingHeaders = requestHeaders ?? new Headers(await headers());

  // Canonical grammar: /workspace/work/{projectionId}/{viewPath}. A leading
  // projection label is an assertion of the authority-bound projection —
  // the loader forbids on mismatch. A bare label lands on its home view,
  // but a single-segment view path always wins (labels can collide with
  // view paths, e.g. `campaigns`, `content`).
  const requestedProjection = resolveProjectionLabel(segments[0]);
  const qualified = requestedProjection !== null && segments.length > 1;
  const viewPath = qualified ? segments.slice(1).join("/") : segments.join("/");

  // Items that moved out of domain Work (Capabilities, Platform Health, Task
  // Manager, Tasks Cards, People Team, Product Client/Views, API Portfolio,
  // Intelligence Center) redirect to their new home in the topology.
  const relocated = relocationFor(qualified ? requestedProjection : null, viewPath);
  if (relocated) {
    redirect(relocated.to.href);
  }

  const result = await loadRoute({
    viewPath,
    projectionId: qualified ? requestedProjection : undefined,
    requestHeaders: incomingHeaders,
  });

  if (result.status === "not_found" && requestedProjection && segments.length === 1) {
    redirect(
      `/workspace/work/${requestedProjection}/${projectionHomeViewPath(requestedProjection)}`
    );
  }

  const canvasBlocks =
    result.status === "ready"
      ? getViewCanvasBlocks(result.profile.projectionId ?? "", result.view)
      : undefined;

  return (
    <ProjectionRouteRuntime
      result={result}
      requestedViewPath={viewPath}
      canvasBlocks={canvasBlocks}
    />
  );
}
