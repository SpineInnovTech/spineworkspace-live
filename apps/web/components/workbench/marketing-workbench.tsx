"use client";

/**
 * Marketing Workbench — Marketing, Content & Demand Generation surface.
 *
 * Implements the Spine InnovLabs marketing design system tokens
 * (#0176D3, #032D60, #1BA784, #E8E8E9, rounded-xl) and UI Bakery-style
 * editable table, status pills, inline editing, and campaign proposals.
 */

import { EditableDomainView } from "@/components/l1/shared/editable-domain-view";
import type { OperationalKPI, OperationalRecord } from "@/components/l1/shared/editable-domain-view";

const MARKETING_KPIS: OperationalKPI[] = [
  { id: "kpi-1", label: "Monthly Qualified Leads", value: "348 MQLs", subtext: "+18% MoM", trend: "up", trendValue: "+18%", highlight: true },
  { id: "kpi-2", label: "Pipeline Generated", value: "£320,000", subtext: "From campaigns", trend: "up", trendValue: "+24%" },
  { id: "kpi-3", label: "Active Campaigns", value: "6 campaigns", subtext: "Email, Social, Ads", trend: "neutral", trendValue: "Active" },
  { id: "kpi-4", label: "Conversion Rate", value: "4.8%", subtext: "Website to demo", trend: "up", trendValue: "+0.6%" },
];

const MARKETING_RECORDS: OperationalRecord[] = [
  {
    id: "MKT-101",
    title: "Brand Repositioning Campaign: Governed Context Over Disjointed Tools",
    status: "Needs your review",
    owner: "Head of Marketing",
    date: "2026-11-01",
    category: "Brand Campaign",
    amount: "£15,000 budget",
    priority: "critical",
    summary: "Multi-channel announcement focusing on Spine InnovLabs vision and SpineWorkspace self-organizing capabilities.",
  },
  {
    id: "MKT-102",
    title: "Customer Zero Case Study & Technical Whitepaper",
    status: "In progress",
    owner: "Content Lead",
    date: "2026-11-10",
    category: "Technical Content",
    priority: "high",
    summary: "Deep-dive publication on achieving zero ledger drift and automated OODA decision workflows.",
  },
  {
    id: "MKT-103",
    title: "Q4 Developer Ecosystem & MCP Connector Drive",
    status: "Approved",
    owner: "Growth Lead",
    date: "2026-11-20",
    category: "Developer Marketing",
    amount: "£8,500 budget",
    priority: "high",
    summary: "Targeting engineering leaders with capability-first architecture and seamless Claude/Cursor integration.",
  },
  {
    id: "MKT-104",
    title: "Automated Lead Nurture Sequence Optimization",
    status: "Executed",
    owner: "Marketing Ops",
    date: "2026-10-12",
    category: "Lifecycle Marketing",
    priority: "medium",
    summary: "Refactored outbound cadence based on buyer intent signals logged in Spine context.",
  },
];

export function MarketingWorkbench() {
  return (
    <EditableDomainView
      domainId="marketing"
      domainLabel="Marketing & Demand"
      viewId="overview"
      viewTitle="Marketing Workbench"
      viewDescription="Demand generation, content marketing, campaign performance, conversion analytics, and account engagement."
      kpis={MARKETING_KPIS}
      initialRecords={MARKETING_RECORDS}
      heroRecord={MARKETING_RECORDS[0]}
    />
  );
}

export default MarketingWorkbench;
