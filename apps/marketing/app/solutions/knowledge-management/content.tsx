"use client";

import { WorkflowTransformLayout } from "../_shared/WorkflowTransformLayout";

export function KnowledgeManagementContent() {
  return (
    <WorkflowTransformLayout
      role="Knowledge Management"
      headline="Institutional knowledge that compounds."
      subheadline="Capture, organize, and surface knowledge across every team — without the wiki that nobody updates."
      accentColor="rgba(34,197,94,0.5)"
      ctaLabel="See the knowledge view →"
      workflowSteps={[
        {
          title: "Capture",
          desc: "AI automatically captures decisions, context, and outcomes from every workflow. No manual documentation required.",
        },
        {
          title: "Organize",
          desc: "Knowledge is structured by domain, role, and relevance. Not by folder hierarchy that nobody follows.",
        },
        {
          title: "Surface",
          desc: "AI surfaces relevant knowledge when and where it's needed. Before you ask, the answer is already there.",
        },
      ]}
      beforeAfter={[
        {
          label: "Onboarding",
          before:
            "New hire joins. They get a wiki link with 200 pages. Most of it is outdated. They learn by asking people.",
          after:
            "AI-guided onboarding: relevant knowledge surfaced by role, department, and current tasks. Productive in days.",
        },
        {
          label: "Decision context",
          before:
            "Someone makes a decision. Six months later, nobody remembers why. Same debate happens again.",
          after:
            "Every decision captured with context, rationale, and outcome. Future decisions reference past ones automatically.",
        },
        {
          label: "Cross-team learning",
          before:
            "Sales team solves a problem. Support team hits the same problem next month. No knowledge transfer.",
          after:
            "AI surfaces relevant solutions across teams. What sales learned helps support. Knowledge compounds.",
        },
      ]}
      capabilities={[
        {
          title: "Auto-Capture",
          desc: "AI captures knowledge from meetings, decisions, and workflows without manual documentation.",
        },
        {
          title: "Contextual Surfacing",
          desc: "Knowledge appears when and where it's needed, based on role, task, and relevance.",
        },
        {
          title: "Knowledge Graph",
          desc: "Connected knowledge graph that shows relationships between concepts, decisions, and outcomes.",
        },
      ]}
      governance="Knowledge access logged. Sensitive knowledge restricted by role. Full audit trail for compliance."
      connectors={[
        "Confluence",
        "Notion",
        "Google Drive",
        "SharePoint",
        "Slack",
        "Teams",
        "GitHub",
        "Jira",
      ]}
      metrics={[
        "Knowledge Utilization",
        "Onboarding Time",
        "Decision Reuse Rate",
        "Cross-Team Learning",
        "Knowledge Freshness",
      ]}
    />
  );
}
