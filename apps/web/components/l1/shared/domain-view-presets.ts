/**
 * Domain View Presets — Domain-anchored presets for L1 operational views.
 *
 * Provides realistic KPI pill metrics, attention items, and initial records
 * tailored to each domain and view, eliminating stale generic mock data.
 */

import type { OperationalKPI, OperationalRecord } from "./editable-domain-view";

export interface ViewPreset {
  viewTitle: string;
  viewDescription: string;
  kpis: OperationalKPI[];
  initialRecords: OperationalRecord[];
  heroRecord?: OperationalRecord;
}

const DOMAIN_NAMES: Record<string, string> = {
  finance: "Finance & Billing",
  procurement: "Procurement & Sourcing",
  salesops: "Sales Operations",
  "it-admin": "IT & Systems Administration",
  "product-engineering": "Product & Engineering",
  service: "Customer Service & Support",
  revops: "Revenue Operations",
  marketing: "Marketing & Demand",
  bizops: "Business Operations & Strategy",
  "account-success": "Account & Customer Success",
  personal: "Personal Workspace",
};

/**
 * Capitalizes and formats view ID slug to readable title.
 */
export function formatViewSlug(slug: string): string {
  return slug
    .replace(/-view$/, "")
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

/**
 * Returns a robust, domain-anchored operational view preset.
 */
export function getDomainViewPreset(domainId: string, rawViewId: string): ViewPreset {
  const viewId = rawViewId.replace(/-view$/, "");
  const domainLabel = DOMAIN_NAMES[domainId] || formatViewSlug(domainId);
  const viewTitle = formatViewSlug(viewId);

  // Domain-specific tailored presets
  if (domainId === "finance") {
    if (viewId === "invoices" || viewId === "invoice-approvals") {
      return {
        viewTitle: viewId === "invoice-approvals" ? "Invoice Approvals" : "Invoices",
        viewDescription: "Monitor incoming bills, outgoing client billings, and approval thresholds.",
        kpis: [
          { id: "kpi-1", label: "Outstanding Invoices", value: "£42,850", subtext: "12 pending", trend: "up", trendValue: "+8%", highlight: true },
          { id: "kpi-2", label: "Awaiting Approval", value: "4 invoices", subtext: "Over £5k threshold", trend: "neutral", trendValue: "Action req." },
          { id: "kpi-3", label: "Paid This Month", value: "£184,200", subtext: "98.2% on time", trend: "up", trendValue: "+14%" },
          { id: "kpi-4", label: "Avg Cycle Time", value: "2.4 days", subtext: "BFF reconciled", trend: "up", trendValue: "-0.8d" },
        ],
        heroRecord: {
          id: "INV-2026-089",
          title: "Cloud Infrastructure Annual Commitment Invoice",
          status: "Needs your review",
          owner: "Finance Ops",
          date: "2026-10-25",
          category: "Vendor Billing",
          amount: "£14,500",
          priority: "high",
          summary: "Annual reservation invoice from Cloudflare. Verification against allocated departmental budget complete.",
        },
        initialRecords: [
          { id: "INV-2026-089", title: "Cloud Infrastructure Annual Commitment", status: "Needs your review", owner: "Finance Ops", date: "2026-10-25", amount: "£14,500", category: "Infrastructure" },
          { id: "INV-2026-088", title: "Enterprise Pilot Customer Zero Tier", status: "Approved", owner: "Nirmal", date: "2026-10-28", amount: "£8,000", category: "Customer Receivable" },
          { id: "INV-2026-087", title: "Security Pen Testing Engagement Q3", status: "In progress", owner: "Sarah J.", date: "2026-11-02", amount: "£6,200", category: "Compliance" },
          { id: "INV-2026-086", title: "Descope Auth Identity Consumption", status: "Executed", owner: "Auto-Billing", date: "2026-10-10", amount: "£1,420", category: "SaaS Ops" },
          { id: "INV-2026-085", title: "Legal Advisory SOW Review Phase 2", status: "Needs your review", owner: "Legal Counsel", date: "2026-11-05", amount: "£4,800", category: "Professional Services" },
        ],
      };
    }

    if (viewId === "banking" || viewId === "revenue") {
      return {
        viewTitle: viewTitle,
        viewDescription: `Real-time governed treasury and cash flow posture for ${domainLabel}.`,
        kpis: [
          { id: "kpi-1", label: "Operating Balance", value: "£324,190", subtext: "3 accounts", trend: "up", trendValue: "+4.2%", highlight: true },
          { id: "kpi-2", label: "Monthly Burn", value: "£38,400", subtext: "Runway: 28 mo", trend: "neutral", trendValue: "Controlled" },
          { id: "kpi-3", label: "ARR Current", value: "£480,000", subtext: "Paced for £1M", trend: "up", trendValue: "+18%" },
          { id: "kpi-4", label: "Reconciliation", value: "100%", subtext: "Zero ledger drift", trend: "up", trendValue: "Verified" },
        ],
        heroRecord: {
          id: "TR-2026-012",
          title: "Operating Reserve Rebalance to High-Yield Account",
          status: "Needs your review",
          owner: "Founder Ops",
          date: "2026-10-30",
          category: "Treasury",
          amount: "£100,000",
          priority: "medium",
          summary: "Treasury sweep proposal to move surplus operational buffer to high-yield reserve earning 4.8%.",
        },
        initialRecords: [
          { id: "TR-2026-012", title: "Operating Reserve Rebalance", status: "Needs your review", owner: "Founder Ops", date: "2026-10-30", amount: "£100,000", category: "Treasury" },
          { id: "TR-2026-011", title: "Customer Inbound Wire — Pilot Alpha", status: "Executed", owner: "Automated", date: "2026-10-12", amount: "£24,000", category: "Inbound Wire" },
          { id: "TR-2026-010", title: "Payroll Batch Settlement Oct 2026", status: "Approved", owner: "HR & Payroll", date: "2026-10-28", amount: "£28,500", category: "Payroll" },
          { id: "TR-2026-009", title: "SaaS Tooling Consolidation Savings", status: "In progress", owner: "Finance Ops", date: "2026-11-10", amount: "£3,200/mo", category: "Optimization" },
        ],
      };
    }
  }

  if (domainId === "product-engineering") {
    if (viewId === "releases" || viewId === "deployments") {
      return {
        viewTitle: viewTitle,
        viewDescription: "Deployment verification gates, canary promotions, and version audit trails.",
        kpis: [
          { id: "kpi-1", label: "Active Release Train", value: "v2.5.0-rc", subtext: "Sidecar green", trend: "up", trendValue: "Ready", highlight: true },
          { id: "kpi-2", label: "Pending Approvals", value: "2 sign-offs", subtext: "Security & QA", trend: "neutral", trendValue: "Action req." },
          { id: "kpi-3", label: "Rollback Rate", value: "0.0%", subtext: "Last 40 deploys", trend: "up", trendValue: "100% stable" },
          { id: "kpi-4", label: "Build Cycle", value: "1m 35s", subtext: "Chunk sidecar", trend: "up", trendValue: "-12s" },
        ],
        heroRecord: {
          id: "REL-2026-05",
          title: "Production Cutover: Workbench Design Parity & UI Bakery Engine",
          status: "Needs your review",
          owner: "Nirmal",
          date: "2026-10-20",
          category: "Core Workbench",
          priority: "critical",
          summary: "Promoting PR #459 with full design system tokens, editable UI Bakery interactions, and outbox sync.",
        },
        initialRecords: [
          { id: "REL-2026-05", title: "Production Cutover: Workbench Parity", status: "Needs your review", owner: "Nirmal", date: "2026-10-20", category: "Frontend" },
          { id: "REL-2026-04", title: "Zero Deploy-on-Push Enforcement", status: "Approved", owner: "CI Gatekeeper", date: "2026-10-18", category: "Infra Guard" },
          { id: "REL-2026-03", title: "One Access Descope Token Exchange", status: "Executed", owner: "Auth Team", date: "2026-10-12", category: "Security" },
          { id: "REL-2026-02", title: "Neon Postgres 055 Full Migration", status: "Executed", owner: "DBA Team", date: "2026-10-05", category: "Spine Fabric" },
        ],
      };
    }
  }

  // Generic fallback with realistic domain-anchored context
  return {
    viewTitle: viewTitle,
    viewDescription: `Governed operational workspace and live queue for ${domainLabel} — ${viewTitle}.`,
    kpis: [
      { id: "kpi-1", label: `Total ${viewTitle}`, value: "28 items", subtext: "Spine tracked", trend: "up", trendValue: "+4", highlight: true },
      { id: "kpi-2", label: "Needs Review", value: "3 pending", subtext: "Action required", trend: "neutral", trendValue: "Priority" },
      { id: "kpi-3", label: "Execution Health", value: "96.4%", subtext: "SLA compliant", trend: "up", trendValue: "+2.1%" },
      { id: "kpi-4", label: "Avg Resolution", value: "1.8 days", subtext: "Continuity tied", trend: "up", trendValue: "-0.4d" },
    ],
    heroRecord: {
      id: `${viewId.slice(0, 3).toUpperCase()}-101`,
      title: `${viewTitle} Primary Coordination & Milestone Verification`,
      status: "Needs your review",
      owner: "Team Lead",
      date: "2026-10-31",
      category: viewTitle,
      priority: "high",
      summary: `Active ${viewTitle} record requiring review and progression in accordance with ${domainLabel} policies.`,
    },
    initialRecords: [
      { id: `${viewId.slice(0, 3).toUpperCase()}-101`, title: `${viewTitle} Milestone Verification`, status: "Needs your review", owner: "Team Lead", date: "2026-10-31", category: "Milestone" },
      { id: `${viewId.slice(0, 3).toUpperCase()}-102`, title: `Cross-functional Alignment Review`, status: "In progress", owner: "Sarah J.", date: "2026-11-04", category: "Strategy" },
      { id: `${viewId.slice(0, 3).toUpperCase()}-103`, title: `Compliance & Governance Audit Log`, status: "Approved", owner: "Alex K.", date: "2026-11-08", category: "Governance" },
      { id: `${viewId.slice(0, 3).toUpperCase()}-104`, title: `Operational Integration Cycle`, status: "Executed", owner: "Nirmal", date: "2026-10-15", category: "Platform" },
      { id: `${viewId.slice(0, 3).toUpperCase()}-105`, title: `Performance Baseline Assessment`, status: "Not started", owner: "Assigned Team", date: "2026-11-12", category: "Analysis" },
    ],
  };
}
