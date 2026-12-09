import React, { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Filter,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { CustomerShell } from "./_shared/CustomerShell";
import { StatusPill, type SpinePillTone } from "./_shared/SpineBrand";

const READINESS_STEPS: Array<{
  id: number;
  title: string;
  detail: string;
  state: string;
  tone: SpinePillTone;
  timestamp: string;
  actionLabel?: string;
  isFirstUnmet?: boolean;
}> = [
  {
    id: 1,
    title: "Auth verified",
    detail:
      "One Auth OIDC session verified for acme/rev-ops/prod with Tenant Admin scope.",
    state: "Verified",
    tone: "verified",
    timestamp: "Observed 14m ago",
  },
  {
    id: 2,
    title: "Provider connected",
    detail:
      "Salesforce (sf-prod-revops) and Stripe (stripe-billing-01) authorized with verified readback.",
    state: "Verified",
    tone: "verified",
    timestamp: "Observed 9m ago",
  },
  {
    id: 3,
    title: "Capability bound",
    detail:
      "HubSpot MCP toolset installed in Org Pool, but workspace execution binding has not been authorized yet.",
    state: "Action Required",
    tone: "partial",
    timestamp: "Not observed",
    actionLabel: "Bind in Capability Fabric",
    isFirstUnmet: true,
  },
  {
    id: 4,
    title: "Context Bundle fresh",
    detail:
      "Awaiting verified binding before assembling rev-483 scoped Context Bundle for Twin.",
    state: "Blocked on Step 3",
    tone: "not-configured",
    timestamp: "Not observed",
    actionLabel: "Inspect Context Bundles",
  },
  {
    id: 5,
    title: "First governed execution reconciled",
    detail:
      "Requires Proposal (planHash) -> Human Approval -> Hermes Readback -> Fortress Audit.",
    state: "Not Executed",
    tone: "not-configured",
    timestamp: "Not observed",
    actionLabel: "Open Approvals",
  },
];

type EventCategory = "All" | "Approvals" | "Syncs" | "Executions";

const WORKSPACE_EVENTS: Array<{
  id: string;
  category: Exclude<EventCategory, "All">;
  actor: string;
  action: string;
  outcome: string;
  tone: SpinePillTone;
  corrId: string;
  time: string;
}> = [
  {
    id: "1",
    category: "Syncs",
    actor: "Integration Manager",
    action: "Salesforce account & contact delta sync to Spine Fabric",
    outcome: "Verified Readback",
    tone: "verified",
    corrId: "corr_9f21a8e4-7b12",
    time: "2m ago",
  },
  {
    id: "2",
    category: "Approvals",
    actor: "Priya Nair (Tenant Admin)",
    action: "Reviewed Plan Freeze diff for Prod Config v2.5.0 (plan:8f2a9c41)",
    outcome: "Approval Awaiting",
    tone: "partial",
    corrId: "corr_8c10d4f9-2a04",
    time: "12m ago",
  },
  {
    id: "3",
    category: "Executions",
    actor: "Hermes Worker",
    action: "Dispatched Stripe subscription renewal update (hermes:904b2a)",
    outcome: "Verifying Readback",
    tone: "contract",
    corrId: "corr_6b44e2c1-9d88",
    time: "18m ago",
  },
  {
    id: "4",
    category: "Syncs",
    actor: "Integration Manager",
    action: "Zendesk staging OAuth scope verification check",
    outcome: "Denied · Missing Scope",
    tone: "unavailable",
    corrId: "corr_5a88e3f0-1c31",
    time: "24m ago",
  },
  {
    id: "5",
    category: "Executions",
    actor: "Fortress Audit",
    action: "Sealed reconciliation receipt for Salesforce renewal note",
    outcome: "Reconciled",
    tone: "verified",
    corrId: "corr_3e19b7a2-4f60",
    time: "41m ago",
  },
];

export function ActivityReadiness() {
  const [activeTab, setActiveTab] = useState<
    "checklist" | "decisions" | "outcomes"
  >("checklist");
  const [filter, setFilter] = useState<EventCategory>("All");

  const filteredEvents =
    filter === "All"
      ? WORKSPACE_EVENTS
      : WORKSPACE_EVENTS.filter((e) => e.category === filter);

  return (
    <CustomerShell
      activeNav="activity-readiness"
      activeTopTab="platform"
      verificationLevel="OBSERVED"
    >
      <div className="p-5 space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-[20px] font-bold tracking-tight text-[#0F172A]">
                Activity &amp; Readiness
              </h1>
              <StatusPill tone="partial">2 of 5 verified</StatusPill>
            </div>
            <p className="text-[12px] text-[#64748B] mt-0.5">
              Workspace readiness, your decisions, and execution outcomes.
              Unobserved checks are never marked complete.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-[11px] text-[#64748B] spine-mono">
              src: readiness-evaluator · 4m ago
            </span>
          </div>
        </div>

        {/* Sub-Tabs */}
        <div className="border-b border-[#E2E8F0] flex items-center gap-5">
          {[
            { id: "checklist", label: "Readiness Checklist", count: "2/5" },
            { id: "decisions", label: "My Decisions", count: "4" },
            { id: "outcomes", label: "Execution Outcomes", count: "12" },
          ].map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() =>
                  setActiveTab(t.id as "checklist" | "decisions" | "outcomes")
                }
                className={`pb-2.5 text-[12px] font-semibold border-b-2 transition-colors inline-flex items-center gap-1.5 ${
                  active
                    ? "border-[#4F46E5] text-[#4F46E5]"
                    : "border-transparent text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                <span>{t.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10px] spine-mono ${
                    active
                      ? "bg-[#EEF2FF] text-[#4F46E5]"
                      : "bg-[#F1F5F9] text-[#64748B]"
                  }`}
                >
                  {t.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Tab Content */}
        {activeTab === "checklist" && (
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
            <div className="flex items-center justify-between mb-3.5">
              <div>
                <h2 className="text-[13px] font-semibold text-[#0F172A]">
                  Workspace Readiness Progression
                </h2>
                <p className="text-[11px] text-[#64748B]">
                  First unmet requirement is highlighted below with its scoped
                  remediation path.
                </p>
              </div>
              <StatusPill tone="contract" mono>
                GOVERNED FLOW
              </StatusPill>
            </div>

            {/* Vertical 5-Step Tracker */}
            <div className="space-y-2.5">
              {READINESS_STEPS.map((step, idx) => (
                <div
                  key={step.id}
                  className={`rounded-xl border p-3.5 flex items-start justify-between gap-4 transition-colors ${
                    step.isFirstUnmet
                      ? "border-[#FDE68A] bg-[#FFFBEB]/60"
                      : "border-[#E2E8F0] bg-[#F8FAFC]/60"
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    {/* Step Indicator */}
                    <div className="flex flex-col items-center">
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-semibold spine-mono shrink-0 ${
                          step.tone === "verified"
                            ? "bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0]"
                            : step.isFirstUnmet
                              ? "bg-[#FFFBEB] text-[#D97706] border border-[#FDE68A]"
                              : "bg-[#F1F5F9] text-[#64748B] border border-[#E2E8F0]"
                        }`}
                      >
                        {step.tone === "verified" ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : step.isFirstUnmet ? (
                          <AlertTriangle className="h-3.5 w-3.5" />
                        ) : (
                          idx + 1
                        )}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[13px] font-semibold text-[#0F172A]">
                          {step.id}. {step.title}
                        </span>
                        <StatusPill tone={step.tone}>{step.state}</StatusPill>
                        {step.isFirstUnmet && (
                          <span className="text-[10px] font-semibold text-[#D97706] uppercase tracking-wider">
                            Next required gate
                          </span>
                        )}
                      </div>
                      <p className="text-[12px] text-[#475569] mt-1 leading-snug">
                        {step.detail}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <span className="inline-flex items-center gap-1 text-[10px] text-[#64748B] spine-mono">
                      <Clock className="h-3 w-3" />
                      {step.timestamp}
                    </span>
                    {step.actionLabel && (
                      <button
                        type="button"
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                          step.isFirstUnmet
                            ? "bg-[#4F46E5] text-white hover:bg-[#4338CA]"
                            : "border border-[#E2E8F0] bg-white text-[#334155] hover:bg-[#F8FAFC]"
                        }`}
                      >
                        <span>{step.actionLabel}</span>
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "decisions" && (
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 flex items-center justify-between">
            <div className="flex items-start gap-3">
              <ShieldCheck className="h-5 w-5 text-[#4F46E5] mt-0.5" />
              <div>
                <h3 className="text-[13px] font-semibold text-[#0F172A]">
                  Your Pending &amp; Completed Decisions
                </h3>
                <p className="text-[12px] text-[#64748B] mt-0.5">
                  1 overdue HubSpot bulk write proposal and 1 Plan Freeze
                  promotion require your explicit approval with planHash check.
                </p>
              </div>
            </div>
            <StatusPill tone="partial">2 awaiting sign-off</StatusPill>
          </div>
        )}

        {activeTab === "outcomes" && (
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 flex items-center justify-between">
            <div className="flex items-start gap-3">
              <Sparkles className="h-5 w-5 text-[#059669] mt-0.5" />
              <div>
                <h3 className="text-[13px] font-semibold text-[#0F172A]">
                  Hermes Execution &amp; Readback Outcomes
                </h3>
                <p className="text-[12px] text-[#64748B] mt-0.5">
                  11 reconciled outcomes with Fortress Audit seals; 1 active
                  dispatch awaiting independent Stripe readback.
                </p>
              </div>
            </div>
            <StatusPill tone="verified">91.7% reconciled</StatusPill>
          </div>
        )}

        {/* Filterable Workspace Events Timeline */}
        <div className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E2E8F0] flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Filter className="h-3.5 w-3.5 text-[#64748B]" />
              <h2 className="text-[13px] font-semibold text-[#0F172A]">
                Workspace Event Timeline
              </h2>
              <span className="text-[11px] text-[#64748B]">
                ({filteredEvents.length} sample events)
              </span>
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-1.5">
              {(["All", "Approvals", "Syncs", "Executions"] as const).map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFilter(cat)}
                    className={`rounded-full px-3 py-1 text-[11px] font-medium transition-colors ${
                      filter === cat
                        ? "bg-[#4F46E5] text-white"
                        : "bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]"
                    }`}
                  >
                    {cat}
                  </button>
                )
              )}
            </div>
          </div>

          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                <th className="px-4 py-2">Actor</th>
                <th className="px-4 py-2">Action</th>
                <th className="px-4 py-2">Outcome</th>
                <th className="px-4 py-2">X-Correlation-Id</th>
                <th className="px-4 py-2 text-right">Observed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9] text-[12px]">
              {filteredEvents.map((ev) => (
                <tr key={ev.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-4 py-2.5 font-medium text-[#0F172A] whitespace-nowrap">
                    {ev.actor}
                  </td>
                  <td className="px-4 py-2.5 text-[#334155]">{ev.action}</td>
                  <td className="px-4 py-2.5 whitespace-nowrap">
                    <StatusPill tone={ev.tone}>{ev.outcome}</StatusPill>
                  </td>
                  <td className="px-4 py-2.5 text-[#64748B] spine-mono text-[11px] whitespace-nowrap">
                    {ev.corrId}
                  </td>
                  <td className="px-4 py-2.5 text-right text-[#64748B] spine-mono text-[11px] whitespace-nowrap">
                    {ev.time}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </CustomerShell>
  );
}
