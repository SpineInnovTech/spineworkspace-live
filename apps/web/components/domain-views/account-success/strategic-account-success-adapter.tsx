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

export interface StrategicAccountSuccessAdapterProps {
  /** Synthesis slice — records grouped by declared kind only. */
  entitiesByKind: Record<string, AuthorizedSpineEntity[]>;
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

const ALLOWED_KINDS = ["account", "objective", "initiative", "outcome"] as const;

const DAY_MS = 24 * 60 * 60 * 1000;
const ACTIVE_STATUSES = new Set(["active"]);
const BLOCKED_STATUSES = new Set(["blocked"]);

function authorizedStatus(entity: AuthorizedSpineEntity): string | null {
  return entity.status ?? metadataText(entity, "status", "account_status", "accountStatus");
}

function healthScore(entity: AuthorizedSpineEntity): number | null {
  return metadataNumber(entity, "health_score", "healthScore");
}

function arrValue(entity: AuthorizedSpineEntity): number | null {
  return metadataNumber(entity, "arr", "arr_amount", "mrr", "value");
}

function renewalDate(entity: AuthorizedSpineEntity): Date | null {
  return metadataDate(entity, "renewal_date", "renewalDate", "renewal");
}

export function StrategicAccountSuccessAdapter(props: StrategicAccountSuccessAdapterProps) {
  const byKind = props.entitiesByKind;
  const keys = Object.keys(byKind);

  if (
    keys.some(
      (kind) =>
        !ALLOWED_KINDS.includes(kind as (typeof ALLOWED_KINDS)[number]) ||
        byKind[kind].some(
          (entity) => entity.entity_type.toLowerCase() !== kind.toLowerCase()
        )
    )
  ) {
    return (
      <div
        role="status"
        aria-label="Strategic view unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload carried kinds outside this view's declared contract.
      </div>
    );
  }

  const flat = keys.flatMap((kind) => byKind[kind]);
  if (flat.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty strategic view"
        className="rounded-lg border p-4 text-sm"
      >
        No authorized records were returned for this view.
      </div>
    );
  }

  const accounts = byKind.account ?? [];
  const objectives = byKind.objective ?? [];
  const initiatives = byKind.initiative ?? [];
  const outcomes = byKind.outcome ?? [];

  // Every figure is a disclosed summary over authorized evidence: averages
  // cover scored records, sums cover present values, windows cover authorized
  // dates, status buckets require verbatim status.
  const scored = accounts.filter((entity) => healthScore(entity) !== null);
  const unscored = accounts.length - scored.length;
  const avgHealth =
    scored.length > 0
      ? Math.round(scored.reduce((sum, entity) => sum + healthScore(entity)!, 0) / scored.length)
      : null;
  const withArr = accounts.filter((entity) => arrValue(entity) !== null);
  const totalArr = withArr.reduce((sum, entity) => sum + arrValue(entity)!, 0);
  const statused = accounts.filter((entity) => authorizedStatus(entity) !== null);
  const activeAccounts = statused.filter(
    (entity) => ACTIVE_STATUSES.has(authorizedStatus(entity)!.toLowerCase())
  );
  const unstatusedAccounts = accounts.length - statused.length;

  const renewing90 = accounts.filter((entity) => {
    const date = renewalDate(entity);
    if (date === null) return false;
    const diff = date.getTime() - props.now.getTime();
    return diff >= 0 && diff <= 90 * DAY_MS;
  });
  const renewingWithArr = renewing90.filter((entity) => arrValue(entity) !== null);
  const renewingArr = renewingWithArr.reduce((sum, entity) => sum + arrValue(entity)!, 0);

  // Industry grouping is verbatim bucketing over the authorized field;
  // records without an industry are disclosed, not defaulted.
  const industryGroups = new Map<string, { count: number; arr: number; arrCoverage: number }>();
  let withoutIndustry = 0;
  for (const entity of accounts) {
    const industry = metadataText(entity, "industry_vertical", "industryVertical", "industry");
    if (industry === null) {
      withoutIndustry += 1;
      continue;
    }
    const group = industryGroups.get(industry) ?? { count: 0, arr: 0, arrCoverage: 0 };
    group.count += 1;
    const arr = arrValue(entity);
    if (arr !== null) {
      group.arr += arr;
      group.arrCoverage += 1;
    }
    industryGroups.set(industry, group);
  }
  const industries = [...industryGroups.entries()].sort(
    (a, b) => b[1].arr - a[1].arr || a[0].localeCompare(b[0])
  );
  const maxIndustryArr = industries[0]?.[1].arr ?? 0;

  const activeInitiatives = initiatives.filter(
    (entity) =>
      authorizedStatus(entity) !== null &&
      ["active", "in_progress", "in progress", "on_track", "on track"].includes(
        authorizedStatus(entity)!.toLowerCase()
      )
  );
  const blockedInitiatives = initiatives.filter(
    (entity) =>
      authorizedStatus(entity) !== null &&
      BLOCKED_STATUSES.has(authorizedStatus(entity)!.toLowerCase())
  );
  const unstatusedInitiatives = initiatives.filter(
    (entity) => authorizedStatus(entity) === null
  ).length;
  const statusedObjectives = objectives.filter(
    (entity) => authorizedStatus(entity) !== null
  ).length;
  const statusedOutcomes = outcomes.filter(
    (entity) => authorizedStatus(entity) !== null
  ).length;

  const missingEvidence =
    unscored + unstatusedAccounts + withoutIndustry + unstatusedInitiatives;

  return (
    <div className="space-y-4" data-authorized-record-count={flat.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Strategic truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{flat.length}</span> authorized records across{" "}
            <span className="font-mono font-semibold">{keys.length}</span>{" "}
            {keys.length === 1 ? "kind" : "kinds"}
            {missingEvidence > 0 && ` · ${missingEvidence} missing evidence`}
          </p>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border p-3">
          <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">Avg health</dt>
          <dd className="mt-1 font-mono text-xl font-semibold">{avgHealth ?? NOT_AVAILABLE}</dd>
          <dd className="text-[10px] text-muted-foreground">over {scored.length} scored</dd>
        </div>
        <div className="rounded-lg border p-3">
          <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">Total ARR</dt>
          <dd className="mt-1 font-mono text-xl font-semibold">
            {withArr.length > 0 ? `$${totalArr.toLocaleString()}` : NOT_AVAILABLE}
          </dd>
          <dd className="text-[10px] text-muted-foreground">
            across {withArr.length} of {accounts.length}
          </dd>
        </div>
        <div className="rounded-lg border p-3">
          <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">
            Status: active
          </dt>
          <dd className="mt-1 font-mono text-xl font-semibold">
            {statused.length > 0 ? `${activeAccounts.length} of ${statused.length}` : NOT_AVAILABLE}
          </dd>
          <dd className="text-[10px] text-muted-foreground">
            {unstatusedAccounts > 0
              ? `${unstatusedAccounts} without a status`
              : "verbatim status only"}
          </dd>
        </div>
        <div className="rounded-lg border p-3">
          <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">
            Renewing ≤90d
          </dt>
          <dd className="mt-1 font-mono text-xl font-semibold">{renewing90.length}</dd>
          <dd className="text-[10px] text-muted-foreground">
            {renewingWithArr.length > 0
              ? `$${renewingArr.toLocaleString()} across ${renewingWithArr.length}`
              : "authorized dates only"}
          </dd>
        </div>
      </dl>

      <div className="grid gap-3 md:grid-cols-2">
        <section aria-label="Industry mix" className="rounded-lg border p-3">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider">Industry mix</h3>
          {industries.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No authorized industry evidence was returned.
            </p>
          ) : (
            <ul className="space-y-2 text-sm">
              {industries.map(([industry, group]) => (
                <li key={industry}>
                  <div className="flex items-center justify-between">
                    <span>{industry}</span>
                    <span className="font-mono text-xs text-muted-foreground">
                      {group.count} ·{" "}
                      {group.arrCoverage > 0
                        ? `$${group.arr.toLocaleString()}`
                        : NOT_AVAILABLE}
                    </span>
                  </div>
                  {maxIndustryArr > 0 && group.arr > 0 && (
                    <div className="mt-1 h-1.5 rounded-full bg-muted">
                      <div
                        className="h-1.5 rounded-full bg-foreground/40"
                        style={{ width: `${Math.round((group.arr / maxIndustryArr) * 100)}%` }}
                      />
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
          {withoutIndustry > 0 && (
            <p className="mt-2 text-[10px] text-muted-foreground">
              {withoutIndustry} without an authorized industry
            </p>
          )}
        </section>

        <section aria-label="Execution posture" className="rounded-lg border p-3">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider">
            Execution posture
          </h3>
          <ul className="space-y-1 text-sm">
            <li className="flex items-center justify-between">
              <span>Initiatives — active</span>
              <span className="font-mono">{activeInitiatives.length}</span>
            </li>
            <li className="flex items-center justify-between">
              <span>Initiatives — blocked</span>
              <span className="font-mono">{blockedInitiatives.length}</span>
            </li>
            {unstatusedInitiatives > 0 && (
              <li className="flex items-center justify-between text-muted-foreground">
                <span>Initiatives — no authorized status</span>
                <span className="font-mono">{unstatusedInitiatives}</span>
              </li>
            )}
            <li className="flex items-center justify-between">
              <span>Objectives</span>
              <span className="font-mono">{objectives.length}</span>
            </li>
            <li className="flex items-center justify-between text-muted-foreground">
              <span>— with authorized status</span>
              <span className="font-mono">{statusedObjectives}</span>
            </li>
            <li className="flex items-center justify-between">
              <span>Outcomes</span>
              <span className="font-mono">{outcomes.length}</span>
            </li>
            <li className="flex items-center justify-between text-muted-foreground">
              <span>— with authorized status</span>
              <span className="font-mono">{statusedOutcomes}</span>
            </li>
          </ul>
        </section>
      </div>

      <section aria-label="Renewals inside 90 days" className="rounded-lg border p-3">
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider">
          Renewals inside 90 days
        </h3>
        {renewing90.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No authorized renewals due within 90 days.
          </p>
        ) : (
          <ul className="space-y-2">
            {[...renewing90]
              .sort((a, b) => renewalDate(a)!.getTime() - renewalDate(b)!.getTime())
              .map((entity) => (
                <li key={entity.id} className="flex items-center justify-between gap-2 text-sm">
                  <button
                    type="button"
                    aria-label={`Select ${entity.name}`}
                    aria-pressed={props.selectedId === entity.id}
                    className="text-left font-medium focus-visible:ring-2"
                    onClick={() => props.onSelect(entity.id)}
                  >
                    {entity.name}
                  </button>
                  <span className="flex items-center gap-2 text-xs text-muted-foreground">
                    {healthScore(entity) !== null && (
                      <span className="font-mono">{healthScore(entity)}</span>
                    )}
                    <span>{formatShortDate(renewalDate(entity)!)}</span>
                    {arrValue(entity) !== null && (
                      <span className="font-mono">${arrValue(entity)!.toLocaleString()}</span>
                    )}
                    <SignalPill signals={signalsForEntity(entity, props.signals)} />
                  </span>
                </li>
              ))}
          </ul>
        )}
      </section>

      <ContinuityRail
        label="Strategic view continuity"
        entities={flat}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
