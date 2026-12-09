import React, { useState } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  Database,
  Download,
  Plug,
  Plus,
  ShieldAlert,
  Sparkles,
  Clock,
  Shield,
} from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CustomerShell } from "./_shared/CustomerShell";
import { StatusPill, type SpinePillTone } from "./_shared/SpineBrand";

const TREND_DATA: Record<
  "24h" | "7d" | "30d",
  Array<{ label: string; runs: number; syncs: number; approvals: number }>
> = {
  "24h": [
    { label: "00:00", runs: 18, syncs: 42, approvals: 3 },
    { label: "04:00", runs: 14, syncs: 38, approvals: 2 },
    { label: "08:00", runs: 36, syncs: 64, approvals: 7 },
    { label: "12:00", runs: 54, syncs: 88, approvals: 11 },
    { label: "16:00", runs: 61, syncs: 92, approvals: 9 },
    { label: "20:00", runs: 43, syncs: 71, approvals: 6 },
  ],
  "7d": [
    { label: "Mon", runs: 210, syncs: 410, approvals: 24 },
    { label: "Tue", runs: 248, syncs: 465, approvals: 31 },
    { label: "Wed", runs: 295, syncs: 512, approvals: 28 },
    { label: "Thu", runs: 276, syncs: 488, approvals: 35 },
    { label: "Fri", runs: 318, syncs: 540, approvals: 29 },
    { label: "Sat", runs: 142, syncs: 320, approvals: 8 },
    { label: "Sun", runs: 164, syncs: 348, approvals: 11 },
  ],
  "30d": [
    { label: "Wk 1", runs: 1240, syncs: 2480, approvals: 112 },
    { label: "Wk 2", runs: 1410, syncs: 2790, approvals: 134 },
    { label: "Wk 3", runs: 1580, syncs: 3010, approvals: 149 },
    { label: "Wk 4", runs: 1690, syncs: 3240, approvals: 162 },
  ],
};

const AUTHORITY_MATRIX: Array<{
  owner: string;
  contract: string;
  state: string;
  tone: SpinePillTone;
}> = [
  { owner: "One Auth", contract: "auth.session.v1", state: "Verified", tone: "verified" },
  { owner: "Integration Mgr", contract: "connections.registry", state: "Verified", tone: "verified" },
  { owner: "Connector Catalog", contract: "marketplace.v1", state: "Synced", tone: "verified" },
  { owner: "Capability Fabric", contract: "mcp.pool.resolve", state: "Verified", tone: "verified" },
  { owner: "Config Manager", contract: "config.compiled", state: "Plan Freeze", tone: "partial" },
  { owner: "Spine Fabric", contract: "spine.entities.v1", state: "Verified", tone: "verified" },
  { owner: "Context Bundles", contract: "context.bundles", state: "Contract Req", tone: "contract" },
  { owner: "Files & Media", contract: "objects.inventory", state: "Contract Req", tone: "contract" },
  { owner: "Hermes Engine", contract: "hermes.readback", state: "Verified", tone: "verified" },
  { owner: "Fortress Audit", contract: "audit.traces.v1", state: "Verified", tone: "verified" },
  { owner: "Service Manager", contract: "ops.services.v1", state: "Observed", tone: "verified" },
  { owner: "R2 Object Store", contract: "cloudflare.r2", state: "Unavailable 403", tone: "unavailable" },
];

const INTEGRATION_HEALTH = [
  {
    name: "sf-prod-revops",
    provider: "Salesforce",
    env: "PROD",
    status: "Healthy",
    tone: "verified" as SpinePillTone,
    lastSync: "2m ago",
    readback: "99.8%",
  },
  {
    name: "stripe-billing-01",
    provider: "Stripe",
    env: "PROD",
    status: "Healthy",
    tone: "verified" as SpinePillTone,
    lastSync: "4m ago",
    readback: "100.0%",
  },
  {
    name: "hubspot-mktg-eu",
    provider: "HubSpot",
    env: "PROD",
    status: "Awaiting Readback",
    tone: "partial" as SpinePillTone,
    lastSync: "11m ago",
    readback: "94.2%",
  },
  {
    name: "zendesk-support",
    provider: "Zendesk",
    env: "STAGING",
    status: "Scope Missing",
    tone: "unavailable" as SpinePillTone,
    lastSync: "19m ago",
    readback: "Not observed",
  },
];

function OverviewRightRail() {
  return (
    <div className="flex flex-col gap-3.5 p-4">
      {/* Governance Queue */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-3.5">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-[12px] font-semibold text-[#0F172A]">
            Governance Queue
          </span>
          <StatusPill tone="partial" dot={false}>
            4 pending
          </StatusPill>
        </div>
        <div className="space-y-2">
          <div className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB]/70 p-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-[#0F172A]">
                HubSpot Bulk Write
              </span>
              <StatusPill tone="partial" dot={false}>
                1 overdue
              </StatusPill>
            </div>
            <div className="mt-1 flex items-center justify-between text-[10px] text-[#64748B] spine-mono">
              <span>plan:3c1d7e09</span>
              <span className="text-[#D97706]">Awaiting approval</span>
            </div>
          </div>
          <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-[#0F172A]">
                Prod Config v2.5.0
              </span>
              <StatusPill tone="contract" dot={false}>
                Plan Freeze
              </StatusPill>
            </div>
            <div className="mt-1 flex items-center justify-between text-[10px] text-[#64748B] spine-mono">
              <span>plan:8f2a9c41</span>
              <span>Readback ready</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent AI Runs */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-3.5">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-[12px] font-semibold text-[#0F172A]">
            Recent AI Runs
          </span>
          <span className="text-[10px] text-[#64748B] spine-mono">Twin · 24h</span>
        </div>
        <div className="space-y-2.5">
          {[
            {
              title: "Renewal Risk Brief · Q4",
              meta: "bundle:rev-482 · Reconciled",
              time: "3m ago",
              tone: "verified" as SpinePillTone,
            },
            {
              title: "Account Dedupe Proposal",
              meta: "plan:3c1d7e09 · Approval gated",
              time: "14m ago",
              tone: "partial" as SpinePillTone,
            },
            {
              title: "Support Escalation Triage",
              meta: "bundle:rev-479 · Read-only",
              time: "38m ago",
              tone: "verified" as SpinePillTone,
            },
          ].map((run) => (
            <div
              key={run.title}
              className="flex items-start justify-between gap-2 border-b border-[#F1F5F9] last:border-0 pb-2 last:pb-0"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="h-3 w-3 text-[#4F46E5] shrink-0" />
                  <span className="text-[11px] font-medium text-[#0F172A] truncate">
                    {run.title}
                  </span>
                </div>
                <div className="text-[10px] text-[#64748B] spine-mono mt-0.5 truncate">
                  {run.meta}
                </div>
              </div>
              <span className="text-[10px] text-[#64748B] shrink-0">
                {run.time}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Context Memory Snippets */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-3.5">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-[12px] font-semibold text-[#0F172A]">
            Context Memory Snippets
          </span>
          <StatusPill tone="verified" dot={false}>
            Fresh
          </StatusPill>
        </div>
        <div className="space-y-2">
          <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-2.5">
            <div className="text-[11px] font-medium text-[#0F172A]">
              spine.account · Northwind Health
            </div>
            <p className="text-[10px] text-[#64748B] mt-0.5 leading-snug">
              Contract renewal date updated from verified Salesforce sync
              (provenance: sf-prod-revops).
            </p>
            <div className="mt-1 text-[10px] text-[#059669] spine-mono">
              Synced 2m ago · canonical
            </div>
          </div>
          <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-2.5">
            <div className="text-[11px] font-medium text-[#0F172A]">
              Triage Queue · 3 candidates
            </div>
            <p className="text-[10px] text-[#64748B] mt-0.5 leading-snug">
              Agentic observations queued for governed promotion; canonical
              truth untouched.
            </p>
          </div>
        </div>
      </div>

      {/* Role & Authority Notice */}
      <div className="rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] p-3">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#312E81]">
          <Shield className="h-3.5 w-3.5 text-[#4F46E5]" />
          <span>Role &amp; Authority</span>
        </div>
        <p className="text-[10px] text-[#3730A3] mt-1 leading-relaxed">
          Tenant Admin · <span className="spine-mono">acme/rev-ops/prod</span>.
          Metrics shown are labeled sample observations.
        </p>
      </div>
    </div>
  );
}

export function PlatformOverview() {
  const [windowRange, setWindowRange] = useState<"24h" | "7d" | "30d">("24h");

  return (
    <CustomerShell
      activeNav="overview"
      activeTopTab="platform"
      verificationLevel="OBSERVED"
      rightRail={<OverviewRightRail />}
    >
      <div className="p-5 space-y-4">
        {/* Header Row */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-[20px] font-bold tracking-tight text-[#0F172A]">
                Platform Overview
              </h1>
              <StatusPill tone="verified">Observed · Sample Estate</StatusPill>
            </div>
            <p className="text-[12px] text-[#64748B] mt-0.5">
              Acme Corp · Revenue Ops · Production — observed connections,
              governed context, and execution posture.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-[12px] font-medium text-[#334155] hover:bg-[#F8FAFC]"
            >
              <Download className="h-3.5 w-3.5 text-[#64748B]" />
              <span>Export</span>
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-3.5 py-1.5 text-[12px] font-semibold text-white hover:bg-[#4338CA]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Connection</span>
            </button>
          </div>
        </div>

        {/* 4 KPI Cards */}
        <div className="grid grid-cols-4 gap-3.5">
          {/* Active Connections */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-medium text-[#64748B]">
                Active Connections
              </span>
              <Plug className="h-4 w-4 text-[#4F46E5]" />
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[24px] font-bold text-[#0F172A] spine-tabular">
                24
              </span>
              <StatusPill tone="verified">Healthy</StatusPill>
            </div>
            <div className="mt-2 flex items-center justify-between text-[10px] text-[#64748B] spine-mono">
              <span>src: integration-mgr</span>
              <span>window: live</span>
            </div>
          </div>

          {/* MCP Servers Online */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-medium text-[#64748B]">
                MCP Servers Online
              </span>
              <Cpu className="h-4 w-4 text-[#4F46E5]" />
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[24px] font-bold text-[#0F172A] spine-tabular">
                6
              </span>
              <span className="text-[11px] font-medium text-[#059669]">
                4 hosts connected
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between text-[10px] text-[#64748B] spine-mono">
              <span>src: mcp-registry</span>
              <span>curated: 15</span>
            </div>
          </div>

          {/* Canonical Context Governed */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-medium text-[#64748B]">
                Canonical Context Governed
              </span>
              <Database className="h-4 w-4 text-[#4F46E5]" />
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[24px] font-bold text-[#0F172A] spine-tabular">
                18.4k
              </span>
              <StatusPill tone="verified" dot={false}>
                Synced 2m ago
              </StatusPill>
            </div>
            <div className="mt-2 flex items-center justify-between text-[10px] text-[#64748B] spine-mono">
              <span>src: spine-fabric</span>
              <span>rev: 482</span>
            </div>
          </div>

          {/* Pending Governance Approvals */}
          <div className="rounded-xl border border-[#FDE68A] bg-white p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-medium text-[#64748B]">
                Pending Approvals
              </span>
              <ShieldAlert className="h-4 w-4 text-[#D97706]" />
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[24px] font-bold text-[#0F172A] spine-tabular">
                4
              </span>
              <StatusPill tone="partial">1 overdue</StatusPill>
            </div>
            <div className="mt-2 flex items-center justify-between text-[10px] text-[#64748B] spine-mono">
              <span>src: govern-queue</span>
              <span>window: 24h</span>
            </div>
          </div>
        </div>

        {/* Activity Trends Line Chart */}
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-[13px] font-semibold text-[#0F172A]">
                Activity Trends
              </h2>
              <p className="text-[11px] text-[#64748B]">
                Observed Runs, Verified Syncs, and Governed Approvals (sample
                telemetry · window: {windowRange})
              </p>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3 text-[11px] text-[#475569]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#4F46E5]" />
                  Runs
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#059669]" />
                  Syncs
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#D97706]" />
                  Approvals
                </span>
              </div>

              <div className="inline-flex rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-0.5">
                {(["24h", "7d", "30d"] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setWindowRange(r)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-medium spine-mono transition-colors ${
                      windowRange === r
                        ? "bg-white text-[#0F172A] shadow-xs"
                        : "text-[#64748B] hover:text-[#0F172A]"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="h-[175px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={TREND_DATA[windowRange]}
                margin={{ top: 6, right: 12, left: -18, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  axisLine={{ stroke: "#E2E8F0" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 10,
                    border: "1px solid #E2E8F0",
                    fontSize: 11,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="syncs"
                  stroke="#059669"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="runs"
                  stroke="#4F46E5"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="approvals"
                  stroke="#D97706"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Platform Authority & Contract Status Matrix (12 owners) */}
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-[13px] font-semibold text-[#0F172A]">
                Platform Authority &amp; Contract Status Matrix
              </h2>
              <p className="text-[11px] text-[#64748B]">
                12 authoritative capability owners · green requires observation,
                never declaration
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-[10px] text-[#64748B] spine-mono">
              <Clock className="h-3 w-3" />
              Observed 4m ago
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {AUTHORITY_MATRIX.map((item) => (
              <div
                key={item.owner}
                className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-2 flex flex-col justify-between gap-1.5"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-semibold text-[#0F172A] truncate">
                    {item.owner}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] text-[#64748B] spine-mono truncate">
                    {item.contract}
                  </span>
                  <StatusPill tone={item.tone} dot={false}>
                    {item.state}
                  </StatusPill>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Integration Health Summary Table */}
        <div className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E2E8F0] flex items-center justify-between">
            <div>
              <h2 className="text-[13px] font-semibold text-[#0F172A]">
                Integration Health Summary
              </h2>
              <p className="text-[11px] text-[#64748B]">
                Readback verification and sync telemetry across active
                connections
              </p>
            </div>
            <button
              type="button"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4F46E5] hover:underline"
            >
              <span>Open Integration Manager</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                <th className="px-4 py-2">Connection</th>
                <th className="px-4 py-2">Provider</th>
                <th className="px-4 py-2">Env</th>
                <th className="px-4 py-2">Status</th>
                <th className="px-4 py-2">Last Sync</th>
                <th className="px-4 py-2 text-right">Readback %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9] text-[12px]">
              {INTEGRATION_HEALTH.map((row) => (
                <tr key={row.name} className="hover:bg-[#F8FAFC]">
                  <td className="px-4 py-2.5 font-medium text-[#0F172A] spine-mono text-[11px]">
                    {row.name}
                  </td>
                  <td className="px-4 py-2.5 text-[#334155]">{row.provider}</td>
                  <td className="px-4 py-2.5">
                    <span className="rounded bg-[#F1F5F9] px-1.5 py-0.5 text-[10px] font-semibold text-[#475569] spine-mono">
                      {row.env}
                    </span>
                  </td>
                  <td className="px-4 py-2.5">
                    <StatusPill tone={row.tone}>{row.status}</StatusPill>
                  </td>
                  <td className="px-4 py-2.5 text-[#64748B] spine-mono text-[11px]">
                    {row.lastSync}
                  </td>
                  <td className="px-4 py-2.5 text-right font-medium spine-mono text-[11px] text-[#0F172A]">
                    {row.readback}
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
