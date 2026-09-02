import { DONOR_VIEW_CATALOG, PROJECTION_DONORS } from "./donor-catalog";
import type { ProjectionManifest, ViewManifest } from "./types";

function enrichBaseView(
  view: ViewManifest,
  donorView: ViewManifest | undefined,
  projection: ProjectionManifest
): ViewManifest {
  const donors = PROJECTION_DONORS[projection.id] ?? [];
  const isUnmatched = view.id === "opportunities" && projection.id === "sales";
  const source =
    view.source ??
    donorView?.source ??
    (isUnmatched
      ? undefined
      : donors[0]
        ? { ...donors[0], sourceView: view.path, mode: "derived" as const }
        : undefined);

  return {
    ...donorView,
    ...view,
    group: view.group ?? donorView?.group ?? "Work",
    source,
    metrics: view.metrics ?? donorView?.metrics,
    fields: view.fields ?? donorView?.fields,
    actions: view.actions ?? donorView?.actions,
    signals: view.signals ?? donorView?.signals,
    canvas: view.canvas ?? donorView?.canvas,
  };
}

export function completeProjectionManifest(base: ProjectionManifest): ProjectionManifest {
  const donorViews = DONOR_VIEW_CATALOG[base.id] ?? [];
  const donorByPath = new Map(donorViews.map((view) => [view.path, view]));

  const baseViews = base.views.map((view) =>
    enrichBaseView(view, donorByPath.get(view.path), base)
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
