import type { Metadata } from "next";
import { headers } from "next/headers";
import { ProjectionRouteRuntime } from "@/components/projections/projection-route-runtime";
import { MyWorkCanvas } from "@/components/projections/my-work-canvas";
import { loadMyWorkProjection } from "@/lib/projection-route-loader";

export const metadata: Metadata = {
  title: "Organization – Work | SpineWorkspace",
  description: "Organization work projected from the org Spine.",
};

export default async function OrganizationWorkPage() {
  const headerList = await headers();
  const result = await loadMyWorkProjection({
    requestHeaders: new Headers(headerList),
    scope: { scope: "organization" },
  });
  const requestedViewPath = result.status === "ready" ? result.view.path : "";
  return (
    <ProjectionRouteRuntime
      result={result}
      requestedViewPath={requestedViewPath}
      readyContent={result.status === "ready" ? <MyWorkCanvas result={result} /> : undefined}
    />
  );
}
