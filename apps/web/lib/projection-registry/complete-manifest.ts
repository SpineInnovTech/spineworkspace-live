import { DONOR_VIEW_CATALOG, PROJECTION_DONORS } from "./donor-catalog";
import type { ProjectionManifest, ViewManifest } from "./types";

function enrichBaseView(
  view: ViewManifest,
  fallback: ViewManifest,
  projection: ProjectionManifest
): ViewManifest {
  const donors = PROJECTION_DONORS[projection.id] ?? [];
  return {
    ...fallback,
    ...view,
    group: view.group ?? fallback.group ?? "Work",
    source: view.source ??
      fallback.source ??
      (donors[0]
        ? { ...donors[0], sourceView: view.path, mode: "derived" as const }
        : undefined),
    metrics: view.metrics ?? fallback.metrics,
    fields: view.fields ?? fallback.fields,
    actions: view.actions ?? fallback.actions,
    signals: view.signals ?? fallback.signals,
    canvas: view.canvas ?? fallback.canvas,
  };
}

export function completeProjectionManifest(base: ProjectionManifest): ProjectionManifest {
  const donorViews = DONOR_VIEW_CATALOG[base.id] ?? [];
  const donorByPath = new Map(donorViews.map((view) => [view.path, view]));
  const firstDonorView = donorViews[0];

  const baseViews = base.views.map((view) =>
    enrichBaseView(view, donorByPath.get(view.path) ?? firstDonorView ?? view, base)
  );

  const existingPaths = new Set(baseViews.map((view) => view.path));
  const appendedViews = donorViews.filter((view) => !existingPaths.has(view.path));
  const views = [...baseViews, ...appendedViews];

  const homeView =
    base.homeView ??
    views.find((view) => view.path === "dashboard")?.path ??
    views.find((view) => view.kind === "dashboard")?.path ??
    views[0]?.path;

  return {
    ...base,
    views,
    donors: PROJECTION_DONORS[base.id],
    homeView,
  };
}
