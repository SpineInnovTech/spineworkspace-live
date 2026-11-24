import type { Metadata } from "next";
import { headers } from "next/headers";
import { loadProjectionRoute } from "@/lib/projection-route-loader";
import { WorkbenchClientWrapper } from "@/components/workbench/workbench-client-wrapper";

export const metadata: Metadata = {
  title: "Unified Workbench | SpineWorkspace",
  description: "One common Workbench where humans, Twin, specialized agents, and execution services collaborate.",
};

export default async function WorkspaceWorkbenchPage({
  searchParams,
}: {
  searchParams: Promise<{ surface?: string; domain?: string; view?: string }>;
}) {
  const { surface, domain, view } = await searchParams;
  const initialSurface =
    surface === "canvas" || surface === "twin" || surface === "library" || surface === "workbench"
      ? (surface as "workbench" | "canvas" | "twin" | "library")
      : "workbench";

  const requestHeaders = new Headers(await headers());
  
  // Load authorized projection from Gateway
  const projectionResult = await loadProjectionRoute({
    viewPath: view ?? "dashboard",
    requestHeaders,
    projectionHint: domain ?? null,
  });

  const payload = projectionResult.status === "ready" ? projectionResult.payload : null;
  const activeContext = projectionResult.status === "ready" ? projectionResult.activeContext : null;
  const projectionId = projectionResult.status === "ready" ? projectionResult.profile.projectionId : null;
  const goalsContext = activeContext?.goalsContext ?? null;

  return (
    <WorkbenchClientWrapper
      payload={payload}
      activeContext={activeContext}
      projectionId={projectionId}
      initialSurface={initialSurface}
      initialDomainId={domain}
      initialViewId={view}
      goalsContext={goalsContext}
    />
  );
}