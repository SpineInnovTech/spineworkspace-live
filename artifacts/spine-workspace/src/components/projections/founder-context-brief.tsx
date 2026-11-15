"use client";

import type { ActiveContextBundle } from "@spineworkspace/context-contracts";
import type { ResolvedProjectionProfile, ResolvedWorkView } from "@spineworkspace/workbench-config";
import type { AuthorizedSignal, AuthorizedSpineEntity } from "./domain-view-shell";

interface FounderContextBriefProps {
  profile: ResolvedProjectionProfile;
  view: ResolvedWorkView;
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  context: ActiveContextBundle | null;
}

/** Presentation only: every value comes from the authority-bound selection and view slice. */
export function FounderContextBrief({
  profile,
  view,
  entities,
  signals,
  context,
}: FounderContextBriefProps) {
  const selected =
    context &&
    context.tenantId === profile.dimensions.tenantId &&
    context.principal.principalId === profile.dimensions.principalId &&
    context.projection.projectionId === profile.projectionId &&
    context.projection.viewId === view.id
      ? entities.find((entity) => entity.id === context.selection.entityId)
      : null;
  const alignment = selected ? context?.businessContext : null;
  const attention = selected
    ? signals.filter((signal) => signal.entity_id === selected.id && !signal.acknowledged)
    : [];
  const evidence = selected ? context?.evidence.items ?? [] : [];
  const kpis = alignment?.kpis ?? [];
  const goal = alignment?.goalLabel ?? alignment?.objectiveLabel ?? "Business goal not yet available";
  const support =
    alignment?.goalLabel && alignment?.objectiveLabel
      ? `This work supports ${alignment.objectiveLabel}.`
      : alignment?.chainComplete === false
        ? "The full goal-to-work chain is not yet available for this selection."
        : "Select a record with authorized Business Context to see its goal and impact.";

  return (
    <section
      aria-label="Business context"
      className="overflow-hidden rounded-lg border border-slate-200 bg-white text-slate-950"
    >
      <div className="grid divide-y divide-slate-200 border-b border-slate-200 md:grid-cols-3 md:divide-x md:divide-y-0">
        {kpis.length > 0 ? (
          kpis.slice(0, 3).map((kpi, index) => (
            <div
              key={kpi.dimension}
              className={index === 0 ? "bg-sky-50 px-4 py-3" : "px-4 py-3"}
            >
              <p className="text-sm font-medium text-slate-900">{kpi.label}</p>
              <p className="mt-0.5 text-sm text-slate-600">
                {typeof kpi.currentValue === "number"
                  ? `${kpi.currentValue}${kpi.unit ?? ""}`
                  : "Not reported"}
                {typeof kpi.targetValue === "number" &&
                  ` of ${kpi.targetValue}${kpi.unit ?? ""} target`}
              </p>
            </div>
          ))
        ) : (
          <p className="px-4 py-3 text-sm text-slate-600 md:col-span-3">
            No authorized KPI measures for this selection.
          </p>
        )}
      </div>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_18.5rem]">
        <div className="min-w-0 space-y-6 px-5 py-5 sm:px-6">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-500">
              Business context
            </p>
            <h2 className="mt-2 max-w-2xl text-[1.75rem] font-semibold leading-tight tracking-tight">
              {goal}
            </h2>
            <p className="mt-2 max-w-prose text-sm leading-relaxed text-slate-600">{support}</p>
            {selected ? (
              <p className="mt-2 text-sm text-slate-500">
                {selected.name}
                {selected.status ? ` · ${selected.status.replaceAll("_", " ")}` : ""}
              </p>
            ) : null}
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">What changed</h3>
            {attention[0]?.description ? (
              <p className="mt-1 max-w-prose text-sm leading-relaxed text-slate-700">
                {attention[0].description}
              </p>
            ) : attention[0] ? (
              <p className="mt-1 max-w-prose text-sm leading-relaxed text-slate-700">
                No further change was recorded for this signal.
              </p>
            ) : (
              <p className="mt-1 text-sm text-slate-600">
                {selected
                  ? "No unacknowledged signals for this record."
                  : "Attention appears here when the selected record has authorized signals."}
              </p>
            )}
          </div>

          {selected ? (
            <div>
              <h3 className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-500">
                Primary work
              </h3>
              <div className="mt-2 rounded-md border border-slate-200 px-3 py-3">
                <p className="text-sm font-medium text-slate-950">{selected.name}</p>
                <p className="mt-1 text-sm text-slate-600">
                  Current state: {selected.status ? selected.status.replaceAll("_", " ") : "not reported"}
                </p>
              </div>
            </div>
          ) : null}

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Evidence for this selection</h3>
            {evidence.length > 0 ? (
              <ul className="mt-2 space-y-2 text-sm text-slate-700">
                {evidence.slice(0, 3).map((item) => (
                  <li key={item.evidenceId} className="flex items-baseline justify-between gap-3">
                    <span>{item.summary ?? item.sourceRef}</span>
                    <span className="shrink-0 text-xs text-slate-500">{item.freshness}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-sm text-slate-600">No evidence is attached to this selection.</p>
            )}
          </div>
        </div>

        <aside className="border-t border-slate-200 bg-sky-50 px-5 py-5 lg:border-l lg:border-t-0">
          <h3 className="text-sm font-semibold text-slate-900">Needs attention</h3>
          {attention.length > 0 ? (
            <ul className="mt-3 space-y-3">
              {attention.map((signal) => (
                <li key={signal.id}>
                  <p className="text-sm font-medium text-slate-950">{signal.title}</p>
                  {signal.description ? (
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">{signal.description}</p>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {selected
                ? "No unacknowledged signals for this record."
                : "Attention appears here when the selected record has authorized signals."}
            </p>
          )}
        </aside>
      </div>
    </section>
  );
}
