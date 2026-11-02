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
  metadataList,
  metadataNumber,
  metadataText,
  signalsForEntity,
} from "./shared";

export interface InitiativesAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

const UNSPECIFIED = "Unspecified";

function initiativePhase(entity: AuthorizedSpineEntity): string {
  return metadataText(entity, "phase") ?? UNSPECIFIED;
}

function initiativeStatus(entity: AuthorizedSpineEntity): string | null {
  return entity.status ?? metadataText(entity, "status");
}

function LinkChips({ label, values }: { label: string; values: string[] | null }) {
  if (!values || values.length === 0) return null;
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</span>
      {values.map((value) => (
        <span
          key={value}
          className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground"
        >
          {value}
        </span>
      ))}
    </span>
  );
}

export function InitiativesAdapter(props: InitiativesAdapterProps) {
  const initiatives = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "initiative"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty initiatives" className="rounded-lg border p-4 text-sm">
        No authorized initiatives were returned for this view.
      </div>
    );
  }
  if (initiatives.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Initiatives unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only initiative records for this view.
      </div>
    );
  }

  const columns = new Map<string, AuthorizedSpineEntity[]>();
  for (const entity of initiatives) {
    const phase = initiativePhase(entity);
    const bucket = columns.get(phase) ?? [];
    bucket.push(entity);
    columns.set(phase, bucket);
  }
  const orderedPhases = [...columns.keys()].sort((a, b) => {
    if (a === UNSPECIFIED) return 1;
    if (b === UNSPECIFIED) return -1;
    return a.localeCompare(b);
  });
  for (const bucket of columns.values()) {
    bucket.sort((a, b) => a.name.localeCompare(b.name));
  }
  const unspecifiedCount = columns.get(UNSPECIFIED)?.length ?? 0;

  return (
    <div className="space-y-4" data-authorized-record-count={initiatives.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Portfolio truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{initiatives.length}</span> authorized{" "}
            {initiatives.length === 1 ? "initiative" : "initiatives"}
            {unspecifiedCount > 0 && ` · ${unspecifiedCount} without a phase`}
          </p>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {orderedPhases.map((phase) => (
          <section
            key={phase}
            aria-label={`${phase} initiatives`}
            className="rounded-lg border bg-muted/20 p-3"
          >
            <header className="mb-3 flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider">{phase}</h3>
              <span className="font-mono text-xs text-muted-foreground">
                {columns.get(phase)?.length ?? 0}
              </span>
            </header>
            <div className="space-y-2">
              {(columns.get(phase) ?? []).map((entity) => {
                const status = initiativeStatus(entity);
                const type = metadataText(entity, "initiative_type", "initiativeType", "type");
                const priority = metadataText(entity, "priority");
                const account = metadataText(entity, "account", "account_name", "accountName");
                const start = metadataDate(entity, "start_date", "startDate");
                const target = metadataDate(
                  entity,
                  "target_completion_date",
                  "targetCompletionDate"
                );
                const payback = metadataNumber(
                  entity,
                  "expected_payback_months",
                  "expectedPaybackMonths"
                );
                const ownerPlatform = metadataText(
                  entity,
                  "owner_platform",
                  "owner_mulesoft",
                  "ownerMuleSoft",
                  "owner"
                );
                const ownerCustomer = metadataText(entity, "owner_customer", "ownerCustomer");
                const blockers = metadataText(entity, "blockers");
                const objectives = metadataList(
                  entity,
                  "linked_strategic_objectives",
                  "linkedStrategicObjectives"
                );
                const capabilities = metadataList(
                  entity,
                  "linked_capabilities",
                  "linkedCapabilities"
                );
                const metrics = metadataList(entity, "linked_metrics", "linkedMetrics");
                return (
                  <article key={entity.id} className="rounded-lg border bg-white border-[var(--iw-border)] p-3">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        aria-label={`Select ${entity.name}`}
                        aria-pressed={props.selectedId === entity.id}
                        className="text-left font-medium focus-visible:ring-2"
                        onClick={() => props.onSelect(entity.id)}
                      >
                        {entity.name}
                      </button>
                      {status && (
                        <span className="rounded-full border border-border bg-muted px-2 py-0.5 text-[10px] font-semibold capitalize">
                          {status}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {account ?? NOT_AVAILABLE}
                      {type && ` · ${type}`}
                      {priority && ` · ${priority}`}
                    </p>

                    <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 border-t border-border/50 pt-2 text-xs sm:grid-cols-3">
                      <div>
                        <dt className="text-[9px] uppercase tracking-wider text-muted-foreground">
                          Investment
                        </dt>
                        <dd className="font-medium">
                          {formatEntityCurrency(
                            entity,
                            "investment_amount_usd",
                            "investmentAmountUsd"
                          )}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[9px] uppercase tracking-wider text-muted-foreground">
                          Expected benefit
                        </dt>
                        <dd className="font-medium">
                          {formatEntityCurrency(
                            entity,
                            "expected_annual_benefit_usd",
                            "expectedAnnualBenefitUsd"
                          )}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[9px] uppercase tracking-wider text-muted-foreground">
                          Realized
                        </dt>
                        <dd className="font-medium">
                          {formatEntityCurrency(
                            entity,
                            "realized_annual_benefit_usd",
                            "realizedAnnualBenefitUsd"
                          )}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[9px] uppercase tracking-wider text-muted-foreground">
                          Payback
                        </dt>
                        <dd className="font-medium">
                          {payback !== null ? `${payback} mo` : NOT_AVAILABLE}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[9px] uppercase tracking-wider text-muted-foreground">
                          Start
                        </dt>
                        <dd className="font-medium">
                          {start ? formatShortDate(start) : NOT_AVAILABLE}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[9px] uppercase tracking-wider text-muted-foreground">
                          Target
                        </dt>
                        <dd className="font-medium">
                          {target ? formatShortDate(target) : NOT_AVAILABLE}
                        </dd>
                      </div>
                    </dl>

                    {(ownerPlatform || ownerCustomer) && (
                      <p className="mt-2 text-[10px] text-muted-foreground">
                        Owner: {[ownerPlatform, ownerCustomer].filter(Boolean).join(" / ")}
                      </p>
                    )}

                    {(objectives || capabilities || metrics) && (
                      <div className="mt-2 flex flex-wrap items-center gap-1.5 border-t border-border/50 pt-2">
                        <LinkChips label="Objectives" values={objectives} />
                        <LinkChips label="Capabilities" values={capabilities} />
                        <LinkChips label="Metrics" values={metrics} />
                      </div>
                    )}

                    {blockers && (
                      <p className="mt-2 rounded-lg bg-red-500/5 px-2 py-1.5 text-[10px] text-red-600 dark:text-red-400">
                        {blockers}
                      </p>
                    )}

                    <div className="mt-2">
                      <SignalPill signals={signalsForEntity(entity, props.signals)} />
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <ContinuityRail
        label="Initiatives continuity"
        entities={initiatives}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
