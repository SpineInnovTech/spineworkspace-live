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

export interface BusinessContextAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

function maturity(entity: AuthorizedSpineEntity): string | null {
  return metadataText(entity, "digital_maturity", "digitalMaturity", "maturity");
}

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="p-3 rounded-lg bg-secondary/20 border border-border/50">
      <p className="text-[9px] uppercase tracking-wider text-muted-foreground mb-1 font-semibold">
        {label}
      </p>
      <div className="text-xs text-foreground">{children}</div>
    </div>
  );
}

export function BusinessContextAdapter(props: BusinessContextAdapterProps) {
  const accounts = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "account"
  );
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty business context"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized account records were returned for this view.
      </div>
    );
  }
  if (accounts.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Business context unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only account records for this view.
      </div>
    );
  }

  // Every context field renders verbatim from authorized metadata — maturity,
  // complexity, strategy, and challenges are evidence, never derived ratings.
  const withoutMaturity = accounts.filter((entity) => maturity(entity) === null).length;
  const withoutChallenges = accounts.filter(
    (entity) => metadataList(entity, "key_business_challenges", "keyBusinessChallenges") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={accounts.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Context truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{accounts.length}</span> authorized{" "}
            {accounts.length === 1 ? "account" : "accounts"}
            {withoutMaturity > 0 && ` · ${withoutMaturity} without a maturity rating`}
            {withoutChallenges > 0 && ` · ${withoutChallenges} without recorded challenges`}
          </p>
        </div>
      </div>

      <ul className="space-y-3">
        {accounts.map((entity) => {
          const challenges = metadataList(
            entity,
            "key_business_challenges",
            "keyBusinessChallenges"
          );
          const priorities = metadataList(
            entity,
            "strategic_priorities_customer",
            "strategicPrioritiesCustomer",
            "strategic_priorities",
            "strategicPriorities"
          );
          const updated = metadataDate(entity, "last_updated", "lastUpdated");
          return (
            <li key={entity.id} className="rounded-xl border bg-white border-[var(--iw-border)] overflow-hidden">
              <div className="flex items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <button
                    type="button"
                    aria-label={`Select ${entity.name}`}
                    aria-pressed={props.selectedId === entity.id}
                    className="text-left font-medium focus-visible:ring-2"
                    onClick={() => props.onSelect(entity.id)}
                  >
                    {entity.name}
                  </button>
                  <p className="text-[10px] text-muted-foreground">
                    {[
                      metadataText(entity, "business_model", "businessModel"),
                      metadataText(entity, "market_position", "marketPosition"),
                    ]
                      .filter(Boolean)
                      .join(" · ") || NOT_AVAILABLE}
                  </p>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0 text-[10px] text-muted-foreground">
                  {maturity(entity) && (
                    <span className="px-2 py-0.5 rounded-full border font-semibold">
                      {maturity(entity)}
                    </span>
                  )}
                  {metadataNumber(
                    entity,
                    "it_complexity_score",
                    "itComplexityScore",
                    "it_complexity"
                  ) !== null && (
                    <span>
                      IT:{" "}
                      {metadataNumber(
                        entity,
                        "it_complexity_score",
                        "itComplexityScore",
                        "it_complexity"
                      )}
                      /100
                    </span>
                  )}
                  <SignalPill signals={signalsForEntity(entity, props.signals)} />
                </div>
              </div>

              <div className="px-4 pb-4 space-y-3 border-t border-border/50 pt-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <Detail label="Operating environment">
                    {metadataText(entity, "operating_environment", "operatingEnvironment") ??
                      NOT_AVAILABLE}
                  </Detail>
                  <Detail label="Cloud strategy">
                    {metadataText(entity, "cloud_strategy", "cloudStrategy") ?? NOT_AVAILABLE}
                  </Detail>
                  <Detail label="Data classification">
                    {metadataText(entity, "data_classification", "dataClassification") ??
                      NOT_AVAILABLE}
                  </Detail>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Detail label="Key business challenges">
                    {challenges && challenges.length > 0 ? (
                      <ul className="space-y-1">
                        {challenges.map((challenge, index) => (
                          <li key={index} className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground flex-shrink-0" />
                            {challenge}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      NOT_AVAILABLE
                    )}
                  </Detail>
                  <Detail label="Strategic priorities">
                    {priorities && priorities.length > 0 ? (
                      <ul className="space-y-1">
                        {priorities.map((priority, index) => (
                          <li key={index} className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground flex-shrink-0" />
                            {priority}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      NOT_AVAILABLE
                    )}
                  </Detail>
                </div>

                <p className="text-[10px] text-muted-foreground">
                  {[
                    metadataNumber(
                      entity,
                      "legacy_system_count",
                      "legacySystemCount",
                      "legacy_systems"
                    ) !== null
                      ? `legacy systems: ${metadataNumber(
                          entity,
                          "legacy_system_count",
                          "legacySystemCount",
                          "legacy_systems"
                        )}`
                      : null,
                    updated ? `updated ${formatShortDate(updated)}` : null,
                    metadataText(entity, "updated_by", "updatedBy") &&
                      `by ${metadataText(entity, "updated_by", "updatedBy")}`,
                  ]
                    .filter(Boolean)
                    .join(" · ") || "Update evidence unavailable"}
                </p>
              </div>
            </li>
          );
        })}
      </ul>

      <ContinuityRail
        label="Business context continuity"
        entities={accounts}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
