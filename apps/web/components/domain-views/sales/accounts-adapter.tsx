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
  metadataNumber,
  metadataText,
  signalsForEntity,
} from "./shared";

export interface SalesAccountsAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

/**
 * sales/accounts — table / account
 *
 * Verbatim account evidence only: status, owner, industry, ARR, and source
 * render as authorized fields. The pinned donor is a placeholder stub whose
 * mock KPIs and chart series are not inherited — no health, tier, or
 * attention state is derived from missing fields, and a missing status or
 * owner discloses rather than defaults.
 *
 * Fail-closed: any record whose entity type is not `account` renders the
 * unavailable state.
 */
export function SalesAccountsAdapter(props: SalesAccountsAdapterProps) {
  const accounts = props.entities;

  if (accounts.some((entity) => entity.entity_type.toLowerCase() !== "account")) {
    return (
      <div
        role="status"
        aria-label="Accounts unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload carried records outside this view's declared entity kind.
      </div>
    );
  }

  if (accounts.length === 0) {
    return (
      <div role="status" aria-label="Empty accounts" className="rounded-lg border p-4 text-sm">
        No authorized account records were returned for this view.
      </div>
    );
  }

  const sorted = [...accounts].sort((a, b) => a.name.localeCompare(b.name));
  const unstatused = accounts.filter(
    (entity) => (entity.status ?? metadataText(entity, "status")) === null
  ).length;
  const unowned = accounts.filter(
    (entity) => metadataText(entity, "owner", "owner_name", "ownerName", "account_owner") === null
  ).length;

  return (
    <div className="space-y-4" data-authorized-record-count={accounts.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Account truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{accounts.length}</span> authorized{" "}
            {accounts.length === 1 ? "account" : "accounts"}
            {unstatused > 0 && ` · ${unstatused} without a status`}
            {unowned > 0 && ` · ${unowned} without an owner`}
          </p>
        </div>
      </div>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-xs text-muted-foreground">
            <th className="pb-2 font-medium">Account</th>
            <th className="pb-2 font-medium">Status</th>
            <th className="pb-2 font-medium">Owner</th>
            <th className="pb-2 font-medium">Industry</th>
            <th className="pb-2 font-medium">ARR</th>
            <th className="pb-2 font-medium">Signals</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((entity) => {
            const status = entity.status ?? metadataText(entity, "status");
            const arr = formatEntityCurrency(entity, "arr", "arr_amount", "arr_usd", "revenue");
            return (
              <tr key={entity.id} className="border-b last:border-0">
                <td className="py-2 pr-2 font-medium">
                  <button
                    type="button"
                    aria-label={`Select ${entity.name}`}
                    aria-pressed={props.selectedId === entity.id}
                    className="text-left focus-visible:ring-2"
                    onClick={() => props.onSelect(entity.id)}
                  >
                    {entity.name}
                  </button>
                  <p className="text-[10px] font-normal text-muted-foreground">
                    {metadataText(entity, "segment", "account_type", "type") ?? NOT_AVAILABLE}
                  </p>
                </td>
                <td className="py-2 pr-2">
                  {status ? (
                    <span className="inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
                      {status}
                    </span>
                  ) : (
                    <span className="text-muted-foreground">{NOT_AVAILABLE}</span>
                  )}
                </td>
                <td className="py-2 pr-2">
                  {metadataText(entity, "owner", "owner_name", "ownerName", "account_owner") ??
                    NOT_AVAILABLE}
                </td>
                <td className="py-2 pr-2">
                  {metadataText(entity, "industry", "industry_vertical", "vertical") ??
                    NOT_AVAILABLE}
                </td>
                <td className="py-2 pr-2 font-mono">{arr}</td>
                <td className="py-2">
                  <SignalPill signals={signalsForEntity(entity, props.signals)} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <ContinuityRail
        label="Accounts continuity"
        entities={accounts}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
