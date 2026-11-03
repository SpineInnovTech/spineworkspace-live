"use client";

import { useState } from "react";
import Link from "next/link";

const NAV = [
  { id: "overview", label: "Overview", icon: "◧", active: true },
  { id: "team", label: "Team", icon: "◐", count: "24" },
  { id: "workbenches", label: "Workbenches", icon: "⬔", count: "13" },
  { id: "connectors", label: "Connectors", icon: "◈", count: "8" },
  { id: "pipelines", label: "Pipelines", icon: "⇄", count: "47" },
  { id: "billing", label: "Billing", icon: "$", count: "$12.4k" },
  { id: "growth", label: "Growth", icon: "↗", count: "+23%" },
];

const KPIS = [
  { label: "MRR", value: "$12,420", change: "+12.3%", trend: "up", sub: "vs last month" },
  { label: "Active flow", value: "1.2M", change: "+8.1%", trend: "up", sub: "records / mo" },
  { label: "Team", value: "24", change: "+3", trend: "up", sub: "active members" },
  { label: "Workbenches", value: "13", change: "100%", trend: "up", sub: "all live" },
];

const TEAM = [
  { name: "Aarav Mehta", role: "Founder", avatar: "AM", status: "online", workbench: "Founder", lastActive: "now" },
  { name: "Priya Sharma", role: "Sales Lead", avatar: "PS", status: "online", workbench: "Sales", lastActive: "2m ago" },
  { name: "Rohan Gupta", role: "CS Manager", avatar: "RG", status: "away", workbench: "Customer Success", lastActive: "15m ago" },
  { name: "Ananya Patel", role: "Marketing", avatar: "AP", status: "online", workbench: "Marketing", lastActive: "now" },
  { name: "Vikram Singh", role: "Engineering", avatar: "VS", status: "offline", workbench: "Technology", lastActive: "1h ago" },
];

const ACTIVITY = [
  { user: "Priya Sharma", action: "closed deal", target: "Acme Corp — $45k", time: "2m ago", type: "deal" },
  { user: "Rohan Gupta", action: "resolved ticket", target: "#2847 — onboarding issue", time: "8m ago", type: "support" },
  { user: "Ananya Patel", action: "published campaign", target: "Q1 Launch — 12k reach", time: "15m ago", type: "marketing" },
  { user: "Aarav Mehta", action: "approved", target: "Budget Q1 — $120k", time: "22m ago", type: "finance" },
  { user: "Vikram Singh", action: "deployed", target: "Pipeline: Salesforce → Spine", time: "1h ago", type: "tech" },
];

const WORKBENCHES = [
  { name: "Sales", users: 6, flow: "420k", status: "healthy", ai: "Deal Risk, Forecast" },
  { name: "Customer Success", users: 4, flow: "280k", status: "healthy", ai: "Churn Predict, Health Score" },
  { name: "Support", users: 5, flow: "310k", status: "healthy", ai: "Auto-triage, Sentiment" },
  { name: "Marketing", users: 3, flow: "190k", status: "healthy", ai: "Content Gen, Attribution" },
  { name: "Founder", users: 1, flow: "85k", status: "healthy", ai: "Board Pack, Strategy" },
];

const PIPELINES = [
  { name: "Salesforce → Spine", flow: "420k records", status: "active", lastRun: "2m ago", health: 99 },
  { name: "Zendesk → Spine", flow: "310k events", status: "active", lastRun: "5m ago", health: 98 },
  { name: "Jira → Spine", flow: "180k records", status: "active", lastRun: "12m ago", health: 100 },
  { name: "Spine → Slack", flow: "45k actions", status: "active", lastRun: "1m ago", health: 99 },
];

export function AdminCommandCenter() {
  const [activeNav, setActiveNav] = useState("overview");
  const [message, setMessage] = useState("");

  return (
    <div className="flex min-h-screen bg-[#fafaf9] text-zinc-900">
      {/* Sidebar */}
      <div className="hidden w-[260px] shrink-0 flex-col border-r border-zinc-200 bg-zinc-950 lg:flex">
        <div className="flex h-[64px] items-center gap-3 border-b border-zinc-800 px-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-zinc-900">
            <span className="text-[13px] font-bold tracking-tight">S</span>
          </div>
          <div>
            <div className="text-[13px] font-semibold tracking-tight text-white">SpineWorkspace</div>
            <div className="text-[11px] text-zinc-500">Admin · Command Center</div>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-4">
          <div className="space-y-1">
            {NAV.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveNav(item.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  activeNav === item.id ? "bg-white text-zinc-900" : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
                }`}
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-zinc-800 text-xs">{item.icon}</span>
                <span className="flex-1 text-left">{item.label}</span>
                {item.count && (
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${activeNav === item.id ? "bg-zinc-900 text-white" : "bg-zinc-800 text-zinc-400"}`}>
                    {item.count}
                  </span>
                )}
              </button>
            ))}
          </div>
          <div className="mt-6 rounded-xl border border-zinc-800 bg-zinc-900 p-4">
            <div className="text-xs font-semibold text-white">Growth this month</div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-[22px] font-bold text-white">+23%</span>
              <span className="text-xs font-medium text-emerald-400">↗ vs last month</span>
            </div>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
              <div className="h-full w-[68%] rounded-full bg-emerald-500" />
            </div>
            <div className="mt-2 text-[11px] text-zinc-500">MRR $12.4k → $15.2k projected</div>
          </div>
          <div className="mt-6 space-y-2">
            <div className="px-3 text-[11px] font-semibold uppercase tracking-widest text-zinc-500">Quick actions</div>
            <button className="flex w-full items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-zinc-900 hover:bg-zinc-100">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-zinc-900 text-xs text-white">+</span>
              Invite teammate
            </button>
            <button className="flex w-full items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm font-medium text-zinc-300 hover:bg-zinc-800">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-zinc-800 text-xs">◈</span>
              Add connector
            </button>
          </div>
        </div>
        <div className="border-t border-zinc-800 p-3">
          <div className="flex items-center gap-3 rounded-xl bg-zinc-900 p-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-xs font-bold text-zinc-900">AM</div>
            <div className="flex-1">
              <div className="text-xs font-semibold text-white">Aarav Mehta</div>
              <div className="text-[11px] text-zinc-500">Founder · Admin</div>
            </div>
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
          </div>
        </div>
      </div>

      {/* Main */}
      <div className="flex flex-1 flex-col">
        {/* Top bar */}
        <div className="flex h-[64px] items-center justify-between gap-4 border-b border-zinc-200 bg-white px-6">
          <div className="flex items-center gap-3">
            <h1 className="text-[15px] font-semibold tracking-tight text-zinc-900">Command Center</h1>
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium text-zinc-600">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              All systems operational
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 md:flex">
              <span className="text-xs text-zinc-500">⌘K</span>
              <input placeholder="Search team, workbenches, pipelines…" className="w-[220px] bg-transparent text-xs outline-none placeholder:text-zinc-400" />
            </div>
            <button className="relative flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50">
              <span className="text-sm">◐</span>
              <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
            </button>
            <Link href="/estate" className="hidden sm:inline-flex items-center rounded-full border border-zinc-200 bg-white px-3.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50">
              Estate
            </Link>
            <Link href="/workspace/home" className="inline-flex items-center rounded-full bg-zinc-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800">
              Workspace →
            </Link>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto bg-[#fafaf9] p-6">
          {/* KPIs */}
          <div className="grid grid-cols-12 gap-3">
            {KPIS.map((kpi) => (
              <div key={kpi.label} className="col-span-12 sm:col-span-6 lg:col-span-3 rounded-[16px] border border-zinc-200 bg-white p-4">
                <div className="flex items-center justify-between">
                  <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500">{kpi.label}</div>
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${kpi.trend === "up" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>
                    {kpi.change}
                  </span>
                </div>
                <div className="mt-3 text-[24px] font-bold tracking-tight text-zinc-900">{kpi.value}</div>
                <div className="text-xs text-zinc-500">{kpi.sub}</div>
              </div>
            ))}
          </div>

          {/* Main grid */}
          <div className="mt-6 grid grid-cols-12 gap-6">
            {/* Left: 8 cols */}
            <div className="col-span-12 lg:col-span-8 space-y-6">
              {/* Revenue chart */}
              <div className="rounded-[16px] border border-zinc-200 bg-white p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold text-zinc-900">Revenue & Flow</div>
                    <div className="text-xs text-zinc-500">MRR and data flow over last 6 months</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="flex items-center gap-1.5 text-xs text-zinc-600">
                      <span className="h-2 w-2 rounded-full bg-zinc-900" /> MRR
                    </span>
                    <span className="flex items-center gap-1.5 text-xs text-zinc-600">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" /> Flow
                    </span>
                  </div>
                </div>
                <div className="mt-6 flex h-[160px] items-end gap-2">
                  {[
                    { m: "Aug", mrr: 32, flow: 45 },
                    { m: "Sep", mrr: 38, flow: 52 },
                    { m: "Oct", mrr: 45, flow: 61 },
                    { m: "Nov", mrr: 58, flow: 72 },
                    { m: "Dec", mrr: 72, flow: 85 },
                    { m: "Jan", mrr: 88, flow: 100 },
                  ].map((bar) => (
                    <div key={bar.m} className="flex flex-1 flex-col items-center gap-2">
                      <div className="flex w-full items-end justify-center gap-1">
                        <div className="w-full max-w-[32px] rounded-t-lg bg-zinc-900" style={{ height: `${bar.mrr}px` }} />
                        <div className="w-full max-w-[32px] rounded-t-lg bg-emerald-500" style={{ height: `${bar.flow}px` }} />
                      </div>
                      <span className="text-[11px] font-medium text-zinc-500">{bar.m}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex items-center justify-between rounded-xl bg-zinc-50 p-3 text-xs">
                  <span className="text-zinc-600">Jan: $12.4k MRR · 1.2M records · +23% growth</span>
                  <span className="font-semibold text-emerald-600">↗ On track for $15.2k</span>
                </div>
              </div>

              {/* Workbenches */}
              <div className="rounded-[16px] border border-zinc-200 bg-white p-5">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-semibold text-zinc-900">Workbenches — 13 live</div>
                  <Link href="/estate/capabilities" className="text-xs font-medium text-zinc-600 hover:text-zinc-900">
                    View all →
                  </Link>
                </div>
                <div className="mt-4 space-y-2">
                  {WORKBENCHES.map((wb) => (
                    <div key={wb.name} className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-xs font-bold text-zinc-900 ring-1 ring-zinc-200">{wb.name[0]}</div>
                      <div className="flex-1">
                        <div className="text-sm font-semibold text-zinc-900">{wb.name}</div>
                        <div className="text-xs text-zinc-500">{wb.ai}</div>
                      </div>
                      <div className="hidden sm:block text-right">
                        <div className="text-xs font-semibold text-zinc-900">{wb.users} users</div>
                        <div className="text-[11px] text-zinc-500">{wb.flow} flow</div>
                      </div>
                      <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        {wb.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pipelines */}
              <div className="rounded-[16px] border border-zinc-200 bg-white p-5">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-semibold text-zinc-900">Pipelines — 47 active</div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">All healthy</span>
                </div>
                <div className="mt-4 space-y-2">
                  {PIPELINES.map((pipe) => (
                    <div key={pipe.name} className="flex items-center gap-3 rounded-xl border border-zinc-200 p-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-xs text-white">⇄</div>
                      <div className="flex-1">
                        <div className="text-sm font-medium text-zinc-900">{pipe.name}</div>
                        <div className="text-xs text-zinc-500">{pipe.flow} · last run {pipe.lastRun}</div>
                      </div>
                      <div className="hidden sm:flex items-center gap-2">
                        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-zinc-200">
                          <div className="h-full rounded-full bg-emerald-500" style={{ width: `${pipe.health}%` }} />
                        </div>
                        <span className="text-xs font-semibold text-zinc-700">{pipe.health}%</span>
                      </div>
                      <span className="rounded-full bg-zinc-900 px-2 py-1 text-[11px] font-semibold text-white">{pipe.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: 4 cols — Team + Comms */}
            <div className="col-span-12 lg:col-span-4 space-y-6">
              {/* Team */}
              <div className="rounded-[16px] border border-zinc-200 bg-white p-5">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-semibold text-zinc-900">Team — 24 active</div>
                  <button className="rounded-full bg-zinc-900 px-3 py-1 text-xs font-semibold text-white hover:bg-zinc-800">Invite</button>
                </div>
                <div className="mt-4 space-y-3">
                  {TEAM.map((member) => (
                    <div key={member.name} className="flex items-center gap-3">
                      <div className="relative">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-900 text-xs font-bold text-white">{member.avatar}</div>
                        <span className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-white ${member.status === "online" ? "bg-emerald-500" : member.status === "away" ? "bg-amber-500" : "bg-zinc-300"}`} />
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-medium text-zinc-900">{member.name}</div>
                        <div className="text-xs text-zinc-500">{member.role} · {member.workbench}</div>
                      </div>
                      <span className="text-[11px] text-zinc-500">{member.lastActive}</span>
                    </div>
                  ))}
                </div>
                <button className="mt-4 w-full rounded-full border border-zinc-200 bg-white py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50">View all 24 →</button>
              </div>

              {/* Team communication — Activity feed */}
              <div className="rounded-[16px] border border-zinc-200 bg-white p-5">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-semibold text-zinc-900">Team activity</div>
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                </div>
                <div className="mt-4 space-y-3">
                  {ACTIVITY.map((item, idx) => (
                    <div key={idx} className="flex gap-3">
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-[11px]">{item.type === "deal" ? "$" : item.type === "support" ? "◐" : item.type === "marketing" ? "⬔" : item.type === "finance" ? "⬓" : "◈"}</div>
                      <div className="flex-1">
                        <div className="text-xs leading-relaxed text-zinc-700">
                          <span className="font-semibold text-zinc-900">{item.user}</span> {item.action} <span className="font-medium text-zinc-900">{item.target}</span>
                        </div>
                        <div className="text-[11px] text-zinc-500">{item.time}</div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex gap-2">
                  <input
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.nativeEvent.isComposing && (e as unknown as { keyCode: number }).keyCode !== 229) {
                        setMessage("");
                      }
                    }}
                    placeholder="Message team…"
                    className="flex-1 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs outline-none placeholder:text-zinc-400 focus:border-zinc-300 focus:bg-white"
                  />
                  <button onClick={() => setMessage("")} className="rounded-full bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800">
                    Send
                  </button>
                </div>
                <div className="mt-3 text-[11px] text-zinc-500">Team comms built in — no Slack needed. Every message is continuity.</div>
              </div>

              {/* Growth */}
              <div className="rounded-[16px] border border-zinc-900 bg-zinc-900 p-5 text-white">
                <div className="text-sm font-semibold">Business growth</div>
                <div className="mt-3 space-y-3 text-xs">
                  <div className="flex justify-between">
                    <span className="text-zinc-400">MRR</span>
                    <span className="font-semibold">$12.4k → $15.2k</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Flow</span>
                    <span className="font-semibold">1.2M → 1.5M records</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">NRR</span>
                    <span className="font-semibold text-emerald-400">124%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Churn</span>
                    <span className="font-semibold">2.1%</span>
                  </div>
                </div>
                <div className="mt-4 rounded-xl bg-white p-3 text-zinc-900">
                  <div className="text-xs font-semibold">Next milestone</div>
                  <div className="mt-1 text-xs leading-relaxed text-zinc-600">Hit $20k MRR to unlock Scale tier — 2M records, unlimited pipelines, all 13 workbenches.</div>
                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200">
                    <div className="h-full w-[62%] rounded-full bg-zinc-900" />
                  </div>
                  <div className="mt-1 text-[11px] text-zinc-500">$12.4k / $20k · 62%</div>
                </div>
                <Link href="/estate/pricing" className="mt-4 flex w-full items-center justify-center rounded-full bg-white py-2 text-xs font-semibold text-zinc-900 hover:bg-zinc-100">
                  View pricing →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
