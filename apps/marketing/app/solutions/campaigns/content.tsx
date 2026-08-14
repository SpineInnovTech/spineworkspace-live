"use client";

import { SignalStoryLayout } from "../_shared/SignalStoryLayout";

export function CampaignsContent() {
  return (
    <SignalStoryLayout
      category="Campaign Management"
      headline="Plan, execute, and measure campaigns across channels."
      subheadline="Full cross-system context for every campaign — from creative to conversion."
      accentColor="rgba(168,85,247,0.5)"
      ctaLabel="See the campaign view →"
      signals={[
        {
          label: "Campaign Performance",
          detail:
            "Cross-channel attribution that shows real pipeline contribution, not just impressions and clicks.",
        },
        {
          label: "Audience Signal",
          detail:
            "See which segments respond to which messages. AI recommends audience splits based on historical performance.",
        },
        {
          label: "Budget Signal",
          detail:
            "Real-time spend tracking with ROI projections. AI suggests reallocation before budget runs out.",
        },
      ]}
      beforeAfter={[
        {
          before:
            "Spreadsheet planning. Historical data in 4 different tools. You guess which segments to target.",
          after:
            "AI-recommended audience segments, channel mix, and budget allocation based on historical performance data.",
        },
        {
          before:
            "Check Google Ads, then LinkedIn, then HubSpot. Manually calculate ROI across channels.",
          after:
            "One cross-channel view: spend, pipeline attribution, and ROI by campaign in real time.",
        },
      ]}
      capabilities={[
        {
          title: "Cross-Channel Orchestration",
          desc: "Plan and execute campaigns across paid, organic, email, and social from one interface.",
        },
        {
          title: "AI Audience Segmentation",
          desc: "Dynamic audience segments based on behavior, firmographics, and engagement patterns.",
        },
        {
          title: "Budget Optimization",
          desc: "AI-recommended budget shifts based on real-time performance and pipeline attribution.",
        },
      ]}
      governance="Budget changes require approval. Campaign modifications logged. Full audit trail for compliance."
      connectors={[
        "Google Ads",
        "LinkedIn Ads",
        "Facebook Ads",
        "HubSpot",
        "Marketo",
        "Salesforce",
        "Google Analytics",
        "Slack",
      ]}
      metrics={[
        "Campaign ROI",
        "Cost Per Acquisition",
        "Pipeline Attribution",
        "Audience Engagement",
        "Budget Utilization",
      ]}
    />
  );
}
