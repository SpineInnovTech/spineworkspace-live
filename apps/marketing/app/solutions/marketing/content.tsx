"use client";

import { SignalStoryLayout } from "../_shared/SignalStoryLayout";

export function MarketingContent() {
  return (
    <SignalStoryLayout
      category="Marketing Teams"
      headline="Campaign performance across every channel."
      subheadline="See what's working, what's wasted, and what to do next — without waiting for the weekly report."
      accentColor="rgba(236,72,153,0.5)"
      ctaLabel="See the marketing view →"
      signals={[
        {
          label: "Campaign Signal",
          detail:
            "Cross-channel attribution that actually works. See which campaigns drive pipeline, not just clicks.",
        },
        {
          label: "Content Performance",
          detail:
            "Which assets get consumed, shared, and acted on. Kill the content that doesn't perform.",
        },
        {
          label: "Lead Quality Signal",
          detail:
            "MQL-to-SQL conversion by source, campaign, and content. Know where your best leads come from.",
        },
      ]}
      beforeAfter={[
        {
          before:
            "Each channel has its own dashboard. You spend Monday stitching together numbers from Google Ads, HubSpot, and LinkedIn.",
          after:
            "One cross-channel view: spend, pipeline attribution, and ROI by campaign. One number, not twelve.",
        },
        {
          before:
            "Gut feel plus last quarter's numbers. 'We think LinkedIn works better than Google but we're not sure.'",
          after:
            "AI-ranked channel performance with pipeline attribution. Real ROI per dollar, not vanity metrics.",
        },
        {
          before:
            "You publish 20 pieces a month. No idea which ones drive pipeline. Some get views, but views don't close deals.",
          after:
            "Content-to-pipeline attribution. See which assets generate revenue, not just traffic.",
        },
      ]}
      capabilities={[
        {
          title: "Cross-Channel Attribution",
          desc: "Multi-touch attribution across paid, organic, email, and social. Pipeline-weighted, not just click-weighted.",
        },
        {
          title: "Content-to-Pipeline Tracking",
          desc: "See which blog posts, whitepapers, and webinars actually generate revenue opportunities.",
        },
        {
          title: "Budget Optimization",
          desc: "AI-recommended budget shifts based on real pipeline contribution, not vanity metrics.",
        },
      ]}
      governance="Every campaign action logged. Budget changes require approval. Full audit trail for compliance."
      connectors={[
        "Google Ads",
        "LinkedIn Ads",
        "HubSpot",
        "Marketo",
        "Salesforce",
        "Google Analytics",
        "Contentful",
        "Slack",
      ]}
      metrics={[
        "Campaign ROI",
        "Cost Per Opportunity",
        "Content-to-Pipeline Rate",
        "Channel Attribution",
        "Lead Quality Score",
      ]}
    />
  );
}
