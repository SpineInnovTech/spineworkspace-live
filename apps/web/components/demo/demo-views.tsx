"use client"

import { TrendingUp, TrendingDown, AlertTriangle, CheckCircle, Clock, ArrowRight, Sparkles, Users, DollarSign, Target, BarChart3, Zap } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { cn } from "@/lib/utils"

// ── Shared primitives ──────────────────────────────────────────────────────────

function MetricCard({
  label,
  value,
  change,
  trend,
}: {
  label: string
  value: string
  change: string
  trend: "up" | "down" | "neutral"
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <p className="text-xs text-muted-foreground font-medium">{label}</p>
      <p className="mt-1.5 text-2xl font-bold text-foreground tracking-tight">{value}</p>
      <div className={cn("mt-1.5 flex items-center gap-1 text-xs font-medium", trend === "up" ? "text-success" : trend === "down" ? "text-danger" : "text-muted-foreground")}>
        {trend === "up" ? <TrendingUp className="h-3.5 w-3.5" /> : trend === "down" ? <TrendingDown className="h-3.5 w-3.5" /> : <Clock className="h-3.5 w-3.5" />}
        {change}
      </div>
    </div>
  )
}

function SectionHeader({ title, subtitle, badge }: { title: string; subtitle?: string; badge?: string }) {
  return (
    <div className="flex items-start justify-between mb-6">
      <div>
        <div className="flex items-center gap-2">
          {badge && (
            <Badge variant="outline" className="text-[10px] border-primary/30 bg-primary/5 text-primary">
              {badge}
            </Badge>
          )}
        </div>
        <h1 className="text-xl font-bold text-foreground mt-1">{title}</h1>
        {subtitle && <p className="text-sm text-muted-foreground mt-0.5">{subtitle}</p>}
      </div>
      <Button size="sm" variant="outline" className="gap-1.5">
        <Sparkles className="h-3.5 w-3.5" />
        AI Insights
      </Button>
    </div>
  )
}

function AIInsightCard({ text }: { text: string }) {
  return (
    <div className="rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 flex items-start gap-2.5">
      <Sparkles className="h-4 w-4 text-primary shrink-0 mt-0.5" />
      <p className="text-sm text-foreground leading-relaxed">{text}</p>
    </div>
  )
}

function TaskRow({ title, tag, tagColor, due }: { title: string; tag: string; tagColor: string; due: string }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-3 text-sm">
      <span className={cn("h-2 w-2 rounded-full shrink-0", tagColor)} />
      <span className="flex-1 text-foreground font-medium">{title}</span>
      <span className="text-xs text-muted-foreground border border-border rounded px-1.5 py-0.5">{tag}</span>
      <span className="text-xs text-muted-foreground">{due}</span>
    </div>
  )
}

// ── Personal View ──────────────────────────────────────────────────────────────

export function PersonalView() {
  return (
    <div className="p-6 space-y-6 max-w-4xl">
      <SectionHeader
        title="Personal OS"
        subtitle="Monday, 30 June 2026 · Week 27"
        badge="Personal"
      />

      <AIInsightCard text="You have 3 overdue items from last week. Based on your patterns, Tuesday mornings are your most focused time — consider blocking 9–11am for deep work on the Q3 strategy doc." />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <MetricCard label="Open Tasks" value="14" change="3 due today" trend="neutral" />
        <MetricCard label="Completed" value="47" change="+6 this week" trend="up" />
        <MetricCard label="Focus Score" value="73%" change="+5pts" trend="up" />
        <MetricCard label="Streak" value="12 days" change="Personal best" trend="up" />
      </div>

      <div>
        <h2 className="text-sm font-semibold text-foreground mb-3">Today&apos;s priorities</h2>
        <div className="space-y-2">
          <TaskRow title="Review Q3 OKR draft and send to leadership" tag="Strategic" tagColor="bg-blue-500" due="Today" />
          <TaskRow title="Respond to Acme Corp renewal proposal" tag="CS" tagColor="bg-purple-500" due="Today" />
          <TaskRow title="1:1 prep — Sarah K." tag="HR" tagColor="bg-pink-500" due="3pm" />
          <TaskRow title="Approve marketing budget revision" tag="Finance" tagColor="bg-emerald-500" due="EOD" />
          <TaskRow title="Review pipeline report before board call" tag="Sales" tagColor="bg-blue-500" due="Tomorrow" />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-sm font-semibold text-foreground mb-3">Connected tools</h2>
          <div className="space-y-2">
            {[
              { name: "HubSpot", status: "Synced 2m ago", color: "bg-orange-400" },
              { name: "Notion", status: "Synced 5m ago", color: "bg-gray-800" },
              { name: "GitHub", status: "Synced 1m ago", color: "bg-gray-700" },
              { name: "Slack", status: "Live", color: "bg-purple-600" },
            ].map((tool) => (
              <div key={tool.name} className="flex items-center gap-2.5 text-sm">
                <span className={cn("h-2 w-2 rounded-full shrink-0", tool.color)} />
                <span className="font-medium text-foreground">{tool.name}</span>
                <span className="ml-auto text-xs text-muted-foreground">{tool.status}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-sm font-semibold text-foreground mb-3">This week&apos;s wins</h2>
          <div className="space-y-2">
            {[
              "Closed $48k deal with Meridian Group",
              "Reduced churn risk on 2 enterprise accounts",
              "Shipped Product v2.4 — 0 critical bugs",
              "Hired Sr. Engineer — onboarding Thursday",
            ].map((win) => (
              <div key={win} className="flex items-start gap-2 text-sm text-muted-foreground">
                <CheckCircle className="h-4 w-4 text-success shrink-0 mt-0.5" />
                {win}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Sales View ─────────────────────────────────────────────────────────────────

export function SalesView() {
  const deals = [
    { name: "Meridian Group", value: "$48k", stage: "Proposal", prob: 75, age: "12d" },
    { name: "Vantage Systems", value: "$120k", stage: "Negotiation", prob: 60, age: "24d" },
    { name: "BlueSky Corp", value: "$32k", stage: "Discovery", prob: 30, age: "3d" },
    { name: "NovaTech Ltd", value: "$85k", stage: "Demo", prob: 45, age: "8d" },
    { name: "Apex Solutions", value: "$210k", stage: "Legal", prob: 90, age: "30d" },
  ]

  return (
    <div className="p-6 space-y-6 max-w-4xl">
      <SectionHeader title="Sales Pipeline" subtitle="Live from HubSpot · Last synced 2m ago" badge="Sales" />

      <AIInsightCard text="Apex Solutions has a 90% close probability and legal has been pending 5 days — flag to AE for push. Vantage Systems went quiet for 72hrs; suggest a check-in before the end of quarter." />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <MetricCard label="Pipeline Value" value="$495k" change="+$85k this week" trend="up" />
        <MetricCard label="Open Deals" value="24" change="+3 new this week" trend="up" />
        <MetricCard label="Win Rate" value="38%" change="-2pts MoM" trend="down" />
        <MetricCard label="Avg Deal Age" value="18d" change="-3d vs last month" trend="up" />
      </div>

      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-foreground">Active deals</h2>
          <span className="text-xs text-muted-foreground">Sorted by probability</span>
        </div>
        <div className="rounded-xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 border-b border-border">
              <tr>
                <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">Account</th>
                <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">Value</th>
                <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">Stage</th>
                <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">Probability</th>
                <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">Age</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border bg-card">
              {deals.map((d) => (
                <tr key={d.name} className="hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3 font-medium text-foreground">{d.name}</td>
                  <td className="px-4 py-3 font-semibold text-foreground">{d.value}</td>
                  <td className="px-4 py-3">
                    <Badge variant="outline" className="text-[10px]">{d.stage}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-16 rounded-full bg-muted overflow-hidden">
                        <div
                          className={cn("h-full rounded-full", d.prob >= 70 ? "bg-success" : d.prob >= 40 ? "bg-warning" : "bg-muted-foreground")}
                          style={{ width: `${d.prob}%` }}
                        />
                      </div>
                      <span className="text-xs text-muted-foreground">{d.prob}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{d.age}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

// ── CS View ────────────────────────────────────────────────────────────────────

export function CSView() {
  const accounts = [
    { name: "Acme Corp", mrr: "$12k", health: "critical", risk: "Churn", lastTouch: "14d ago" },
    { name: "Globex Inc", mrr: "$8k", health: "fair", risk: "Expansion", lastTouch: "3d ago" },
    { name: "Initech", mrr: "$22k", health: "good", risk: "Renewal", lastTouch: "1d ago" },
    { name: "Umbrella Co", mrr: "$6k", health: "excellent", risk: "Upsell", lastTouch: "Today" },
    { name: "Bluth Company", mrr: "$18k", health: "poor", risk: "Churn", lastTouch: "8d ago" },
  ]
  const healthMap: Record<string, string> = {
    excellent: "text-success bg-success/10 border-success/20",
    good: "text-green-600 bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800",
    fair: "text-warning bg-warning/10 border-warning/20",
    poor: "text-orange-500 bg-orange-50 border-orange-200 dark:bg-orange-900/20 dark:border-orange-800",
    critical: "text-danger bg-danger/10 border-danger/20",
  }

  return (
    <div className="p-6 space-y-6 max-w-4xl">
      <SectionHeader title="Customer Success" subtitle="7 accounts need attention · Renewal rate 87%" badge="CS" />

      <AIInsightCard text="Acme Corp hasn't been contacted in 14 days and usage dropped 40% — high churn risk. Recommend urgent QBR. Bluth Company missed their last two check-ins; consider an executive escalation path." />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <MetricCard label="Total ARR" value="$1.2M" change="+$80k this quarter" trend="up" />
        <MetricCard label="Churn Risk" value="7 accounts" change="2 critical" trend="down" />
        <MetricCard label="NPS Score" value="54" change="+3 pts" trend="up" />
        <MetricCard label="Renewal Rate" value="87%" change="-2% MoM" trend="down" />
      </div>

      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-foreground">Account health</h2>
          <span className="text-xs text-muted-foreground">From Salesforce + Zendesk</span>
        </div>
        <div className="rounded-xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 border-b border-border">
              <tr>
                <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">Account</th>
                <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">MRR</th>
                <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">Health</th>
                <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">Signal</th>
                <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">Last Touch</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border bg-card">
              {accounts.map((a) => (
                <tr key={a.name} className="hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3 font-medium text-foreground">{a.name}</td>
                  <td className="px-4 py-3 font-semibold text-foreground">{a.mrr}</td>
                  <td className="px-4 py-3">
                    <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full border capitalize", healthMap[a.health])}>
                      {a.health}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="outline" className="text-[10px]">{a.risk}</Badge>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{a.lastTouch}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

// ── Finance View ───────────────────────────────────────────────────────────────

export function FinanceView() {
  return (
    <div className="p-6 space-y-6 max-w-4xl">
      <SectionHeader title="Finance" subtitle="Live from Stripe + NetSuite · June 2026" badge="Finance" />

      <AIInsightCard text="MRR grew 8.3% MoM — on track for Q2 target. However, burn rate increased $40k due to infra scaling. Cloud spend is the largest unoptimized line; recommend reviewing Compute commitments before EOM." />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <MetricCard label="MRR" value="$142k" change="+8.3% MoM" trend="up" />
        <MetricCard label="ARR Run Rate" value="$1.7M" change="On track Q2" trend="up" />
        <MetricCard label="Burn Rate" value="$68k/mo" change="+$40k vs plan" trend="down" />
        <MetricCard label="Runway" value="18 months" change="-2mo vs last quarter" trend="down" />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-sm font-semibold text-foreground mb-3">Revenue breakdown</h2>
          <div className="space-y-2.5">
            {[
              { label: "Subscriptions", val: "$118k", pct: 83 },
              { label: "Professional Services", val: "$16k", pct: 11 },
              { label: "Marketplace", val: "$8k", pct: 6 },
            ].map((item) => (
              <div key={item.label}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-muted-foreground">{item.label}</span>
                  <span className="font-semibold text-foreground">{item.val}</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${item.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-sm font-semibold text-foreground mb-3">Top spend categories</h2>
          <div className="space-y-2">
            {[
              { label: "Compute / Cloud", val: "$22k", trend: "up" as const },
              { label: "Payroll", val: "$38k", trend: "neutral" as const },
              { label: "Tools & SaaS", val: "$4k", trend: "up" as const },
              { label: "Marketing", val: "$6k", trend: "down" as const },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{item.label}</span>
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-foreground">{item.val}</span>
                  {item.trend === "up" ? <TrendingUp className="h-3 w-3 text-danger" /> : item.trend === "down" ? <TrendingDown className="h-3 w-3 text-success" /> : null}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Marketing View ────────────────────────────────────────────────────────────

export function MarketingView() {
  return (
    <div className="p-6 space-y-6 max-w-4xl">
      <SectionHeader title="Marketing" subtitle="Live from HubSpot · Campaign week 26" badge="Marketing" />

      <AIInsightCard text="Email campaign 'Q3 Product Update' achieved a 42% open rate — 2x industry average. LinkedIn ads are underperforming at $88 CPL; recommend pausing and reallocating budget to content SEO which is up 34% MoM." />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <MetricCard label="MQLs This Month" value="284" change="+18% MoM" trend="up" />
        <MetricCard label="CAC" value="$320" change="-$40 vs Q1" trend="up" />
        <MetricCard label="Website Visitors" value="12.4k" change="+34% MoM" trend="up" />
        <MetricCard label="Email Open Rate" value="42%" change="2x industry avg" trend="up" />
      </div>

      <div className="rounded-xl border border-border bg-card p-5">
        <h2 className="text-sm font-semibold text-foreground mb-3">Active campaigns</h2>
        <div className="space-y-2">
          {[
            { name: "Q3 Product Update Email", channel: "Email", mqls: 84, status: "active" },
            { name: "Google Search — Brand", channel: "Paid", mqls: 62, status: "active" },
            { name: "LinkedIn ABM Ads", channel: "Paid", mqls: 28, status: "paused" },
            { name: "Blog SEO — Integration guides", channel: "Content", mqls: 110, status: "active" },
          ].map((c) => (
            <div key={c.name} className="flex items-center gap-3 rounded-lg border border-border bg-muted/20 px-4 py-3 text-sm">
              <span className={cn("h-2 w-2 rounded-full shrink-0", c.status === "active" ? "bg-success" : "bg-muted-foreground")} />
              <span className="flex-1 font-medium text-foreground">{c.name}</span>
              <Badge variant="outline" className="text-[10px]">{c.channel}</Badge>
              <span className="text-xs text-muted-foreground">{c.mqls} MQLs</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── Operations View ────────────────────────────────────────────────────────────

export function OperationsView() {
  return (
    <div className="p-6 space-y-6 max-w-4xl">
      <SectionHeader title="Operations" subtitle="System health · Infrastructure · Incidents" badge="Operations" />

      <AIInsightCard text="API latency spiked to 380ms avg yesterday during peak hours — 90th percentile hit 1.1s. Root cause traced to DB connection pool exhaustion on the connector-sync service. Fix deployed at 03:14 UTC." />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <MetricCard label="Uptime (30d)" value="99.92%" change="+0.02%" trend="up" />
        <MetricCard label="Avg API Latency" value="142ms" change="-238ms post-fix" trend="up" />
        <MetricCard label="Open Incidents" value="1" change="P2 — monitoring" trend="neutral" />
        <MetricCard label="Deploy Frequency" value="4.2/wk" change="+0.8 vs last month" trend="up" />
      </div>

      <div className="rounded-xl border border-border bg-card p-5">
        <h2 className="text-sm font-semibold text-foreground mb-3">Service health</h2>
        <div className="space-y-2">
          {[
            { name: "Gateway", status: "operational", latency: "38ms" },
            { name: "Spine Engine", status: "operational", latency: "54ms" },
            { name: "Connector Sync", status: "degraded", latency: "820ms" },
            { name: "Intelligence Worker", status: "operational", latency: "112ms" },
            { name: "Knowledge Store", status: "operational", latency: "22ms" },
          ].map((s) => (
            <div key={s.name} className="flex items-center gap-3 rounded-lg border border-border bg-muted/20 px-4 py-3 text-sm">
              <span className={cn("h-2 w-2 rounded-full shrink-0", s.status === "operational" ? "bg-success" : "bg-warning")} />
              <span className="flex-1 font-medium text-foreground">{s.name}</span>
              <span className={cn("text-xs font-medium capitalize", s.status === "operational" ? "text-success" : "text-warning")}>
                {s.status}
              </span>
              <span className="text-xs text-muted-foreground font-mono">{s.latency}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── HR View ────────────────────────────────────────────────────────────────────

export function HRView() {
  return (
    <div className="p-6 space-y-6 max-w-4xl">
      <SectionHeader title="HR & People" subtitle="Headcount · Hiring · Engagement" badge="HR" />

      <AIInsightCard text="Engineering satisfaction dropped 8pts this quarter — correlates with 3 months of high on-call load. Recommend adding a 4th engineer to the rotation before the next sprint cycle. 2 open roles are 40+ days into pipeline." />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <MetricCard label="Headcount" value="38" change="+4 this quarter" trend="up" />
        <MetricCard label="Open Roles" value="6" change="2 stalled 40d+" trend="down" />
        <MetricCard label="eNPS" value="46" change="-8pts vs Q1" trend="down" />
        <MetricCard label="Retention (12m)" value="91%" change="-1% vs LY" trend="neutral" />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-sm font-semibold text-foreground mb-3">Open roles</h2>
          <div className="space-y-2">
            {[
              { role: "Sr. Backend Engineer", team: "Platform", age: "42d" },
              { role: "Customer Success Manager", team: "CS", age: "38d" },
              { role: "Growth Marketing Lead", team: "Marketing", age: "21d" },
              { role: "RevOps Analyst", team: "Sales", age: "14d" },
            ].map((r) => (
              <div key={r.role} className="flex items-center justify-between rounded-md border border-border bg-muted/20 px-3 py-2 text-xs">
                <div>
                  <p className="font-medium text-foreground">{r.role}</p>
                  <p className="text-muted-foreground">{r.team}</p>
                </div>
                <span className={cn("font-medium", parseInt(r.age) >= 30 ? "text-warning" : "text-muted-foreground")}>{r.age}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-sm font-semibold text-foreground mb-3">Upcoming events</h2>
          <div className="space-y-2.5 text-sm">
            {[
              { event: "Q3 Performance Reviews", date: "Jul 15–19" },
              { event: "Engineering Offsite", date: "Jul 22" },
              { event: "All-Hands Meeting", date: "Jul 1, 3pm" },
              { event: "New hire onboarding — 2 pax", date: "Jul 3" },
            ].map((e) => (
              <div key={e.event} className="flex items-center justify-between">
                <span className="text-muted-foreground">{e.event}</span>
                <span className="text-xs font-medium text-foreground">{e.date}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Executive View ─────────────────────────────────────────────────────────────

export function ExecutiveView() {
  return (
    <div className="p-6 space-y-6 max-w-4xl">
      <SectionHeader title="Executive" subtitle="Board-ready snapshot · Q2 2026 close" badge="Executive" />

      <AIInsightCard text="Q2 closes with MRR at $142k (+8.3% MoM, +31% YoY) — above plan. Win rate dipped 2pts; recommend pipeline review before Q3 kickoff. Biggest risk: 7 accounts with churn signal totalling $340k ARR. Recommend immediate CS escalation plan." />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <MetricCard label="MRR" value="$142k" change="+31% YoY" trend="up" />
        <MetricCard label="ARR" value="$1.7M" change="Q2 plan +4%" trend="up" />
        <MetricCard label="Gross Margin" value="68%" change="+2pts vs Q1" trend="up" />
        <MetricCard label="Runway" value="18mo" change="Raise target: Q4" trend="neutral" />
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { dept: "Sales", status: "On Track", metric: "Pipeline $495k", color: "text-success" },
          { dept: "CS", status: "At Risk", metric: "7 churn signals", color: "text-danger" },
          { dept: "Finance", status: "On Track", metric: "Burn $68k/mo", color: "text-warning" },
          { dept: "Marketing", status: "On Track", metric: "284 MQLs", color: "text-success" },
          { dept: "Operations", status: "Monitor", metric: "1 open incident", color: "text-warning" },
          { dept: "HR", status: "Attention", metric: "eNPS -8pts", color: "text-warning" },
        ].map((d) => (
          <div key={d.dept} className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-semibold text-foreground">{d.dept}</span>
              <span className={cn("text-xs font-semibold", d.color)}>{d.status}</span>
            </div>
            <p className="text-xs text-muted-foreground">{d.metric}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
