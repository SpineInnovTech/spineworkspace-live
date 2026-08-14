"use client";

import { ExecutiveDashboardLayout } from "../_shared/ExecutiveDashboardLayout";

export function BookOfRecordsContent() {
  return (
    <ExecutiveDashboardLayout
      role="Book of Records"
      headline="Every organizational memory in one governed system."
      subheadline="Episodes, Decisions, Commitments, Learnings, Facts — captured, connected, and audit-ready."
      ctaLabel="See the Book of Records →"
      accentColor="rgba(234,179,8,0.5)"
      beforeAfter={[
        {
          label: "Decision tracking",
          before:
            "Decisions happen in meetings, Slack threads, and email chains. Six months later, nobody remembers what was decided or why.",
          after:
            "Every decision captured with context, rationale, participants, and outcome. Searchable, auditable, connected.",
        },
        {
          label: "Commitment tracking",
          before:
            "People make commitments verbally. No system tracks them. Follow-through depends on individual memory.",
          after:
            "Commitments logged with owners, deadlines, and dependencies. AI surfaces overdue items and tracks completion.",
        },
        {
          label: "Institutional learning",
          before:
            "Same mistakes repeated across teams. Knowledge stays in people's heads, not in the organization.",
          after:
            "Learnings captured from every decision, project, and outcome. AI surfaces relevant past learnings before new decisions.",
        },
      ]}
      dashboardCards={[
        {
          title: "Decision Log",
          desc: "Every decision with context, rationale, participants, and outcome. Searchable and connected to related decisions.",
        },
        {
          title: "Commitment Tracker",
          desc: "All organizational commitments with owners, deadlines, and status. AI surfaces overdue items.",
        },
        {
          title: "Learning Repository",
          desc: "Lessons learned from every project, decision, and outcome. AI surfaces relevant learnings proactively.",
        },
        {
          title: "Fact Database",
          desc: "Verified organizational facts with sources, last-updated timestamps, and confidence scores.",
        },
        {
          title: "Episode Timeline",
          desc: "Chronological view of significant organizational events with context and connections.",
        },
        {
          title: "Audit Trail",
          desc: "Complete history of every record creation, modification, and access. Compliance-ready.",
        },
      ]}
      deepDives={[
        {
          title: "Governed memory",
          desc: "Every record has an owner, a verification status, and an audit trail. Trustworthy by design.",
        },
        {
          title: "Connected knowledge",
          desc: "Records link to related decisions, commitments, and learnings. Build organizational intelligence.",
        },
        {
          title: "AI-powered discovery",
          desc: "AI surfaces relevant records before decisions are made. Learn from the past without searching for it.",
        },
      ]}
      governance="Every record access logged. Modification requires authorization. Full audit trail for compliance."
      connectors={[
        "Slack",
        "Email",
        "Calendar",
        "Project Management",
        "Document Storage",
        "CRM",
        "HR Systems",
        "Compliance Tools",
      ]}
      metrics={[
        "Decision Capture Rate",
        "Commitment Completion",
        "Learning Reuse Rate",
        "Record Verification Score",
        "Audit Compliance",
      ]}
      outcomes={[
        { stat: "100%", label: "Decision Traceability" },
        { stat: "85%", label: "Commitment Completion" },
        { stat: "3×", label: "Learning Reuse" },
        { stat: "100%", label: "Audit Ready" },
      ]}
    />
  );
}
