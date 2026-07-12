import type { TwinInsight } from "../types";

export const seedTwinInsights: TwinInsight[] = [
  {
    id: "twin_1",
    kind: "risk",
    title: "Globex Corp renewal likely to slip",
    body: "Support sentiment, usage decline, and an overdue QBR together put renewal probability at 61%, down from 88% last month.",
    confidence: 0.82,
    createdAt: "2026-07-12T07:12:00Z",
    relatedWorkbenchItemId: "wb_1",
    suggestedActions: ["Draft renewal risk brief", "Schedule QBR this week", "Loop in account exec"],
  },
  {
    id: "twin_2",
    kind: "suggestion",
    title: "Initech shows expansion readiness",
    body: "Seat utilization and Slack engagement both crossed expansion thresholds used in your last 6 successful upsells.",
    confidence: 0.74,
    createdAt: "2026-07-12T06:42:00Z",
    relatedWorkbenchItemId: "wb_2",
    suggestedActions: ["Prepare expansion proposal", "Notify sales"],
  },
  {
    id: "twin_3",
    kind: "automation",
    title: "Auto-tagging rule ready to enable",
    body: "Zendesk tickets mentioning 'billing' could be auto-routed based on 94% historical tagging consistency.",
    confidence: 0.65,
    createdAt: "2026-07-11T21:00:00Z",
    suggestedActions: ["Review rule", "Request governance approval"],
  },
  {
    id: "twin_4",
    kind: "summary",
    title: "Weekly workbench digest",
    body: "6 open items, 2 urgent. Umbrella Corp escalation is closest to SLA breach.",
    confidence: 0.97,
    createdAt: "2026-07-12T05:00:00Z",
    suggestedActions: ["Open workbench"],
  },
];
