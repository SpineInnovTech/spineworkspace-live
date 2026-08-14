"use client";

import { ExecutiveDashboardLayout } from "../_shared/ExecutiveDashboardLayout";

export function SalesContent() {
  return (
    <ExecutiveDashboardLayout
      role="Sales Teams"
      headline="Close faster with full context."
      subheadline="See every deal signal, every risk, every next step — without chasing updates across Slack, CRM, and email."
      ctaLabel="See the sales view →"
      accentColor="rgba(52,211,153,0.5)"
      beforeAfter={[
        {
          label: "Pipeline review",
          before:
            "Scrape together updates from Slack, email, CRM. Half the data is stale. You guess which deals are real.",
          after:
            "One pipeline view with live health scores, risk signals, and next-best-action for every deal — pulled from all your tools.",
        },
        {
          label: "Forecast call",
          before:
            "CRO asks 'what's closing this quarter?' You scramble through 40 deals manually. Numbers don't add up.",
          after:
            "AI-ranked pipeline with confidence scores, deal slippage alerts, and evidence links. Forecast in seconds.",
        },
        {
          label: "Account handoff",
          before: "AE leaves. New rep starts cold. No one knows the full relationship history.",
          after:
            "Complete account timeline: every meeting, every email, every decision. New rep is productive in days, not weeks.",
        },
        {
          label: "Multi-threaded deals",
          before:
            "You know one contact. The champion goes dark. You don't know who else is involved.",
          after:
            "Full stakeholder map with engagement scores. See who's active, who's stalled, and who you haven't talked to.",
        },
      ]}
      dashboardCards={[
        {
          title: "Deal Health Scores",
          desc: "Every deal ranked by AI-analyzed risk and opportunity. See engagement trends, stakeholder activity, and competitive signals.",
        },
        {
          title: "Pipeline Coverage",
          desc: "Real-time pipeline-to-quota ratio with deal stage distribution. Spot gaps before they become problems.",
        },
        {
          title: "Next Best Action",
          desc: "AI-recommended next steps for each deal, prioritized by impact and urgency. No more guessing what to do next.",
        },
        {
          title: "Stakeholder Map",
          desc: "Who you know, who you don't, and who's gone quiet. Full relationship graph for every deal.",
        },
        {
          title: "Revenue Forecast",
          desc: "Weighted pipeline with AI confidence scores. See what's likely to close, what's at risk, and what's slipping.",
        },
        {
          title: "Activity Timeline",
          desc: "Every touchpoint across email, calls, meetings, and Slack — one unified view per account.",
        },
      ]}
      deepDives={[
        {
          title: "Pipeline you can actually trust",
          desc: "Health scores from real signals — engagement, stakeholder activity, competitive mentions — not just rep gut feel.",
        },
        {
          title: "Multi-threading without the detective work",
          desc: "See every stakeholder, their role, their engagement level, and who's gone quiet. No more single-threaded deals.",
        },
        {
          title: "Handoffs that don't lose revenue",
          desc: "Full account history transfers with the deal. New reps ramp in days because context travels with the account.",
        },
      ]}
      governance="Every deal action is logged. Proposals, approvals, and outcomes are traceable. No surprises on forecast calls."
      connectors={["Salesforce", "HubSpot", "Gmail", "Slack", "LinkedIn", "Zoom", "Gong", "Clari"]}
      metrics={[
        "Win Rate",
        "Average Deal Size",
        "Sales Cycle Length",
        "Pipeline Coverage",
        "Multi-threading Ratio",
      ]}
      outcomes={[
        { stat: "25%", label: "Higher Win Rate" },
        { stat: "40%", label: "Faster Cycles" },
        { stat: "3×", label: "Pipeline Visibility" },
        { stat: "90%", label: "Forecast Accuracy" },
      ]}
    />
  );
}
