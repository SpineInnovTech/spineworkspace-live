"use client";

import { ExecutiveDashboardLayout } from "../_shared/ExecutiveDashboardLayout";

export function ProfessionalServicesContent() {
  return (
    <ExecutiveDashboardLayout
      role="Professional Services"
      headline="Engagements, client scope, and billing with shared context."
      subheadline="Empower consultants, project managers, and partners with unified engagement timelines, deliverable tracking, and real-time revenue realization."
      ctaLabel="See it with your data →"
      accentColor="rgba(99,102,241,0.5)"
      beforeAfter={[
        {
          label: "Engagement tracking",
          before: "Status buried in weekly decks while deliverables slip without early notice.",
          after:
            "Continuous milestone health, artifact submission, and client feedback in one view.",
        },
        {
          label: "Time & billing",
          before:
            "Timesheets submitted days late, delaying monthly client invoicing and revenue recognition.",
          after:
            "Integrated time capture linked directly to project tasks and automated invoice drafts.",
        },
        {
          label: "Partner visibility",
          before:
            "Partners operate in silos across different clients without shared resource awareness.",
          after:
            "Practice-wide staffing, profitability, and realization rates accessible on demand.",
        },
        {
          label: "Client governance",
          before: "Verbal commitments and email approvals lost when staff rotates off the project.",
          after:
            "Complete decision history and signed scope amendments preserved in the Spine SSOT.",
        },
      ]}
      dashboardCards={[
        {
          title: "Practice Health Radar",
          desc: "Overall billability, active engagement margins, and practice revenue forecasts.",
        },
        {
          title: "Engagement Delivery Board",
          desc: "Milestone completion, workstream dependencies, and deliverable review stages.",
        },
        {
          title: "Staffing & Resource Matrix",
          desc: "Consultant allocations, specialized skills matrix, and bench forecasting.",
        },
        {
          title: "Client Scope & Decision Ledger",
          desc: "Cryptographically verified change requests, contract amendments, and sign-offs.",
        },
      ]}
    />
  );
}
