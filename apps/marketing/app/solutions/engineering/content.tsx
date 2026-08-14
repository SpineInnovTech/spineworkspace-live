"use client";

import { WorkflowTransformLayout } from "../_shared/WorkflowTransformLayout";

export function EngineeringContent() {
  return (
    <WorkflowTransformLayout
      role="Engineering Teams"
      headline="Ship faster with full context."
      subheadline="See dependencies, blockers, and deployment status across every system — without digging through Jira, GitHub, and Slack."
      accentColor="rgba(99,102,241,0.5)"
      ctaLabel="See the engineering view →"
      workflowSteps={[
        {
          title: "Sprint Planning",
          desc: "AI-prioritized backlog with dependency mapping. See which stories block which, and what's actually shippable.",
        },
        {
          title: "Incident Response",
          desc: "Cross-system incident correlation. See the blast radius, affected services, and recent changes in one view.",
        },
        {
          title: "Deployment Tracking",
          desc: "Real-time deployment status across services. See what shipped, what's pending, and what's blocked.",
        },
      ]}
      beforeAfter={[
        {
          label: "Sprint planning",
          before:
            "Jira board is a mess. Dependencies are implicit. You discover blockers mid-sprint.",
          after:
            "AI-mapped dependency graph. See what blocks what before you commit. Plan sprints with confidence.",
        },
        {
          label: "Incident response",
          before:
            "PagerDuty fires. You check Grafana, then Datadog, then Slack. 20 minutes to understand the blast radius.",
          after:
            "One incident view: affected services, recent deployments, related changes, and suggested rollback path.",
        },
        {
          label: "Cross-team coordination",
          before:
            "Platform team changes an API. Consumer teams find out when things break in production.",
          after:
            "Dependency graph with change impact analysis. See who's affected before you deploy.",
        },
      ]}
      capabilities={[
        {
          title: "Dependency Mapping",
          desc: "Visual service dependency graph with change impact analysis. Know what breaks before you ship.",
        },
        {
          title: "Incident Correlation",
          desc: "Cross-system incident analysis: logs, metrics, traces, and recent changes in one view.",
        },
        {
          title: "Deployment Intelligence",
          desc: "Track deployments across services with rollback recommendations and blast radius analysis.",
        },
      ]}
      governance="Every deployment logged. Change impact analysis before production. Full audit trail for compliance."
      connectors={[
        "GitHub",
        "Jira",
        "PagerDuty",
        "Datadog",
        "Grafana",
        "Slack",
        "Linear",
        "Vercel",
      ]}
      metrics={[
        "Deployment Frequency",
        "Lead Time for Changes",
        "Mean Time to Recovery",
        "Change Failure Rate",
        "Cycle Time",
      ]}
    />
  );
}
