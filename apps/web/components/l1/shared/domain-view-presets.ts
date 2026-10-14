/**
 * Domain View Presets — Domain-anchored presets for L1 operational views.
 *
 * Provides view metadata, column schemas, and truthful KPI templates
 * tailored to each domain and view.
 *
 * ZERO-FIXTURE CANON:
 * - Never returns hardcoded synthetic business data (no fake invoices, balances, or customers).
 * - Initial records are strictly empty ([]); live records must hydrate from Spine Context.
 * - KPI templates provide neutral metric definitions; values populate from projection summary.
 */

import type { OperationalKPI, OperationalRecord } from "./editable-domain-view";

export interface ViewPreset {
  viewTitle: string;
  viewDescription: string;
  entityType: string;
  kpis: OperationalKPI[];
  initialRecords: OperationalRecord[];
  heroRecord?: OperationalRecord;
  columns: { key: string; label: string; align?: "left" | "right" | "center" }[];
}

const DOMAIN_NAMES: Record<string, string> = {
  finance: "Finance & Billing",
  procurement: "Procurement & Sourcing",
  sales: "Sales & Revenue",
  salesops: "Sales Operations",
  "it-admin": "IT & Systems Administration",
  "product-engineering": "Product & Engineering",
  service: "Customer Service & Support",
  revops: "Revenue Operations",
  marketing: "Marketing & Demand",
  bizops: "Business Operations & Strategy",
  "account-success": "Account & Customer Success",
  personal: "Personal Workspace",
  legal: "Legal & Compliance",
  hr: "People & Talent",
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
 * Returns a domain-anchored operational view preset with schema definitions and zero fixtures.
 */
export function getDomainViewPreset(domainId: string, rawViewId: string): ViewPreset {
  const viewId = rawViewId.replace(/-view$/, "");
  const domainLabel = DOMAIN_NAMES[domainId] || formatViewSlug(domainId);
  const viewTitle = formatViewSlug(viewId);

  // 1. Finance Domain Views
  if (domainId === "finance") {
    if (viewId === "invoices" || viewId === "invoice-approvals") {
      return {
        viewTitle: viewId === "invoice-approvals" ? "Invoice Approvals" : "Invoices",
        viewDescription: "Monitor incoming bills, outgoing client billings, and approval thresholds.",
        entityType: "invoice",
        kpis: [
          { id: "kpi-1", label: "Outstanding Invoices", value: "—", subtext: "Awaiting projection", highlight: true },
          { id: "kpi-2", label: "Awaiting Approval", value: "—", subtext: "Awaiting projection" },
          { id: "kpi-3", label: "Paid This Month", value: "—", subtext: "Awaiting projection" },
          { id: "kpi-4", label: "Avg Cycle Time", value: "—", subtext: "Awaiting projection" },
        ],
        heroRecord: undefined,
        initialRecords: [],
        columns: [
          { key: "id", label: "Invoice ID", align: "left" },
          { key: "title", label: "Vendor / Account", align: "left" },
          { key: "status", label: "Status", align: "left" },
          { key: "amount", label: "Amount", align: "left" },
          { key: "date", label: "Due Date", align: "left" },
          { key: "owner", label: "Approver", align: "left" },
        ],
      };
    }

    if (viewId === "banking" || viewId === "revenue") {
      return {
        viewTitle: viewTitle,
        viewDescription: `Real-time governed treasury and cash flow posture for ${domainLabel}.`,
        entityType: "transaction",
        kpis: [
          { id: "kpi-1", label: "Operating Balance", value: "—", subtext: "Awaiting projection", highlight: true },
          { id: "kpi-2", label: "Monthly Burn", value: "—", subtext: "Awaiting projection" },
          { id: "kpi-3", label: "ARR Current", value: "—", subtext: "Awaiting projection" },
          { id: "kpi-4", label: "Reconciliation", value: "—", subtext: "Awaiting projection" },
        ],
        heroRecord: undefined,
        initialRecords: [],
        columns: [
          { key: "id", label: "Account / Ref", align: "left" },
          { key: "title", label: "Account Name / Flow", align: "left" },
          { key: "status", label: "Status", align: "left" },
          { key: "amount", label: "Amount", align: "left" },
          { key: "date", label: "Value Date", align: "left" },
          { key: "owner", label: "Custodian", align: "left" },
        ],
      };
    }
  }

  // 2. Product & Engineering
  if (domainId === "product-engineering") {
    if (viewId === "releases" || viewId === "deployments") {
      return {
        viewTitle: viewTitle,
        viewDescription: "Deployment verification gates, canary promotions, and version audit trails.",
        entityType: "deployment",
        kpis: [
          { id: "kpi-1", label: "Active Release Train", value: "—", subtext: "Awaiting projection", highlight: true },
          { id: "kpi-2", label: "Pending Approvals", value: "—", subtext: "Awaiting projection" },
          { id: "kpi-3", label: "Rollback Rate", value: "—", subtext: "Awaiting projection" },
          { id: "kpi-4", label: "Build Cycle", value: "—", subtext: "Awaiting projection" },
        ],
        heroRecord: undefined,
        initialRecords: [],
        columns: [
          { key: "id", label: "Release ID", align: "left" },
          { key: "title", label: "Version / Package", align: "left" },
          { key: "status", label: "Gate Status", align: "left" },
          { key: "owner", label: "Sign-off", align: "left" },
          { key: "date", label: "Deployment Date", align: "left" },
        ],
      };
    }
  }

  // 3. Sales / SalesOps
  if (domainId === "sales" || domainId === "salesops") {
    if (viewId === "deals" || viewId === "opportunities") {
      return {
        viewTitle: "Deals & Opportunities",
        viewDescription: "Sales pipeline, deal velocity, and commercial proposals.",
        entityType: "deal",
        kpis: [
          { id: "kpi-1", label: "Active Pipeline", value: "—", subtext: "Awaiting projection", highlight: true },
          { id: "kpi-2", label: "Win Rate", value: "—", subtext: "Awaiting projection" },
          { id: "kpi-3", label: "Open Deals", value: "—", subtext: "Awaiting projection" },
          { id: "kpi-4", label: "Avg Deal Size", value: "—", subtext: "Awaiting projection" },
        ],
        heroRecord: undefined,
        initialRecords: [],
        columns: [
          { key: "id", label: "Deal ID", align: "left" },
          { key: "title", label: "Opportunity Name", align: "left" },
          { key: "status", label: "Stage / Status", align: "left" },
          { key: "amount", label: "Deal Value", align: "left" },
          { key: "owner", label: "Owner", align: "left" },
          { key: "date", label: "Close Date", align: "left" },
        ],
      };
    }
  }

  // 4. Generic Canonical Domain Preset (Zero fixtures, truthful neutral KPI templates)
  return {
    viewTitle: viewTitle,
    viewDescription: `Governed operational workspace and live queue for ${domainLabel} — ${viewTitle}.`,
    entityType: viewId,
    kpis: [
      { id: "kpi-1", label: `Total ${viewTitle}`, value: "—", subtext: "Awaiting projection", highlight: true },
      { id: "kpi-2", label: "Needs Review", value: "—", subtext: "Awaiting projection" },
      { id: "kpi-3", label: "Attention Signals", value: "—", subtext: "Awaiting projection" },
      { id: "kpi-4", label: "Readiness State", value: "—", subtext: "Awaiting projection" },
    ],
    heroRecord: undefined,
    initialRecords: [],
    columns: [
      { key: "id", label: "ID", align: "left" },
      { key: "title", label: "Name / Title", align: "left" },
      { key: "status", label: "Status", align: "left" },
      { key: "owner", label: "Owner", align: "left" },
      { key: "date", label: "Due / Date", align: "left" },
    ],
  };
}
