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

export interface RenewalsAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

function renewalDate(entity: AuthorizedSpineEntity): Date | null {
  const raw = metadataText(entity, "renewal_date", "renewalDate", "renews_at", "renewsAt");
  if (!raw) return null;
  const parsed = new Date(raw);
  return Number.isFinite(parsed.getTime()) ? parsed : null;
}

function daysUntilRenewal(entity: AuthorizedSpineEntity, now: Date): number | null {
  const explicit = metadataNumber(entity, "days_until_renewal", "daysUntilRenewal");
  if (explicit !== null) return Math.round(explicit);
  const date = renewalDate(entity);
  if (!date) return null;
  return Math.ceil((date.getTime() - now.getTime()) / (24 * 60 * 60 * 1000));
}

function formatDays(days: number | null): string {
  if (days === null) return NOT_AVAILABLE;
  if (days < 0) return `${Math.abs(days)}d overdue`;
  if (days === 0) return "Today";
  return `${days}d`;
}

function formatValue(entity: AuthorizedSpineEntity): string {
  const value = metadataNumber(entity, "arr", "arr_amount", "amount", "value", "mrr");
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

export function RenewalsAdapter(props: RenewalsAdapterProps) {
  const renewals = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "renewal"
  );
  if (props.entities.length === 0) {
    return (
      <div role="status" aria-label="Empty Renewals" className="rounded-lg border p-4 text-sm">
        No authorized renewals were returned for this view.
      </div>
    );
  }
  if (renewals.length !== props.entities.length) {
    return (
      <div role="status" aria-label="Renewals unavailable" className="rounded-lg border p-4 text-sm">
        The authorized payload did not contain only renewal records for this view.
      </div>
    );
  }

  const sorted = [...renewals].sort((a, b) => {
    const da = daysUntilRenewal(a, props.now);
    const db = daysUntilRenewal(b, props.now);
    if (da === null && db === null) return a.name.localeCompare(b.name);
    if (da === null) return 1;
    if (db === null) return -1;
    return da - db;
  });
  const undated = sorted.filter((entity) => daysUntilRenewal(entity, props.now) === null).length;

  return (
    <div className="space-y-4" data-authorized-record-count={renewals.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Renewal truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{renewals.length}</span> authorized{" "}
            {renewals.length === 1 ? "renewal" : "renewals"}
            {undated > 0 && ` · ${undated} without a renewal date`}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th className="p-3">Renewal</th>
              <th className="p-3">Account</th>
              <th className="p-3">Renews In</th>
              <th className="p-3">Value</th>
              <th className="p-3">Status</th>
              <th className="p-3">Signals</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {sorted.map((entity) => {
              const days = daysUntilRenewal(entity, props.now);
              const overdue = days !== null && days < 0;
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
                      {renewalDate(entity)?.toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      }) ?? NOT_AVAILABLE}
                    </p>
                  </td>
                  <td className="p-3 text-muted-foreground">
                    {metadataText(entity, "account_name", "accountName") ?? NOT_AVAILABLE}
                  </td>
                  <td
                    className={`p-3 font-mono ${
                      overdue ? "font-semibold text-red-600 dark:text-red-400" : ""
                    }`}
                  >
                    {formatDays(days)}
                  </td>
                  <td className="p-3 font-mono">{formatValue(entity)}</td>
                  <td className="p-3 text-xs capitalize">{entity.status ?? NOT_AVAILABLE}</td>
                  <td className="p-3">
                    <SignalPill signals={signalsForEntity(entity, props.signals)} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ContinuityRail
        label="Renewals continuity"
        entities={renewals}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
