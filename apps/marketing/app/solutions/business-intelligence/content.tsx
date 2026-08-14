"use client";

import { ExecutiveDashboardLayout } from "../_shared/ExecutiveDashboardLayout";

export function BusinessIntelligenceContent() {
  return (
    <ExecutiveDashboardLayout
      role="Business Intelligence"
      headline="Unified analytics across every system."
      subheadline="See the real numbers, not the spreadsheet approximations. One source of truth for every metric."
      ctaLabel="See the BI view →"
      accentColor="rgba(59,130,246,0.5)"
      beforeAfter={[
        {
          label: "Data consolidation",
          before:
            "Data lives in 12 different systems. BI team spends weeks building ETL pipelines. Numbers still don't match.",
          after:
            "Automatic data normalization across all systems. One canonical data model. Numbers always match.",
        },
        {
          label: "Report generation",
          before:
            "Analyst builds report in Tableau. By the time it's ready, the data is stale. Leadership makes decisions on old numbers.",
          after:
            "Live dashboards with real-time data. No waiting for ETL. No stale reports. Decisions based on what's happening now.",
        },
        {
          label: "Cross-functional analysis",
          before:
            "Sales data in Salesforce. Product data in Amplitude. Support data in Zendesk. Connecting them takes weeks.",
          after:
            "Cross-functional analysis in minutes. See how support tickets correlate with churn, how product usage drives expansion.",
        },
      ]}
      dashboardCards={[
        {
          title: "Unified Data Model",
          desc: "One canonical data model across all systems. No more reconciling different definitions of 'revenue' or 'active user'.",
        },
        {
          title: "Real-Time Dashboards",
          desc: "Live dashboards that update as data flows in. No ETL delays, no stale reports.",
        },
        {
          title: "Cross-System Correlations",
          desc: "AI discovers correlations across systems that humans miss. See how support tickets predict churn, how usage predicts expansion.",
        },
        {
          title: "Anomaly Detection",
          desc: "AI monitors every metric for anomalies. Get alerted when something moves outside normal range.",
        },
        {
          title: "Self-Service Analytics",
          desc: "Business users can explore data without waiting for analyst support. AI-generated insights on demand.",
        },
        {
          title: "Data Quality Monitoring",
          desc: "Automatic data quality scoring across all sources. Know when data is unreliable before it affects decisions.",
        },
      ]}
      deepDives={[
        {
          title: "From ETL to real-time",
          desc: "Replace batch ETL with streaming normalization. Data is queryable within seconds of arriving.",
        },
        {
          title: "Cross-functional intelligence",
          desc: "See how sales, product, support, and finance data connect. Discover the correlations that drive growth.",
        },
        {
          title: "Governed self-service",
          desc: "Business users explore data freely within governance boundaries. Every query logged, every insight auditable.",
        },
      ]}
      governance="Every data access logged. Query patterns monitored. Full audit trail for compliance and data governance."
      connectors={[
        "Salesforce",
        "HubSpot",
        "Amplitude",
        "Mixpanel",
        "Zendesk",
        "Intercom",
        "Stripe",
        "Snowflake",
      ]}
      metrics={[
        "Data Freshness",
        "Query Performance",
        "Data Quality Score",
        "Cross-System Coverage",
        "Self-Service Adoption",
      ]}
      outcomes={[
        { stat: "90%", label: "Faster Reporting" },
        { stat: "100%", label: "Data Accuracy" },
        { stat: "5×", label: "Analyst Productivity" },
        { stat: "100%", label: "Audit Compliance" },
      ]}
    />
  );
}
