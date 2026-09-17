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

export interface StrategicObjectivesAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

const UNSPECIFIED = "Unspecified";

function objectivePillar(entity: AuthorizedSpineEntity): string {
  return (
    metadataText(entity, "strategic_pillar", "strategicPillar", "pillar") ?? UNSPECIFIED
  );
}

function objectiveStatus(entity: AuthorizedSpineEntity): string | null {
  return entity.status ?? metadataText(entity, "status");
}

function objectiveHealth(entity: AuthorizedSpineEntity): string | null {
  return metadataText(entity, "health_indicator", "healthIndicator", "health");
}

function objectiveProgress(entity: AuthorizedSpineEntity): number | null {
  const value = metadataNumber(
    entity,
    "progress_percent",
    "progressPercent",
    "progress"
  );
  if (value === null) return null;
  return Math.min(100, Math.max(0, value));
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

export function StrategicObjectivesAdapter(props: StrategicObjectivesAdapterProps) {
  const objectives = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "objective"
  );
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty strategic objectives"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized strategic objectives were returned for this view.
      </div>
    );
  }
  if (objectives.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Strategic objectives unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only objective records for this view.
      </div>
    );
  }

  const columns = new Map<string, AuthorizedSpineEntity[]>();
  for (const entity of objectives) {
    const bucket = columns.get(objectivePillar(entity)) ?? [];
    bucket.push(entity);
    columns.set(objectivePillar(entity), bucket);
  }
  const orderedPillars = [...columns.keys()].sort((a, b) => {
    if (a === UNSPECIFIED) return 1;
    if (b === UNSPECIFIED) return -1;
    return a.localeCompare(b);
  });
  for (const bucket of columns.values()) {
    bucket.sort((a, b) => a.name.localeCompare(b.name));
  }
  const unspecifiedCount = columns.get(UNSPECIFIED)?.length ?? 0;
  const withoutHealth = objectives.filter((entity) => objectiveHealth(entity) === null).length;

  return (
    <div className="space-y-4" data-authorized-record-count={objectives.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Objective truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{objectives.length}</span> authorized{" "}
            {objectives.length === 1 ? "objective" : "objectives"}
            {unspecifiedCount > 0 && ` · ${unspecifiedCount} without a pillar`}
            {withoutHealth > 0 && ` · ${withoutHealth} without a health indicator`}
          </p>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {orderedPillars.map((pillar) => (
          <section
            key={pillar}
            aria-label={`${pillar} objectives`}
            className="rounded-lg border bg-muted/20 p-3"
          >
            <header className="mb-3 flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider">{pillar}</h3>
              <span className="font-mono text-xs text-muted-foreground">
                {columns.get(pillar)?.length ?? 0}
              </span>
            </header>
            <div className="space-y-2">
              {(columns.get(pillar) ?? []).map((entity) => {
                const status = objectiveStatus(entity);
                const health = objectiveHealth(entity);
                const progress = objectiveProgress(entity);
                const account = metadataText(entity, "account", "account_name", "accountName");
                const description = metadataText(entity, "description", "summary");
                const target = metadataDate(entity, "target_date", "targetDate");
                const owner = metadataText(entity, "business_owner", "businessOwner", "owner");
                const goal = metadataText(entity, "quantified_goal", "quantifiedGoal");
                const driver = metadataText(entity, "business_driver", "businessDriver");
                const relevance = metadataText(
                  entity,
                  "platform_relevance",
                  "platformRelevance",
                  "muleSoftRelevance"
                );
                const notes = metadataText(entity, "notes");
                const capabilities = metadataList(
                  entity,
                  "linked_capabilities",
                  "linkedCapabilities"
                );
                const valueStreams = metadataList(
                  entity,
                  "linked_value_streams",
                  "linkedValueStreams"
                );
                const initiatives = metadataList(
                  entity,
                  "linked_initiatives",
                  "linkedInitiatives"
                );
                const metrics = metadataList(entity, "linked_metrics", "linkedMetrics");
                return (
                  <article key={entity.id} className="rounded-lg border bg-card p-3">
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
                      <span className="flex flex-wrap items-center justify-end gap-1">
                        {health && (
                          <span className="rounded-full border border-border bg-muted px-2 py-0.5 text-[10px] font-semibold capitalize">
                            {health}
                          </span>
                        )}
                        {status && (
                          <span className="rounded-full border border-border bg-muted px-2 py-0.5 text-[10px] font-semibold capitalize">
                            {status}
                          </span>
                        )}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {account ?? NOT_AVAILABLE}
                      {target && ` · target ${formatShortDate(target)}`}
                    </p>
                    {description && (
                      <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">
                        {description}
                      </p>
                    )}
                    {progress !== null && (
                      <div className="mt-2">
                        <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-emerald-500/70"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                        <p className="mt-1 text-[10px] text-muted-foreground">
                          {progress}% progress
                        </p>
                      </div>
                    )}

                    <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 border-t border-border/50 pt-2 text-xs">
                      <div>
                        <dt className="text-[9px] uppercase tracking-wider text-muted-foreground">
                          Business value
                        </dt>
                        <dd className="font-medium">
                          {formatEntityCurrency(
                            entity,
                            "business_value_usd",
                            "businessValueUsd"
                          )}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[9px] uppercase tracking-wider text-muted-foreground">
                          Target date
                        </dt>
                        <dd className="font-medium">
                          {target ? formatShortDate(target) : NOT_AVAILABLE}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[9px] uppercase tracking-wider text-muted-foreground">
                          Business owner
                        </dt>
                        <dd className="font-medium">{owner ?? NOT_AVAILABLE}</dd>
                      </div>
                      <div>
                        <dt className="text-[9px] uppercase tracking-wider text-muted-foreground">
                          Quantified goal
                        </dt>
                        <dd className="font-medium">{goal ?? NOT_AVAILABLE}</dd>
                      </div>
                      <div className="col-span-2">
                        <dt className="text-[9px] uppercase tracking-wider text-muted-foreground">
                          Business driver
                        </dt>
                        <dd className="font-medium">{driver ?? NOT_AVAILABLE}</dd>
                      </div>
                      <div className="col-span-2">
                        <dt className="text-[9px] uppercase tracking-wider text-muted-foreground">
                          Platform relevance
                        </dt>
                        <dd className="font-medium">{relevance ?? NOT_AVAILABLE}</dd>
                      </div>
                    </dl>

                    {(capabilities || valueStreams || initiatives || metrics) && (
                      <div className="mt-2 flex flex-wrap items-center gap-1.5 border-t border-border/50 pt-2">
                        <LinkChips label="Capabilities" values={capabilities} />
                        <LinkChips label="Value streams" values={valueStreams} />
                        <LinkChips label="Initiatives" values={initiatives} />
                        <LinkChips label="Metrics" values={metrics} />
                      </div>
                    )}

                    {notes && (
                      <p className="mt-2 text-[10px] italic text-muted-foreground">
                        &ldquo;{notes}&rdquo;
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
        label="Strategic objectives continuity"
        entities={objectives}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
