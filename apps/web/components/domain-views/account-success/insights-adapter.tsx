"use client";

import type {
  AuthorizedSignal,
  AuthorizedSpineEntity,
  AuthorizedWorkbenchProvenance,
} from "@/components/projections/domain-view-shell";

import {
  ContinuityRail,
  NOT_AVAILABLE,
  SignalPill,
  formatShortDate,
  metadataDate,
  metadataList,
  metadataNumber,
  metadataText,
  signalsForEntity,
} from "./shared";

export interface InsightsAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

function insightTimestamp(entity: AuthorizedSpineEntity): Date | null {
  return metadataDate(
    entity,
    "date_generated",
    "dateGenerated",
    "generated_at",
    "generatedAt",
    "observed_at",
    "observedAt"
  );
}

export function InsightsAdapter(props: InsightsAdapterProps) {
  const insights = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "insight"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty insights" className="rounded-lg border p-4 text-sm">
        No authorized insights were returned for this view.
      </div>
    );
  }
  if (insights.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Insights unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only insight records for this view.
      </div>
    );
  }

  const ordered = [...insights].sort((a, b) => {
    const da = insightTimestamp(a);
    const db = insightTimestamp(b);
    if (da === null && db === null) return a.name.localeCompare(b.name);
    if (da === null) return 1;
    if (db === null) return -1;
    return db.getTime() - da.getTime();
  });
  const undated = ordered.filter((entity) => insightTimestamp(entity) === null).length;

  return (
    <div className="space-y-4" data-authorized-record-count={insights.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Insight truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{insights.length}</span> authorized{" "}
            {insights.length === 1 ? "insight" : "insights"} — synthesized, evidence-backed
            {undated > 0 && ` · ${undated} without a generated timestamp`}
          </p>
        </div>
      </div>

      <ol className="space-y-2">
        {ordered.map((entity) => {
          const status = entity.status ?? metadataText(entity, "status");
          const type = metadataText(entity, "insight_type", "insightType", "type");
          const text = metadataText(
            entity,
            "insight_text",
            "insightText",
            "text",
            "summary",
            "description"
          );
          const recommendation = metadataText(
            entity,
            "recommended_action",
            "recommendedAction",
            "recommendation"
          );
          const account = metadataText(entity, "account_name", "accountName", "account");
          const csm = metadataText(entity, "csm", "owner");
          const source = metadataText(entity, "source", "source_tool", "generator");
          const confidence = metadataNumber(entity, "confidence", "confidence_score");
          const generated = insightTimestamp(entity);
          const refs = [
            metadataText(entity, "linked_metric", "linkedMetric", "metric"),
            metadataText(entity, "linked_risk", "linkedRisk", "risk"),
            metadataText(entity, "linked_initiative", "linkedInitiative", "initiative"),
            metadataText(entity, "linked_objective", "linkedObjective", "objective"),
            ...(metadataList(entity, "evidence", "evidence_refs", "source_refs") ?? []),
          ].filter((value): value is string => typeof value === "string" && value.length > 0);
          return (
            <li key={entity.id} className="rounded-lg border bg-white border-[var(--iw-border)] p-3">
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  aria-label={`Select ${entity.name}`}
                  aria-pressed={props.selectedId === entity.id}
                  className="text-left font-medium focus-visible:ring-2"
                  onClick={() => props.onSelect(entity.id)}
                >
                  {text ?? entity.name}
                </button>
                <span className="flex flex-wrap items-center justify-end gap-1">
                  {type && (
                    <span className="rounded-full border border-border bg-muted px-2 py-0.5 text-[10px] font-medium capitalize">
                      {type}
                    </span>
                  )}
                  {status && (
                    <span className="rounded-full border border-border bg-muted px-2 py-0.5 text-[10px] font-semibold capitalize">
                      {status}
                    </span>
                  )}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {account ?? NOT_AVAILABLE}
                {csm && ` · ${csm}`}
                {" · "}
                {generated
                  ? `generated ${formatShortDate(generated)}`
                  : "generated date unavailable"}
                {source && ` · via ${source}`}
                {confidence !== null && ` · confidence ${confidence}%`}
              </p>
              {recommendation && (
                <p className="mt-2 border-l-2 border-border pl-2 text-xs text-muted-foreground">
                  Recommended: {recommendation}
                </p>
              )}
              {refs.length > 0 && (
                <p className="mt-2 text-[10px] text-muted-foreground">
                  Evidence: {refs.join(" · ")}
                </p>
              )}
              <div className="mt-2">
                <SignalPill signals={signalsForEntity(entity, props.signals)} />
              </div>
            </li>
          );
        })}
      </ol>

      <ContinuityRail
        label="Insights continuity"
        entities={insights}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
