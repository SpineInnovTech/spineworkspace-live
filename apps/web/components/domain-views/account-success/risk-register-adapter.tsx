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

export interface RiskRegisterAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

const LEVEL_TONE: Record<string, string> = {
  critical: "bg-red-500/10 text-red-600 border-red-500/30 dark:text-red-400",
  high: "bg-amber-500/10 text-amber-600 border-amber-500/30 dark:text-amber-400",
  medium: "bg-amber-500/10 text-amber-700 border-amber-500/20 dark:text-amber-300",
  low: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30 dark:text-emerald-400",
};

const NEUTRAL_TONE = "bg-muted text-muted-foreground border-border";

function riskLevel(entity: AuthorizedSpineEntity): string | null {
  return metadataText(entity, "risk_level", "riskLevel", "level", "severity");
}

function riskScore(entity: AuthorizedSpineEntity): number | null {
  return metadataNumber(entity, "risk_score", "riskScore", "score");
}

function levelTone(level: string): string {
  return LEVEL_TONE[level.toLowerCase()] ?? NEUTRAL_TONE;
}

function ratedScale(
  entity: AuthorizedSpineEntity,
  labelKeys: string[],
  scoreKeys: string[]
): string {
  const label = metadataText(entity, ...labelKeys);
  const score = metadataNumber(entity, ...scoreKeys);
  if (label && score !== null) return `${label} (${score}/5)`;
  if (label) return label;
  if (score !== null) return `${score}/5`;
  return NOT_AVAILABLE;
}

export function RiskRegisterAdapter(props: RiskRegisterAdapterProps) {
  const risks = props.entities.filter((entity) => entity.entity_type.toLowerCase() === "risk");
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty Risk Register" className="rounded-lg border p-4 text-sm">
        No authorized risks were returned for this view.
      </div>
    );
  }
  if (risks.length !== props.entities.length) {
    return (
      <div
        role="status"
        aria-label="Risk Register unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only risk records for this view.
      </div>
    );
  }

  const sorted = [...risks].sort((a, b) => {
    const sa = riskScore(a);
    const sb = riskScore(b);
    if (sa === null && sb === null) return a.name.localeCompare(b.name);
    if (sa === null) return 1;
    if (sb === null) return -1;
    return sb - sa;
  });
  const unscored = sorted.filter((entity) => riskScore(entity) === null).length;
  const levelCounts = new Map<string, number>();
  for (const entity of risks) {
    const level = riskLevel(entity);
    if (level) levelCounts.set(level, (levelCounts.get(level) ?? 0) + 1);
  }

  return (
    <div className="space-y-4" data-authorized-record-count={risks.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Risk truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{risks.length}</span> authorized{" "}
            {risks.length === 1 ? "risk" : "risks"}
            {unscored > 0 && ` · ${unscored} without a risk score`}
          </p>
        </div>
        {levelCounts.size > 0 && (
          <div className="flex items-center gap-2">
            {[...levelCounts.entries()].map(([level, count]) => (
              <span
                key={level}
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${levelTone(level)}`}
              >
                {count} {level}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[960px] text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Risk</th>
              <th className="p-3">Account</th>
              <th className="p-3">Level</th>
              <th className="p-3">Score</th>
              <th className="p-3">Likelihood</th>
              <th className="p-3">Impact</th>
              <th className="p-3">Owner</th>
              <th className="p-3">Status</th>
              <th className="p-3">Signals</th>
              <th className="p-3">Target</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {sorted.map((entity) => {
              const level = riskLevel(entity);
              const score = riskScore(entity);
              const target = metadataDate(
                entity,
                "target_resolution_date",
                "targetResolutionDate",
                "due_date",
                "dueDate"
              );
              return (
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
                      {metadataText(entity, "risk_category", "riskCategory", "category") ??
                        NOT_AVAILABLE}
                    </p>
                  </td>
                  <td className="p-3 text-muted-foreground">
                    {metadataText(entity, "account_name", "accountName") ?? NOT_AVAILABLE}
                  </td>
                  <td className="p-3">
                    {level ? (
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${levelTone(level)}`}
                      >
                        {level}
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground">{NOT_AVAILABLE}</span>
                    )}
                  </td>
                  <td className="p-3 font-mono">{score ?? NOT_AVAILABLE}</td>
                  <td className="p-3 text-xs">
                    {ratedScale(
                      entity,
                      ["likelihood", "probability"],
                      [
                        "likelihood_score",
                        "likelihoodScore",
                        "probability_score",
                        "probabilityScore",
                      ]
                    )}
                  </td>
                  <td className="p-3 text-xs">
                    {ratedScale(entity, ["impact"], ["impact_score", "impactScore"])}
                  </td>
                  <td className="p-3 text-xs">
                    {metadataText(entity, "mitigation_owner", "mitigationOwner", "owner") ??
                      NOT_AVAILABLE}
                  </td>
                  <td className="p-3 text-xs capitalize">{entity.status ?? NOT_AVAILABLE}</td>
                  <td className="p-3">
                    <SignalPill signals={signalsForEntity(entity, props.signals)} />
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {target ? formatShortDate(target) : NOT_AVAILABLE}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ContinuityRail
        label="Risk register continuity"
        entities={risks}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
