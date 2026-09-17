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
  formatEntityCurrency,
  formatShortDate,
  metadataDate,
  metadataNumber,
  metadataText,
  signalsForEntity,
} from "./shared";

export interface RevOpsPipelineAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

// Pipeline deals render verbatim — account, stage, amount, probability,
// owner, and close date are independent authorized fields. Weighted value
// is never computed as amount × probability, and stage totals are never
// fabricated from partial records.
export function RevOpsPipelineAdapter(props: RevOpsPipelineAdapterProps) {
  const deals = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "deal"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty pipeline" className="rounded-lg border p-4 text-sm">
        No authorized deal records were returned for this view.
      </div>
    );
  }
  if (deals.length !== props.entities.length) {
    return (
      <div role="status" aria-label="Pipeline unavailable" className="rounded-lg border p-4 text-sm">
        The authorized payload did not contain only deal records for this view.
      </div>
    );
  }

  const groups = new Map<string, AuthorizedSpineEntity[]>();
  for (const entity of deals) {
    const stage = (
      metadataText(entity, "stage", "deal_stage", "dealStage") ?? "unspecified"
    ).toLowerCase();
    groups.set(stage, [...(groups.get(stage) ?? []), entity]);
  }
  const unspecified = groups.get("unspecified")?.length ?? 0;
  const stageNames = [...groups.keys()].sort((a, b) =>
    a === "unspecified" ? 1 : b === "unspecified" ? -1 : a.localeCompare(b)
  );

  return (
    <div className="space-y-4" data-authorized-record-count={deals.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Pipeline truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{deals.length}</span> authorized{" "}
            {deals.length === 1 ? "deal" : "deals"} across{" "}
            <span className="font-mono font-semibold">{groups.size}</span>{" "}
            {groups.size === 1 ? "stage" : "stages"}
            {unspecified > 0 ? ` · ${unspecified} without a stage` : ""}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {stageNames.map((stage) => {
          const records = groups.get(stage) ?? [];
          return (
            <section
              key={stage}
              aria-label={`Stage: ${stage}`}
              className="space-y-2 rounded-lg border p-3"
            >
              <div className="flex items-center justify-between border-b pb-2">
                <span className="text-xs font-semibold capitalize">
                  {stage.replace(/_/g, " ")}
                </span>
                <span className="font-mono text-xs text-muted-foreground">
                  {records.length}
                </span>
              </div>
              {records.map((entity) => {
                const close = metadataDate(entity, "close_date", "closeDate", "expected_close");
                const probability = metadataNumber(entity, "probability", "win_probability");
                return (
                  <article key={entity.id} className="rounded-md border p-3 text-sm">
                    <button
                      type="button"
                      aria-label={`Select ${entity.name}`}
                      aria-pressed={props.selectedId === entity.id}
                      className="w-full text-left font-medium focus-visible:ring-2"
                      onClick={() => props.onSelect(entity.id)}
                    >
                      {entity.name}
                    </button>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {metadataText(entity, "account", "account_name", "accountName") ??
                        NOT_AVAILABLE}
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs">
                      <span className="font-mono font-semibold">
                        {formatEntityCurrency(entity, "amount", "value", "deal_value")}
                      </span>
                      <span className="font-mono text-muted-foreground">
                        {probability !== null ? `${probability}%` : NOT_AVAILABLE}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
                      <span>
                        {metadataText(entity, "owner", "owner_name", "deal_owner") ??
                          NOT_AVAILABLE}
                      </span>
                      <span>{close !== null ? formatShortDate(close) : NOT_AVAILABLE}</span>
                      <SignalPill signals={signalsForEntity(entity, props.signals)} />
                    </div>
                  </article>
                );
              })}
            </section>
          );
        })}
      </div>

      <ContinuityRail
        label="Pipeline continuity"
        entities={deals}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
