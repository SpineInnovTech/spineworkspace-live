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

export interface CsAccountDetailAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

function Field({ label, value }: { label: string; value: string | number | null }) {
  return (
    <div>
      <dt className="text-[10px] font-semibold uppercase text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-sm">{value ?? NOT_AVAILABLE}</dd>
    </div>
  );
}

// The donor file at the pinned commit is a placeholder stub, so this adapter
// renders canonical account evidence only — every field is verbatim
// authorized metadata, and no 360-style composite is synthesized.
export function CsAccountDetailAdapter(props: CsAccountDetailAdapterProps) {
  const accounts = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "account"
  );
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty account detail"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized accounts were returned for this view.
      </div>
    );
  }
  if (accounts.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Account detail unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only account records for this view.
      </div>
    );
  }

  return (
    <div className="space-y-4" data-authorized-record-count={accounts.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Account detail</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{accounts.length}</span> authorized{" "}
            {accounts.length === 1 ? "account" : "accounts"} — select a record to inspect its
            evidence
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {accounts.map((entity) => {
          const health = metadataNumber(entity, "health_score", "healthScore");
          const status = entity.status ?? metadataText(entity, "status");
          const renewal = metadataDate(entity, "renewal_date", "renewalDate", "contract_end_date");
          const selected = props.selectedId === entity.id;
          return (
            <section
              key={entity.id}
              aria-label={`Account detail ${entity.name}`}
              className={`rounded-lg border p-4 ${selected ? "ring-2 ring-primary" : ""}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <button
                    type="button"
                    aria-label={`Select ${entity.name}`}
                    aria-pressed={selected}
                    className="text-left text-base font-semibold focus-visible:ring-2"
                    onClick={() => props.onSelect(entity.id)}
                  >
                    {entity.name}
                  </button>
                  <p className="mt-0.5 text-xs capitalize text-muted-foreground">
                    {status ?? "No authorized status"}
                  </p>
                </div>
                <SignalPill signals={signalsForEntity(entity, props.signals)} />
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
                <Field
                  label="Segment"
                  value={
                    metadataText(entity, "segment", "tier") ??
                    metadataText(entity, "industry", "industry_vertical")
                  }
                />
                <Field
                  label="CSM"
                  value={metadataText(entity, "csm", "customer_success_manager", "owner")}
                />
                <Field
                  label="ARR"
                  value={(() => {
                    const formatted = formatEntityCurrency(entity, "arr", "arr_amount", "arr_usd");
                    return formatted === NOT_AVAILABLE ? null : formatted;
                  })()}
                />
                <Field label="Health score" value={health} />
                <Field label="Renewal" value={renewal !== null ? formatShortDate(renewal) : null} />
                <Field
                  label="Contract start"
                  value={(() => {
                    const start = metadataDate(entity, "contract_start_date", "contractStartDate");
                    return start !== null ? formatShortDate(start) : null;
                  })()}
                />
                <Field
                  label="Last touch"
                  value={(() => {
                    const touch = metadataDate(
                      entity,
                      "last_touch",
                      "lastTouch",
                      "last_engagement_date"
                    );
                    return touch !== null ? formatShortDate(touch) : null;
                  })()}
                />
                <Field
                  label="Record updated"
                  value={entity.updated_at ? formatShortDate(new Date(entity.updated_at)) : null}
                />
              </dl>
            </section>
          );
        })}
      </div>

      <ContinuityRail
        label="Account detail continuity"
        entities={accounts}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
