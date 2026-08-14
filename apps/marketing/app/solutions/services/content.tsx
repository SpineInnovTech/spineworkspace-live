"use client";

import { ExecutiveDashboardLayout } from "../_shared/ExecutiveDashboardLayout";

export function ServicesContent() {
  return (
    <ExecutiveDashboardLayout
      role="Services & Agencies"
      headline="Projects, utilization, and billing in one operating picture."
      subheadline="Connect client deliverables, team capacity, milestone sign-offs, and revenue recognition without spreadsheet chaos."
      ctaLabel="See it with your data →"
      accentColor="rgba(245,158,11,0.5)"
      beforeAfter={[
        {
          label: "Capacity planning",
          before: "Spreadsheet-based guesswork that leads to burnout and missed deadlines.",
          after:
            "Real-time utilization and delivery velocity mapped directly across client commitments.",
        },
        {
          label: "Scope creep",
          before: "Unlogged client requests discovered at billing disputes.",
          after: "Change orders and scope adjustments tracked with cryptographic audit lineage.",
        },
        {
          label: "Milestone billing",
          before:
            "Delayed invoices waiting on manual sign-off confirmations across disparate tools.",
          after: "Immediate billing triggers upon deliverable approval in the Spine SSOT.",
        },
        {
          label: "Client transparency",
          before: "Weekly status meetings spent compiling updates instead of delivering value.",
          after: "Live shared client context and automated progress digestion.",
        },
      ]}
      dashboardCards={[
        {
          title: "Agency Capacity & Utilization",
          desc: "Real-time staffing, billable hours, and bench strength visible across all projects.",
        },
        {
          title: "Deliverable & Scope Tracker",
          desc: "Milestone status, deliverable artifacts, and client approval records in one place.",
        },
        {
          title: "Billing & Margin Monitor",
          desc: "Project profitability, unbilled WIP, and invoice aging synchronized with finance.",
        },
        {
          title: "Client Health Sentinel",
          desc: "Engagement signals, sentiment trends, and relationship risks surfaced automatically.",
        },
      ]}
    />
  );
}
