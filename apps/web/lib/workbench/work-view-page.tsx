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

const TOP_LEVEL_EXECUTION_REDIRECTS: Record<string, string> = {
  inbox: "/workspace/inbox",
  tasks: "/workspace/tasks",
  queue: "/workspace/queue",
  approvals: "/workspace/approvals",
  notifications: "/workspace/notifications",
  "recent-work": "/workspace/recents",
  recents: "/workspace/recents",
  favorites: "/workspace/favorites",
};

interface WorkViewPageProps {
  params: Promise<{ view: string[] }>;
  requestHeaders?: Headers;
  loadRoute?: (input: ProjectionRouteLoaderInput) => Promise<ProjectionRouteResult>;
}

export async function renderWorkViewPage({
  params,
  requestHeaders,
  loadRoute = loadProjectionRoute,
}: WorkViewPageProps) {
  const route = await params;
  const segments = route.view;

  if (segments.join("/") === "home") {
    return <HomeIASurface />;
  }

  // Shared work areas retain their existing top-level destinations.
  if (segments.length === 1) {
    const slug = segments[0];
    if (TOP_LEVEL_EXECUTION_REDIRECTS[slug]) {
      redirect(TOP_LEVEL_EXECUTION_REDIRECTS[slug]);
    }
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
