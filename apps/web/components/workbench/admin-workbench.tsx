"use client";

/**
 * Admin Workbench — Organization Controls, Tenant Settings & Plan/Usage surface.
 *
 * Implements the Spine InnovLabs marketing design system tokens
 * (#0176D3, #032D60, #1BA784, #E8E8E9, rounded-xl) and UI Bakery-style
 * editable table, status pills, inline editing, and governance reviews.
 */

import { EditableDomainView } from "@/components/l1/shared/editable-domain-view";
import type { OperationalKPI, OperationalRecord } from "@/components/l1/shared/editable-domain-view";

const ADMIN_KPIS: OperationalKPI[] = [
  { id: "kpi-1", label: "Active Team Members", value: "24 seats", subtext: "8 available", trend: "up", trendValue: "Allocated", highlight: true },
  { id: "kpi-2", label: "Plan & Usage Posture", value: "£1,420 / mo", subtext: "Enterprise tier", trend: "neutral", trendValue: "Active" },
  { id: "kpi-3", label: "Security Policies", value: "100% compliant", subtext: "MFA & SSO enforced", trend: "up", trendValue: "Audited" },
  { id: "kpi-4", label: "Tenant Boundary", value: "Isolated", subtext: "R20 strict scoping", trend: "up", trendValue: "Guarded" },
];

const ADMIN_RECORDS: OperationalRecord[] = [
  {
    id: "ADM-101",
    title: "Organization Access Control Policy Review & Team Provisioning",
    status: "Needs your review",
    owner: "Primary Administrator",
    date: "2026-10-31",
    category: "Security Controls",
    priority: "critical",
    summary: "Review pending team member invitations and verify One Access role claims assignment.",
  },
  {
    id: "ADM-102",
    title: "Enterprise Plan Renewal & Dedicated Resource Quota Check",
    status: "In progress",
    owner: "Billing Admin",
    date: "2026-11-05",
    category: "Plan & Usage",
    amount: "£1,420/mo",
    priority: "high",
    summary: "Verification of Neon connection quotas and Cloudflare Workers KV usage allowances.",
  },
  {
    id: "ADM-103",
    title: "Audit Log Export & Regulatory Data Retention Protocol",
    status: "Approved",
    owner: "Compliance Officer",
    date: "2026-11-12",
    category: "Compliance",
    priority: "high",
    summary: "Configured scheduled backup exports to R2 secure archive bucket with immutable lock.",
  },
  {
    id: "ADM-104",
    title: "Domain SSO Configuration & Identity Federation Setup",
    status: "Executed",
    owner: "IT Admin",
    date: "2026-10-10",
    category: "Identity Federation",
    priority: "medium",
    summary: "SAML 2.0 / OIDC federation configured and verified through Descope provider.",
  },
];

export function AdminWorkbench() {
  return (
    <EditableDomainView
      domainId="it-admin"
      domainLabel="Administration"
      viewId="overview"
      viewTitle="Admin Workbench"
      viewDescription="Organization policy management, workspace administration, team member permissions, plan & usage controls."
      kpis={ADMIN_KPIS}
      initialRecords={ADMIN_RECORDS}
      heroRecord={ADMIN_RECORDS[0]}
    />
  );
}

export default AdminWorkbench;
