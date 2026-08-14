"use client";

import { DayInLifeLayout } from "../_shared/DayInLifeLayout";

export function TechnicalAccountSuccessContent() {
  return (
    <DayInLifeLayout
      role="Technical Account Success"
      headline="Proactive technical health monitoring."
      subheadline="See integration status, API usage, and technical risks before they become churn."
      accentColor="rgba(14,165,233,0.5)"
      ctaLabel="See the technical health view →"
      timeline={[
        {
          time: "Health check",
          action:
            "AI monitors integration health, API error rates, sync frequency, and data quality across all connected systems.",
        },
        {
          time: "Risk detection",
          action:
            "Technical risks flagged early: API deprecations, rate limit approaching, sync failures, data drift between systems.",
        },
        {
          time: "Proactive outreach",
          action:
            "AI suggests outreach when technical health degrades. Attach context: what's failing, impact, and recommended fix.",
        },
        {
          time: "Resolution tracking",
          action:
            "Track technical issues from detection to resolution. See resolution time, customer response, and health recovery.",
        },
      ]}
      beforeAfter={[
        {
          label: "Integration monitoring",
          before:
            "Customer's sync breaks. They notice before you do. By the time you investigate, they've already started evaluating competitors.",
          after:
            "AI monitors sync health 24/7. You see the degradation before the customer notices. Proactive outreach with a fix.",
        },
        {
          label: "API deprecation",
          before:
            "Vendor announces API sunset. You discover it when customers start seeing errors. Panic scrambling to migrate.",
          after:
            "AI tracks vendor API changelog. Deprecation flagged immediately. Migration plan generated with timeline and impact.",
        },
      ]}
      capabilities={[
        {
          title: "Integration Health Scoring",
          desc: "Real-time health scores for every integration: sync status, error rates, data quality, and latency.",
        },
        {
          title: "Technical Risk Detection",
          desc: "AI identifies emerging risks: API changes, rate limits, data drift, authentication failures.",
        },
        {
          title: "Proactive Alerting",
          desc: "Intelligent alerts that surface when action is needed, not when noise happens. Context-rich, actionable.",
        },
      ]}
      governance="Every health check logged. Risk assessments documented. Resolution actions tracked with full audit trail."
      connectors={[
        "API Monitoring",
        "Sync Health",
        "Error Tracking",
        "Rate Limit Monitoring",
        "Authentication Status",
        "Data Quality",
      ]}
      metrics={[
        "Integration Uptime",
        "Sync Success Rate",
        "API Error Rate",
        "Time to Resolution",
        "Customer Health Score",
      ]}
    />
  );
}
