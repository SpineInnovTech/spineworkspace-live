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
  metadataNumber,
  metadataText,
  signalsForEntity,
} from "./shared";

export interface AtRiskAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

type RiskTier = "critical" | "high" | "medium" | "low";

const TIER_ORDER: Record<RiskTier, number> = { critical: 4, high: 3, medium: 2, low: 1 };

const TIER_STYLE: Record<RiskTier, string> = {
  critical: "bg-red-500/10 text-red-600 border-red-500/30 dark:text-red-400",
  high: "bg-amber-500/10 text-amber-600 border-amber-500/30 dark:text-amber-400",
  medium: "bg-amber-500/10 text-amber-700 border-amber-500/20 dark:text-amber-300",
  low: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30 dark:text-emerald-400",
};

function riskTier(entity: AuthorizedSpineEntity): RiskTier | null {
  const explicit = metadataText(entity, "renewal_risk", "renewalRiskLevel", "churn_risk", "churnRisk")
    ?.toLowerCase();
  const health = metadataNumber(entity, "health_score", "healthScore");
  const status = (entity.status ?? "").toLowerCase().replace(/[\s-]+/g, "_");
  const trend = metadataText(entity, "health_trend", "healthScoreTrend3M")?.toLowerCase();

  if (explicit === "critical" || (health !== null && health < 50)) return "critical";
  if (explicit === "high" || (health !== null && health < 70)) return "high";
  if (status === "at_risk" || explicit === "medium" || (health !== null && health < 80)) {
    return "medium";
  }
  if (explicit === "low" || trend === "declining" || trend === "decline") return "low";
  return null;
}

function formatCurrencyAmount(entity: AuthorizedSpineEntity): string {
  const value = metadataNumber(entity, "arr", "arr_amount", "mrr", "value");
  if (value === null) return NOT_AVAILABLE;
  const currency = metadataText(entity, "currency", "currencyCode")?.toUpperCase() ?? "USD";
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(value);
  } catch {
    return NOT_AVAILABLE;
  }
}

export function AtRiskAdapter(props: AtRiskAdapterProps) {
  const accounts = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "account"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty At Risk" className="rounded-lg border p-4 text-sm">
        No authorized accounts were returned for this view.
      </div>
    );
  }
  if (accounts.length !== props.entities.length) {
    return (
      <div role="status" aria-label="At Risk unavailable" className="rounded-lg border p-4 text-sm">
        The authorized payload did not contain only account records for this view.
      </div>
    );
  }

  const flagged = accounts
    .map((entity) => ({ entity, tier: riskTier(entity) }))
    .filter((entry): entry is { entity: AuthorizedSpineEntity; tier: RiskTier } => entry.tier !== null)
    .sort(
      (a, b) =>
        TIER_ORDER[b.tier] - TIER_ORDER[a.tier] ||
        (metadataNumber(a.entity, "health_score", "healthScore") ?? 100) -
          (metadataNumber(b.entity, "health_score", "healthScore") ?? 100)
    );
  const unflagged = accounts.length - flagged.length;

  return (
    <div className="space-y-4" data-authorized-record-count={accounts.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Risk truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{flagged.length}</span> of{" "}
            <span className="font-mono font-semibold">{accounts.length}</span> authorized{" "}
            {accounts.length === 1 ? "account" : "accounts"} flagged at-risk
          </p>
        </div>
      </div>

      {flagged.length === 0 ? (
        <div role="status" aria-label="No at-risk accounts" className="rounded-lg border p-4 text-sm">
          No authorized accounts carry risk evidence (status, health score, or renewal risk).
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="bg-muted/60">
              <tr>
                <th className="p-3">Account</th>
                <th className="p-3">Risk</th>
                <th className="p-3">Health</th>
                <th className="p-3">ARR</th>
                <th className="p-3">Signals</th>
                <th className="p-3">Renewal</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {flagged.map(({ entity, tier }) => (
                <tr key={entity.id}>
                  <td className="p-3">
                    <button
                      type="button"
                      aria-label={`Select ${entity.name}`}
                      aria-pressed={props.selectedId === entity.id}
                      className="w-full text-left font-medium focus-visible:ring-2"
                      onClick={() => props.onSelect(entity.id)}
                    >
                      {entity.name}
                    </button>
                    <p className="text-xs text-muted-foreground">
                      {metadataText(entity, "csm", "owner") ?? entity.status ?? NOT_AVAILABLE}
                    </p>
                  </td>
                  <td className="p-3">
                    <span
                      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${TIER_STYLE[tier]}`}
                    >
                      {tier}
                    </span>
                  </td>
                  <td className="p-3 font-mono">
                    {metadataNumber(entity, "health_score", "healthScore") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3 font-mono">{formatCurrencyAmount(entity)}</td>
                  <td className="p-3">
                    <SignalPill signals={signalsForEntity(entity, props.signals)} />
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {metadataText(entity, "renewal_date", "renewalDate") ?? NOT_AVAILABLE}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {unflagged > 0 && (
        <p className="text-xs text-muted-foreground">
          {unflagged} additional authorized {unflagged === 1 ? "account has" : "accounts have"} no
          current risk evidence — not shown above.
        </p>
      )}

      <ContinuityRail
        label="At-risk continuity"
        entities={accounts}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
