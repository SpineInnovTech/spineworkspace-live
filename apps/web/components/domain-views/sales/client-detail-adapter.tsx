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

export interface SalesClientDetailAdapterProps {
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

/**
 * sales/client-detail — canvas / account
 *
 * Per-record client evidence only: identity, tier, industry, size, health
 * score, revenue, primary-contact linkage, owner, and lifecycle dates render
 * as authorized fields. The donor's cross-table engagement/session/project
 * aggregation is not synthesized — engagement counts render only when
 * carried as authorized metadata, never fetched or inferred.
 *
 * Fail-closed: any record whose entity type is not `account` renders the
 * unavailable state.
 */
export function SalesClientDetailAdapter(props: SalesClientDetailAdapterProps) {
  const accounts = props.entities;

  if (accounts.some((entity) => entity.entity_type.toLowerCase() !== "account")) {
    return (
      <div role="status" aria-label="Client detail unavailable" className="rounded-lg border p-4 text-sm">
        The authorized payload carried records outside this view's declared entity kind.
      </div>
    );
  }

  if (accounts.length === 0) {
    return (
      <div role="status" aria-label="Empty client detail" className="rounded-lg border p-4 text-sm">
        No authorized account records were returned for this view.
      </div>
    );
  }

  const sorted = [...accounts].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="space-y-4" data-authorized-record-count={accounts.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Client detail</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{accounts.length}</span> authorized{" "}
            {accounts.length === 1 ? "client" : "clients"} — select a record to inspect its
            evidence
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {sorted.map((entity) => {
          const status = entity.status ?? metadataText(entity, "status");
          const health = metadataNumber(entity, "health_score", "healthScore");
          const revenue = formatEntityCurrency(
            entity,
            "total_revenue",
            "totalRevenue",
            "revenue",
            "arr"
          );
          const onboarding = metadataDate(
            entity,
            "onboarding_date",
            "onboardingDate",
            "created_at"
          );
          const lastTouch = metadataDate(
            entity,
            "last_touch",
            "lastTouch",
            "last_engagement_date"
          );
          const selected = props.selectedId === entity.id;
          return (
            <section
              key={entity.id}
              aria-label={`Client detail ${entity.name}`}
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
                  label="Tier"
                  value={metadataText(entity, "tier", "client_tier", "service_tier")}
                />
                <Field
                  label="Industry"
                  value={metadataText(entity, "industry", "industry_vertical", "vertical")}
                />
                <Field
                  label="Size"
                  value={metadataText(entity, "size", "company_size", "segment")}
                />
                <Field label="Health score" value={health} />
                <Field
                  label="Revenue"
                  value={revenue === NOT_AVAILABLE ? null : revenue}
                />
                <Field
                  label="Primary contact"
                  value={metadataText(
                    entity,
                    "primary_contact",
                    "primaryContact",
                    "primary_contact_name"
                  )}
                />
                <Field
                  label="Owner"
                  value={metadataText(entity, "owner", "owner_name", "ownerName", "account_owner")}
                />
                <Field
                  label="Onboarding"
                  value={onboarding !== null ? formatShortDate(onboarding) : null}
                />
                <Field
                  label="Last touch"
                  value={lastTouch !== null ? formatShortDate(lastTouch) : null}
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
        label="Client detail continuity"
        entities={accounts}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
