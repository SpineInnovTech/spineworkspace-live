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
  const selected = context &&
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

  return (
    <section aria-label="Business context" className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(15rem,1fr)] lg:gap-12">
        <div className="min-w-0 space-y-5">
          <div>
            <p className="text-sm font-medium text-primary">What matters</p>
            <h2 className="mt-2 max-w-2xl text-2xl font-semibold leading-tight tracking-tight text-foreground sm:text-3xl">
              {alignment?.goalLabel ?? alignment?.objectiveLabel ?? "Business goal not yet available"}
            </h2>
            <p className="mt-3 max-w-prose text-sm leading-relaxed text-muted-foreground">
              {alignment?.goalLabel && alignment?.objectiveLabel
                ? `This work supports ${alignment.objectiveLabel}.`
                : alignment?.chainComplete === false
                  ? "The full goal-to-work chain is not yet available for this selection."
                  : "Select a record with authorized Business Context to see its goal and impact."}
            </p>
          </div>
          <div className="grid gap-5 border-t border-border pt-5 sm:grid-cols-2">
            <div>
              <h3 className="text-sm font-medium text-foreground">Why it matters</h3>
              {alignment?.kpis.length ? (
                <dl className="mt-2 space-y-2 text-sm">
                  {alignment.kpis.map((kpi) => (
                    <div key={kpi.dimension}>
                      <dt className="text-muted-foreground">{kpi.label}</dt>
                      <dd className="font-medium text-foreground">
                        {typeof kpi.currentValue === "number" ? `${kpi.currentValue}${kpi.unit ?? ""}` : "Not reported"}
                        {typeof kpi.targetValue === "number" && ` of ${kpi.targetValue}${kpi.unit ?? ""} target`}
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">No authorized KPI measures for this selection.</p>
              )}
            </div>
            <div>
              <h3 className="text-sm font-medium text-foreground">Current state</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {selected?.status ? `${selected.name}: ${selected.status.replaceAll("_", " ")}` : "No current state reported for this selection."}
              </p>
            </div>
          </div>
        </div>
        <div className="border-t border-border pt-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          <h3 className="text-sm font-medium text-foreground">Needs attention</h3>
          {attention.length ? (
            <ul className="mt-4 space-y-3">
              {attention.map((signal) => (
                <li key={signal.id} className="border-l-2 border-amber-600 pl-3">
                  <p className="text-sm font-medium text-foreground">{signal.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{signal.description}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              {selected ? "No unacknowledged signals for this record." : "Attention appears here when the selected record has authorized signals."}
            </p>
          )}
        </div>
      </div>
      {evidence.length > 0 && (
        <div className="border-t border-border bg-muted/20 px-6 py-4 text-sm sm:px-8">
          <p className="font-medium text-foreground">Evidence for this selection</p>
          <ul className="mt-2 space-y-1 text-muted-foreground">
            {evidence.slice(0, 3).map((item) => (
              <li key={item.evidenceId}>
                {item.summary ?? item.sourceRef} <span className="text-xs">({item.freshness})</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
