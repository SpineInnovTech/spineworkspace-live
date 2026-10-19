"use client";

import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bot,
  Building2,
  CheckCircle2,
  Clock,
  Database,
  ExternalLink,
  FileText,
  History,
  Home,
  LayoutDashboard,
  MessagesSquare,
  Network,
  ShieldCheck,
  Sparkles,
  Table2,
  UserRound,
  Users,
  Workflow,
} from "lucide-react";

interface DomainWorkbenchPreviewProps {
  hostLabel: string;
}

interface DomainConfig {
  badge: string;
  roleName: string;
  department: string;
  kpis: { label: string; value: string; status: "good" | "warning" | "neutral" }[];
  workItems: {
    title: string;
    entity: string;
    source: string;
    state: string;
    time: string;
  }[];
  twinProposal: {
    title: string;
    subtitle: string;
    body: string;
    actionLabel: string;
    sourceProof: string;
  };
}

const DOMAIN_DATA: Record<string, DomainConfig> = {
  "account-success": {
    badge: "Account Success · Governed Projection",
    roleName: "Customer Success Lead",
    department: "Customer Success",
    kpis: [
      { label: "Account Health", value: "94 / 100", status: "good" },
      { label: "Renewals in 60d", value: "$420k ARR", status: "good" },
      { label: "Risk Signals", value: "1 Account Flagged", status: "warning" },
    ],
    workItems: [
      {
        title: "Acme Corp — Q4 Contract Renewal",
        entity: "Account: Acme Corporation (Enterprise)",
        source: "Salesforce CRM · Linked",
        state: "45 days to expiry",
        time: "Updated 12m ago",
      },
      {
        title: "Support Escalation #4029 Resolution",
        entity: "Ticket: API Rate Limit during billing cycle",
        source: "Zendesk · Verified",
        state: "Resolved & Closed",
        time: "Observed 1h ago",
      },
      {
        title: "Executive Sponsor Meeting Notes",
        entity: "Commitment: Deliver Multi-region SSO",
        source: "Google Meet · Recorded",
        state: "Decision Recorded",
        time: "Yesterday",
      },
    ],
    twinProposal: {
      title: "Spine Twin · Renewal Risk Mitigation",
      subtitle: "Prepared from CRM history + Zendesk tickets + recent contract clauses",
      body: "Draft renewal brief for Acme Corp. Relate recent resolution of escalation #4029 and confirm engineering delivery of SSO feature before pricing proposal.",
      actionLabel: "Approve Brief & Schedule Review",
      sourceProof: "3 authoritative sources linked · Human approval required",
    },
  },

  "technical-account-success": {
    badge: "Technical Account Success · Governed Projection",
    roleName: "Staff Solutions Architect",
    department: "Customer Engineering",
    kpis: [
      { label: "SLA Compliance", value: "99.98%", status: "good" },
      { label: "Active Escalations", value: "0 Critical", status: "good" },
      { label: "P1 Incident Bridge", value: "1 Linked Post-Mortem", status: "warning" },
    ],
    workItems: [
      {
        title: "INC-881: Webhook delivery latency spike",
        entity: "Infrastructure: Ingestion Queue US-East",
        source: "Datadog + PagerDuty",
        state: "Mitigated (P99 < 80ms)",
        time: "35m ago",
      },
      {
        title: "Enterprise Tenant Migration Plan",
        entity: "Deployment: Isolated Neon Store Branch",
        source: "GitHub Actions · Pipeline",
        state: "Staging Verified",
        time: "2h ago",
      },
      {
        title: "Customer Architecture Review: Globex",
        entity: "Architecture: Multi-Host MCP Routing",
        source: "Linear + Jira",
        state: "Pending Sign-off",
        time: "Today",
      },
    ],
    twinProposal: {
      title: "Spine Twin · Incident Bridge & SLA Receipt",
      subtitle: "Assembled from PagerDuty alert timeline + Datadog APM metrics + Slack thread",
      body: "Generate SLA compliance certificate and post-mortem summary for Globex VP Engineering. Attach verified latency graphs and code commit SHA.",
      actionLabel: "Approve Escalation Packet",
      sourceProof: "Signed receipt hash attached · Zero unverified claims",
    },
  },

  revenue: {
    badge: "Revenue & Lifecycle · Governed Projection",
    roleName: "Director of RevOps",
    department: "Revenue Operations",
    kpis: [
      { label: "Q4 Commit Pipeline", value: "$1.42M", status: "good" },
      { label: "Forecast Attainment", value: "112% Quota", status: "good" },
      { label: "Handoff Discrepancies", value: "2 Deals Flagged", status: "warning" },
    ],
    workItems: [
      {
        title: "Starlight Industries — Contract Signed",
        entity: "Opportunity: $180k ARR Expansion",
        source: "HubSpot + DocuSign",
        state: "Awaiting CSM Handoff",
        time: "20m ago",
      },
      {
        title: "Commission & Quota Reconciliation",
        entity: "RevOps Schedule: October Payouts",
        source: "Stripe + Salesforce",
        state: "Draft Table Ready",
        time: "3h ago",
      },
    ],
    twinProposal: {
      title: "Spine Twin · Lifecycle Handoff Bridge",
      subtitle: "Assembled from HubSpot deal stages + DocuSign contract terms",
      body: "Generate automated customer onboarding checklist with contracted commitments and assign dedicated Customer Success Manager in Spine Workspace.",
      actionLabel: "Approve Handoff & Assign Account",
      sourceProof: "Revenue context preserved · No CRM duplicate entry",
    },
  },

  "business-operations": {
    badge: "Business Operations · Governed Projection",
    roleName: "Head of Operations",
    department: "Business Operations",
    kpis: [
      { label: "Process Velocity", value: "1.8 Days", status: "good" },
      { label: "Sync Stream Health", value: "100% Up", status: "good" },
      { label: "Policy Exceptions", value: "1 Pending Approval", status: "warning" },
    ],
    workItems: [
      {
        title: "Multi-Tool Entity Synchronization",
        entity: "Pipeline: CRM ↔ Billing ↔ Support",
        source: "Hermes Runtime",
        state: "28,400 entities synced",
        time: "Active sync stream",
      },
      {
        title: "Vendor Agreement Scope Exception",
        entity: "Contract: Annual Cloud Infrastructure",
        source: "Ironclad + Jira",
        state: "Awaiting Dual Approval",
        time: "1h ago",
      },
    ],
    twinProposal: {
      title: "Spine Twin · Cross-System Reconciliation",
      subtitle: "Observed across billing invoices and task completion receipts",
      body: "Audit invoice discrepancy between NetSuite and AWS spend. Proposed adjustment prepared with linked usage logs for CFO sign-off.",
      actionLabel: "Submit for Dual Review",
      sourceProof: "Governed execution path · Traceable audit log",
    },
  },

  finance: {
    badge: "Finance & Billing · Governed Projection",
    roleName: "Finance Controller",
    department: "Finance & Billing",
    kpis: [
      { label: "Invoices to Approve", value: "$184k (8 items)", status: "warning" },
      { label: "Reconciliation Rate", value: "99.4%", status: "good" },
      { label: "Active Commitments", value: "14 Contracts", status: "good" },
    ],
    workItems: [
      {
        title: "PO #9042 Milestone Verification",
        entity: "Vendor: Enterprise Cloud Telemetry",
        source: "QuickBooks + Stripe",
        state: "Delivery Confirmed",
        time: "45m ago",
      },
    ],
    twinProposal: {
      title: "Spine Twin · Invoice Match & Obligation Check",
      subtitle: "Verified against contract delivery milestone and telemetry logs",
      body: "Match milestone completion certificate to vendor invoice #9042 and queue payment release behind Controller approval.",
      actionLabel: "Authorize Invoice Release",
      sourceProof: "Contract clause verified · Financial authority gated",
    },
  },
};

export function DomainWorkbenchPreview({ hostLabel }: DomainWorkbenchPreviewProps) {
  // Fall back to account-success data if the domain is not explicitly specialized
  const data = DOMAIN_DATA[hostLabel] ?? DOMAIN_DATA["account-success"];

  return (
    <div className="ws-workspace-preview" role="region" aria-label={`${data.roleName} Live Workbench Preview`}>
      {/* Window Chrome Header */}
      <div className="ws-preview-chrome">
        <div className="ws-preview-window-dots">
          <span />
          <span />
          <span />
        </div>
        <span className="font-mono text-xs uppercase tracking-wider text-[#002B64] font-semibold">
          Spine Workbench · {data.badge}
        </span>
        <span className="ws-preview-label font-mono text-xs text-[#0070DC]">
          QA Fixture · Governed Read
        </span>
      </div>

      {/* Main Workbench Body */}
      <div className="ws-workspace-preview-body">
        {/* Left Fixed Sidebar */}
        <aside className="ws-preview-sidebar" aria-label="Workbench Sidebar">
          <div className="ws-preview-brand-mark">
            <span />
          </div>
          <p>Common</p>
          <nav>
            <span><Home size={13} /> Home</span>
            <span><Table2 size={13} /> My Work</span>
            <span><MessagesSquare size={13} /> Comms</span>
            <span><UserRound size={13} /> Personal</span>
          </nav>

          <p className="mt-4">Work Projection</p>
          <nav>
            <span className="is-active">
              <LayoutDashboard size={13} /> {data.department}
            </span>
            <span><Database size={13} /> Accounts</span>
            <span><Activity size={13} /> Signals</span>
            <span><FileText size={13} /> Records</span>
          </nav>

          <p className="mt-4">Platform</p>
          <nav>
            <span><Network size={13} /> Ecosystem</span>
            <span><ShieldCheck size={13} /> Policy</span>
          </nav>
        </aside>

        {/* Right Main Workbench Stage */}
        <div className="ws-preview-main">
          {/* Header Context Bar */}
          <div className="ws-preview-context">
            <div>
              <span>Role Context · {data.roleName}</span>
              <h3>Live Operational Workbench</h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="ws-preview-scope">
                <Database size={11} className="inline mr-1" />
                Spine Fabric Connected
              </span>
              <span className="ws-preview-row-state">
                <ShieldCheck size={11} className="inline mr-1" />
                Governed
              </span>
            </div>
          </div>

          {/* KPI Pulse Cards */}
          <div className="ws-preview-pulse">
            {data.kpis.map((kpi) => (
              <div key={kpi.label} className={kpi.status === "warning" ? "border-amber-200 bg-amber-50/30" : ""}>
                <span>{kpi.label}</span>
                <strong className={kpi.status === "warning" ? "text-amber-700" : "text-[#002B64]"}>
                  {kpi.value}
                </strong>
              </div>
            ))}
          </div>

          {/* Work in Context Table */}
          <div className="ws-preview-work">
            <div className="ws-preview-work-head">
              <strong>Work in Context &amp; Source Provenance</strong>
              <span>Grounded in authoritative records</span>
            </div>

            {data.workItems.map((item) => (
              <div className="ws-preview-work-row" key={item.title}>
                <span className="ws-preview-row-icon">
                  <Database size={13} />
                </span>
                <div>
                  <strong>{item.title}</strong>
                  <span>{item.entity} · <em className="text-[#0070DC] not-italic">{item.source}</em></span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-semibold text-[#002B64] block">{item.state}</span>
                  <span className="text-[10px] text-gray-500">{item.time}</span>
                </div>
              </div>
            ))}

            {/* Governed Twin Action Proposal Card */}
            <div className="p-3 bg-gradient-to-r from-blue-50/60 to-indigo-50/40 border-t border-blue-100">
              <div className="flex items-start gap-2.5">
                <div className="w-6 h-6 rounded-md bg-[#0070DC] text-white flex items-center justify-center shrink-0 mt-0.5">
                  <Bot size={14} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-xs font-semibold text-[#002B64]">
                      {data.twinProposal.title}
                    </strong>
                    <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-[#0070DC]">
                      Awaiting Human Approval
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    {data.twinProposal.subtitle}
                  </p>
                  <p className="text-xs text-gray-700 mt-2 bg-white/80 p-2 rounded-md border border-blue-100 leading-relaxed">
                    {data.twinProposal.body}
                  </p>

                  <div className="mt-3 flex items-center justify-between gap-3">
                    <span className="text-[10px] text-gray-500 flex items-center gap-1">
                      <ShieldCheck size={12} className="text-green-600" />
                      {data.twinProposal.sourceProof}
                    </span>
                    <button
                      type="button"
                      className="px-3 py-1.5 rounded-md bg-[#0070DC] hover:bg-[#005bb5] text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-colors"
                    >
                      {data.twinProposal.actionLabel}
                      <ArrowRight size={12} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
