"use client";

import { ExecutiveDashboardLayout } from "../_shared/ExecutiveDashboardLayout";

export function SaasContent() {
  return (
    <ExecutiveDashboardLayout
      role="SaaS & Subscription Businesses"
      headline="Unify telemetry, contracts, and customer lifecycle."
      subheadline="Connect product usage telemetry, CRM account history, billing cycles, and AI twin reasoning into one governed operational workbench."
      ctaLabel="See it with your data →"
      accentColor="rgba(59,130,246,0.5)"
      beforeAfter={[
        {
          label: "Usage signals",
          before: "Telemetry locked in data warehouses while account managers operate blind.",
          after:
            "Real-time usage drops and adoption spikes surface immediately in the account context.",
        },
        {
          label: "Renewal risk",
          before: "Caught at 30 days out when contract expiration forces a scramble.",
          after: "Continuous health tracking and automated risk identification 180 days ahead.",
        },
        {
          label: "Expansion velocity",
          before: "Relying on ad-hoc rep intuition to find upsell opportunities.",
          after:
            "Grounded license utilization metrics highlight expansion-ready accounts automatically.",
        },
        {
          label: "Execution governance",
          before: "Disjointed emails, Slack threads, and unlogged customer commitments.",
          after: "Cryptographically verified decisions, actions, and audit logs in the Spine SSOT.",
        },
      ]}
      dashboardCards={[
        {
          title: "SaaS Health & ARR Radar",
          desc: "Live ARR waterfall, expansion opportunities, and contraction risks aggregated directly from the Spine.",
        },
        {
          title: "Telemetry & Adoption Stream",
          desc: "Real-time product telemetry signals mapped to accounts, licenses, and seat utilization.",
        },
        {
          title: "Proactive Renewal Engine",
          desc: "Continuous renewal horizon monitoring with AI-drafted playbooks awaiting human 1-click sign-off.",
        },
        {
          title: "Governed Action Registry",
          desc: "Cryptographically sealed action plans and customer touchpoints with zero silent hallucinated changes.",
        },
      ]}
    />
  );
}
