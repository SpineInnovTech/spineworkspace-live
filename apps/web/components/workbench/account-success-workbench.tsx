"use client";

/**
 * Account Success Workbench — Customer Success & Relationship Retention surface.
 *
 * Implements the Spine InnovLabs marketing design system tokens
 * (#0176D3, #032D60, #1BA784, #E8E8E9, rounded-xl) and UI Bakery-style
 * editable table, status pills, inline editing, and health/renewal reviews.
 */

import { EditableDomainView } from "@/components/l1/shared/editable-domain-view";
import type { OperationalKPI, OperationalRecord } from "@/components/l1/shared/editable-domain-view";

const CS_KPIS: OperationalKPI[] = [
  { id: "kpi-1", label: "Gross Retention Rate", value: "98.2%", subtext: "Top quartile", trend: "up", trendValue: "+1.4%", highlight: true },
  { id: "kpi-2", label: "Net Revenue Retention", value: "124%", subtext: "Expansion strong", trend: "up", trendValue: "+6%" },
  { id: "kpi-3", label: "Accounts at Risk", value: "2 accounts", subtext: "Health < 60", trend: "neutral", trendValue: "Monitored" },
  { id: "kpi-4", label: "Upcoming Renewals", value: "£320,000", subtext: "Next 90 days", trend: "up", trendValue: "100% engaged" },
];

const CS_RECORDS: OperationalRecord[] = [
  {
    id: "CS-301",
    title: "Global Enterprise Annual Renewal & Multi-Year Expansion",
    status: "Needs your review",
    owner: "Lead CSM",
    date: "2026-11-20",
    category: "Renewal & Expansion",
    amount: "£180,000",
    priority: "critical",
    summary: "Strategic review of renewal contract with 2-year commit and Twin continuity add-on.",
  },
  {
    id: "CS-302",
    title: "Proactive Health Intervention — Usage Drop Signal",
    status: "In progress",
    owner: "Alex K.",
    date: "2026-10-28",
    category: "Risk Mitigation",
    priority: "high",
    summary: "Automated alert triggered 15% drop in weekly active queries. Executive sync scheduled.",
  },
  {
    id: "CS-303",
    title: "Quarterly Business Review: Customer Zero Milestones",
    status: "Approved",
    owner: "Nirmal",
    date: "2026-11-08",
    category: "QBR & Success Plan",
    priority: "high",
    summary: "Presentation of context assembly ROI metrics and speed-to-delivery gains.",
  },
  {
    id: "CS-304",
    title: "Stakeholder Onboarding & Executive Alignment",
    status: "Executed",
    owner: "Sarah J.",
    date: "2026-10-10",
    category: "Onboarding",
    priority: "medium",
    summary: "Successfully provisioned One Access claims and role-based workbench profiles for 40 users.",
  },
];

export function AccountSuccessWorkbench() {
  return (
    <EditableDomainView
      domainId="account-success"
      domainLabel="Customer Success"
      viewId="overview"
      viewTitle="Account Success Workbench"
      viewDescription="Customer lifecycle, account health scores, renewal operations, commitments, and relationship value."
      kpis={CS_KPIS}
      initialRecords={CS_RECORDS}
      heroRecord={CS_RECORDS[0]}
    />
  );
}

export default AccountSuccessWorkbench;
