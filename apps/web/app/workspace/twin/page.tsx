import type { Metadata } from "next";
import { headers } from "next/headers";
import { ProjectionRouteRuntime } from "@/components/projections/projection-route-runtime";
import { TwinProjectionSurface } from "@/components/projections/twin-projection-surface";
import { loadMyWorkProjection } from "@/lib/projection-route-loader";

export const metadata: Metadata = {
  title: "My Twin | SpineWorkspace",
  description: "Twin context projected from Spine Fabric.",
};

export default async function TwinPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; projection?: string }>;
}) {
  const [{ tab, projection }, headerList] = await Promise.all([searchParams, headers()]);
  const result = await loadMyWorkProjection({
    requestHeaders: new Headers(headerList),
    projectionHint: projection ?? null,
  });
  const requestedViewPath = result.status === "ready" ? result.view.path : "";
  return (
    <ProjectionRouteRuntime
      result={result}
      requestedViewPath={requestedViewPath}
      readyContent={
        result.status === "ready" ? (
          <TwinProjectionSurface key="twin-surface" result={result} tab={tab} />
        ) : undefined
      }
    />
  );
}
