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
  metadataNumber,
  metadataText,
  signalsForEntity,
} from "./shared";

export interface RiskMatrixAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

const CANONICAL_ORDER = ["high", "medium", "low"];

function riskLikelihood(entity: AuthorizedSpineEntity): string | null {
  return metadataText(entity, "likelihood", "probability");
}

function riskImpact(entity: AuthorizedSpineEntity): string | null {
  return metadataText(entity, "impact");
}

function riskStatus(entity: AuthorizedSpineEntity): string | null {
  return entity.status ?? metadataText(entity, "status");
}

// Severity renders only from an explicitly authorized severity/risk-level
// field. It is never derived from likelihood × impact — that mapping is
// donor-local and not canonical.
function authorizedSeverity(entity: AuthorizedSpineEntity): string | null {
  return metadataText(entity, "severity", "risk_level", "riskLevel");
}

function axisOrder(values: Iterable<string>): string[] {
  const unique = [...new Set(values)];
  const known = CANONICAL_ORDER.filter((axis) =>
    unique.some((value) => value.toLowerCase() === axis)
  );
  const knownSet = new Set(known);
  const rest = unique
    .filter((value) => !knownSet.has(value.toLowerCase()))
    .sort((a, b) => a.localeCompare(b));
  return [
    ...known.map((axis) => unique.find((value) => value.toLowerCase() === axis)!),
    ...rest,
  ];
}

function RiskCard({
  entity,
  signals,
  selectedId,
  onSelect,
}: {
  entity: AuthorizedSpineEntity;
  signals: AuthorizedSignal[];
  selectedId: string | null;
  onSelect: (entityId: string) => void;
}) {
  const likelihood = riskLikelihood(entity);
  const impact = riskImpact(entity);
  const status = riskStatus(entity);
  const severity = authorizedSeverity(entity);
  const score = metadataNumber(entity, "risk_score", "riskScore", "score");
  const description = metadataText(entity, "description", "summary");
  const owner = metadataText(entity, "owner", "owner_name", "ownerName", "risk_owner", "riskOwner");
  const account = metadataText(entity, "account", "account_name", "accountName");
  const detected = metadataDate(
    entity,
    "detected_at",
    "detectedAt",
    "identified_date",
    "identifiedDate"
  );
  return (
    <article className="rounded-lg border bg-card p-3">
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          aria-label={`Select ${entity.name}`}
          aria-pressed={selectedId === entity.id}
          className="text-left font-medium focus-visible:ring-2"
          onClick={() => onSelect(entity.id)}
        >
          {entity.name}
        </button>
        <span className="flex flex-wrap items-center justify-end gap-1">
          {severity && (
            <span className="rounded-full border border-border bg-muted px-2 py-0.5 text-[10px] font-semibold capitalize">
              {severity}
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
        Likelihood: {likelihood ?? NOT_AVAILABLE} · Impact: {impact ?? NOT_AVAILABLE}
        {score !== null && ` · Score: ${score}`}
      </p>
      {description && (
        <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">{description}</p>
      )}
      <p className="mt-2 text-[10px] text-muted-foreground">
        {account ?? NOT_AVAILABLE}
        {owner && ` · Owner: ${owner}`}
        {detected && ` · Detected ${formatShortDate(detected)}`}
      </p>
      <div className="mt-2">
        <SignalPill signals={signalsForEntity(entity, signals)} />
      </div>
    </article>
  );
}

export function RiskMatrixAdapter(props: RiskMatrixAdapterProps) {
  const risks = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "risk"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty risk matrix" className="rounded-lg border p-4 text-sm">
        No authorized risk records were returned for this view.
      </div>
    );
  }
  if (risks.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Risk matrix unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only risk records for this view.
      </div>
    );
  }

  const coordinated = risks.filter(
    (entity) => riskLikelihood(entity) !== null && riskImpact(entity) !== null
  );
  const uncoordinated = risks.filter(
    (entity) => riskLikelihood(entity) === null || riskImpact(entity) === null
  );
  const likelihoods = axisOrder(coordinated.map((entity) => riskLikelihood(entity)!));
  const impacts = axisOrder(coordinated.map((entity) => riskImpact(entity)!));
  const cellCount = (likelihood: string, impact: string) =>
    coordinated.filter(
      (entity) => riskLikelihood(entity) === likelihood && riskImpact(entity) === impact
    ).length;
  const sorted = [...risks].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="space-y-4" data-authorized-record-count={risks.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Risk truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{risks.length}</span> authorized{" "}
            {risks.length === 1 ? "risk" : "risks"}
            {uncoordinated.length > 0 &&
              ` · ${uncoordinated.length} outside the matrix`}
          </p>
        </div>
      </div>

      {likelihoods.length > 0 && impacts.length > 0 && (
        <section aria-label="Risk distribution matrix">
          <div
            className="grid gap-2"
            style={{ gridTemplateColumns: `auto repeat(${impacts.length}, 1fr)` }}
          >
            <div />
            {impacts.map((impact) => (
              <p key={impact} className="pb-1 text-center text-xs font-medium uppercase">
                {impact}
              </p>
            ))}
            {likelihoods.map((likelihood) => (
              <div key={likelihood} className="contents">
                <p className="flex items-center justify-end pr-3 text-xs font-medium uppercase">
                  {likelihood}
                </p>
                {impacts.map((impact) => (
                  <div
                    key={impact}
                    role="status"
                    aria-label={`${likelihood} likelihood × ${impact} impact`}
                    className="rounded-lg border bg-muted/20 p-3 text-center"
                  >
                    <span className="text-lg font-bold">{cellCount(likelihood, impact)}</span>
                    <span className="block text-[10px] text-muted-foreground">
                      {cellCount(likelihood, impact) === 1 ? "risk" : "risks"}
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>
          <p className="mt-1 text-[10px] text-muted-foreground">
            Likelihood ↓ × Impact → · verbatim authorized coordinates only — no severity is
            derived from position.
          </p>
        </section>
      )}

      <section aria-label="Authorized risks" className="space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider">Authorized risks</h3>
        <div className="grid gap-3 md:grid-cols-2">
          {sorted
            .filter((entity) => riskLikelihood(entity) !== null && riskImpact(entity) !== null)
            .map((entity) => (
              <RiskCard
                key={entity.id}
                entity={entity}
                signals={props.signals}
                selectedId={props.selectedId}
                onSelect={props.onSelect}
              />
            ))}
        </div>
      </section>

      {uncoordinated.length > 0 && (
        <section aria-label="Risks outside the matrix" className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider">
            Outside the matrix
          </h3>
          <p className="text-xs text-muted-foreground">
            {uncoordinated.length === 1 ? "This risk is" : "These risks are"} missing an
            authorized likelihood or impact coordinate.{" "}
            {uncoordinated.length === 1 ? "It remains" : "They remain"} visible here — missing
            coordinates are disclosed, not inferred.
          </p>
          <div className="grid gap-3 md:grid-cols-2">
            {[...uncoordinated]
              .sort((a, b) => a.name.localeCompare(b.name))
              .map((entity) => (
                <RiskCard
                  key={entity.id}
                  entity={entity}
                  signals={props.signals}
                  selectedId={props.selectedId}
                  onSelect={props.onSelect}
                />
              ))}
          </div>
        </section>
      )}

      <ContinuityRail
        label="Risk matrix continuity"
        entities={risks}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
