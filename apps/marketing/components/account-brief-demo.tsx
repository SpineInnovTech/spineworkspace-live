"use client";

import { useState } from "react";

type RoleId = "success" | "sales" | "finance" | "engineering" | "executive";

type Brief = {
  label: string;
  looking: string;
  account: string;
  figure: string;
  figureLabel: string;
  facts: { text: string; source: string }[];
  action: string;
  done: string;
};

const BRIEFS: Record<RoleId, Brief> = {
  success: {
    label: "Account success",
    looking: "Account success is looking at the renewal.",
    account: "Acme Corp",
    figure: "37",
    figureLabel: "days until renewal",
    facts: [
      { text: "Product use is down 34% this month.", source: "Product" },
      { text: "A critical ticket has been open for 3 days.", source: "Support" },
      { text: "An invoice for $48,200 is 14 days late.", source: "Billing" },
    ],
    action: "Prepare recovery brief",
    done: "Recovery brief is ready for review.",
  },
  sales: {
    label: "Sales",
    looking: "Sales is looking at an expansion that stopped moving.",
    account: "Acme Corp",
    figure: "8",
    figureLabel: "days in legal review",
    facts: [
      { text: "The expansion is $180,000 in annual revenue.", source: "Pipeline" },
      { text: "The buying decision sits with the chief product officer.", source: "CRM" },
      { text: "The close target is the end of this quarter.", source: "Forecast" },
    ],
    action: "Draft the concession note",
    done: "Concession note is ready for the sales lead.",
  },
  finance: {
    label: "Finance",
    looking: "Finance is looking at cash that has not arrived.",
    account: "Acme Corp",
    figure: "14",
    figureLabel: "days past due",
    facts: [
      { text: "Invoice 9402 is $48,200 and still open.", source: "Billing" },
      { text: "The contract terms are net 30.", source: "Contract" },
      { text: "The annual contract is $2.4 million.", source: "Ledger" },
    ],
    action: "Send the payment reminder",
    done: "Payment reminder is ready to send.",
  },
  engineering: {
    label: "Engineering",
    looking: "Engineering is looking at the ingestion path.",
    account: "Acme Corp",
    figure: "142",
    figureLabel: "milliseconds at p99",
    facts: [
      { text: "Batch ingestion is warning on its rate limit.", source: "Product" },
      { text: "API errors are at 0.04%.", source: "Telemetry" },
      { text: "One priority defect is still open.", source: "Issues" },
    ],
    action: "Attach the trace to the ticket",
    done: "The trace is attached to ticket 40291.",
  },
  executive: {
    label: "Executive",
    looking: "The executive view is the renewal, in one place.",
    account: "Acme Corp",
    figure: "2.4",
    figureLabel: "million at renewal",
    facts: [
      { text: "Health is at risk, with 37 days left.", source: "Account" },
      { text: "Use, support, and billing are all moving the wrong way.", source: "Signals" },
      { text: "The next executive conversation is in 5 days.", source: "Calendar" },
    ],
    action: "Prepare the sponsor note",
    done: "Sponsor note is ready for review.",
  },
};

const ROLE_ORDER: RoleId[] = ["success", "sales", "finance", "engineering", "executive"];

/** Illustrative Account Brief lens — same facts across roles; relevance changes, not truth. */
export function AccountBriefDemo() {
  const [role, setRole] = useState<RoleId>("success");
  const [prepared, setPrepared] = useState<Partial<Record<RoleId, boolean>>>({});
  const brief = BRIEFS[role];
  const isPrepared = prepared[role] === true;

  return (
    <div className="ab-stage" id="account-brief">
      <p className="ab-section-qualifier">Illustrative example with connected account evidence.</p>
      <p className="ab-demo-label" id="brief-switcher-label">
        Explore example work lenses
      </p>
      <div className="ab-roles" role="group" aria-labelledby="brief-switcher-label">
        {ROLE_ORDER.map((id) => {
          const selected = id === role;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={selected}
              className="ab-role"
              onClick={() => setRole(id)}
            >
              {BRIEFS[id].label}
            </button>
          );
        })}
      </div>

      <article className="ab-sheet" aria-live="polite">
        <div className="ab-sheet-body" key={role}>
          <div className="ab-sheet-top">
            <div>
              <p className="ab-looking">{brief.looking}</p>
              <h3 className="ab-account">{brief.account}</h3>
            </div>
            <p className="ab-days">
              <strong>{brief.figure}</strong>
              <span>{brief.figureLabel}</span>
            </p>
          </div>

          <ul className="ab-facts">
            {brief.facts.map((fact) => (
              <li key={fact.text} className="ab-fact">
                <p>{fact.text}</p>
                <span className="ab-source">{fact.source}</span>
              </li>
            ))}
          </ul>

          <div className="ab-action">
            <p>{isPrepared ? brief.done : "Nothing consequential runs until you accept it."}</p>
            <button
              type="button"
              className="ab-prepare"
              disabled={isPrepared}
              onClick={() => setPrepared((current) => ({ ...current, [role]: true }))}
            >
              {isPrepared ? "Accepted" : brief.action}
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}
