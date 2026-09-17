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

export interface AccountMasterAdapterProps {
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

function roster(entity: AuthorizedSpineEntity): string[] {
  return [
    metadataText(entity, "customer_success_manager", "customerSuccessManager", "csm") &&
      `CSM ${metadataText(entity, "customer_success_manager", "customerSuccessManager", "csm")}`,
    metadataText(entity, "account_executive", "accountExecutive") &&
      `AE ${metadataText(entity, "account_executive", "accountExecutive")}`,
    metadataText(entity, "solutions_architect", "solutionsArchitect") &&
      `SA ${metadataText(entity, "solutions_architect", "solutionsArchitect")}`,
    metadataText(
      entity,
      "executive_sponsor_customer",
      "executiveSponsorCustomer"
    ) &&
      `Sponsor ${metadataText(entity, "executive_sponsor_customer", "executiveSponsorCustomer")}`,
    metadataText(entity, "executive_sponsor", "executiveSponsorMuleSoft") &&
      `IW sponsor ${metadataText(entity, "executive_sponsor", "executiveSponsorMuleSoft")}`,
  ].filter((value): value is string => typeof value === "string");
}

export function AccountMasterAdapter(props: AccountMasterAdapterProps) {
  const accounts = props.entities.filter(
    (entity) => entity.entity_type.toLowerCase() === "account"
  );
  if (props.entities.length === 0) {
    return (
      <div
        role="status"
        aria-label="Empty account records"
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
        aria-label="Account records unavailable"
        className="rounded-lg border p-4 text-sm"
      >
        The authorized payload did not contain only account records for this view.
      </div>
    );
  }

  const ordered = [...accounts].sort((a, b) => a.name.localeCompare(b.name));
  const missingContract = accounts.filter(
    (entity) => metadataText(entity, "contract_type", "contractType") === null
  ).length;
  const missingRoster = accounts.filter((entity) => roster(entity).length === 0).length;

  return (
    <div className="space-y-4" data-authorized-record-count={accounts.length}>
      <div className="flex items-end justify-between border-b pb-3">
        <div>
          <p className="text-xs font-semibold uppercase">Account record truth</p>
          <p className="text-sm">
            <span className="font-mono font-semibold">{accounts.length}</span> authorized account{" "}
            {accounts.length === 1 ? "record" : "records"}
            {missingContract > 0 && ` · ${missingContract} without a contract type`}
            {missingRoster > 0 && ` · ${missingRoster} without an assigned team`}
          </p>
        </div>
      </div>

      <ul className="space-y-2">
        {ordered.map((entity) => {
          const industry = [
            metadataText(entity, "industry_vertical", "industryVertical", "industry"),
            metadataText(entity, "industry_sub_sector", "industrySubSector", "sub_sector"),
          ]
            .filter((value): value is string => typeof value === "string")
            .join(" · ");
          const contractType = metadataText(entity, "contract_type", "contractType");
          const contractStart = metadataDate(
            entity,
            "contract_start_date",
            "contractStartDate",
            "contract_start"
          );
          const contractEnd = metadataDate(
            entity,
            "contract_end_date",
            "contractEndDate",
            "contract_end"
          );
          const renewal = metadataDate(entity, "renewal_date", "renewalDate", "renewal");
          const renewalRisk = metadataText(
            entity,
            "renewal_risk_level",
            "renewalRiskLevel",
            "renewal_risk"
          );
          const score = metadataNumber(entity, "health_score", "healthScore");
          const trend = metadataText(
            entity,
            "health_score_trend_3m",
            "healthScoreTrend3M",
            "health_trend"
          );
          const change = metadataNumber(
            entity,
            "health_score_change",
            "healthScoreChange"
          );
          const arr = formatEntityCurrency(entity, "arr", "arr_amount");
          const acv = formatEntityCurrency(entity, "acv", "acv_amount");
          const geography = metadataText(entity, "geography", "country", "region");
          const employees = metadataNumber(entity, "employee_count", "employeeCount");
          const contact = metadataText(
            entity,
            "primary_contact_name",
            "primaryContactName",
            "primary_contact"
          );
          const members = roster(entity);
          const signals = signalsForEntity(entity, props.signals);
          return (
            <li key={entity.id} className="rounded-lg border bg-card p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <button
                    type="button"
                    aria-label={`Select ${entity.name}`}
                    aria-pressed={props.selectedId === entity.id}
                    className="text-left font-medium focus-visible:ring-2"
                    onClick={() => props.onSelect(entity.id)}
                  >
                    {entity.name}
                  </button>
                  <p className="text-xs text-muted-foreground">
                    {industry || NOT_AVAILABLE}
                    {geography && ` · ${geography}`}
                    {employees !== null && ` · ${employees.toLocaleString()} employees`}
                  </p>
                </div>
                <span className="flex flex-wrap items-center justify-end gap-1">
                  {score !== null && (
                    <span className="rounded-full border border-border bg-muted px-2 py-0.5 font-mono text-[10px] font-semibold">
                      {score}
                    </span>
                  )}
                  {trend && (
                    <span className="rounded-full border border-border bg-muted px-2 py-0.5 text-[10px] font-medium capitalize">
                      {trend}
                    </span>
                  )}
                  {change !== null && (
                    <span className="rounded-full border border-border bg-muted px-2 py-0.5 font-mono text-[10px] font-medium">
                      {change > 0 ? `+${change}` : change}
                    </span>
                  )}
                  <SignalPill signals={signals} />
                </span>
              </div>

              <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-xs sm:grid-cols-4">
                <div>
                  <dt className="text-muted-foreground">Contract</dt>
                  <dd>
                    {contractType ?? NOT_AVAILABLE}
                    {contractStart && contractEnd && (
                      <span className="text-muted-foreground">
                        {` · ${formatShortDate(contractStart)}–${formatShortDate(contractEnd)}`}
                      </span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Renewal</dt>
                  <dd>
                    {renewal ? formatShortDate(renewal) : NOT_AVAILABLE}
                    {renewalRisk && (
                      <span className="text-muted-foreground">{` · ${renewalRisk}`}</span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">ARR / ACV</dt>
                  <dd>
                    {arr ?? NOT_AVAILABLE}
                    {acv && ` / ${acv}`}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Primary contact</dt>
                  <dd>{contact ?? NOT_AVAILABLE}</dd>
                </div>
              </dl>

              <p className="mt-2 text-[10px] text-muted-foreground">
                {members.length > 0 ? members.join(" · ") : "Assigned team: Not available"}
              </p>
            </li>
          );
        })}
      </ul>

      <ContinuityRail
        label="Account master continuity"
        entities={accounts}
        signals={props.signals}
        selectedId={props.selectedId}
        provenance={props.provenance}
        now={props.now}
      />
    </div>
  );
}
