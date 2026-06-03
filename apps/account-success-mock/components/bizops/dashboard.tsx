"use client";

import { useState } from "react";

type DeptId =
  | "overview"
  | "strategy"
  | "marketing"
  | "sales"
  | "cs"
  | "product"
  | "engineering"
  | "finance"
  | "hr"
  | "bi"
  | "it"
  | "ops"
  | "partnerships";

const DEPARTMENTS: { id: DeptId; label: string; icon: string }[] = [
  { id: "overview", label: "Company Overview", icon: "◎" },
  { id: "strategy", label: "Strategy & Leadership", icon: "◇" },
  { id: "marketing", label: "Marketing", icon: "◑" },
  { id: "sales", label: "Sales", icon: "◆" },
  { id: "cs", label: "Customer Success", icon: "◉" },
  { id: "product", label: "Product", icon: "◐" },
  { id: "engineering", label: "Engineering", icon: "◻" },
  { id: "finance", label: "Finance", icon: "◼" },
  { id: "hr", label: "Human Resources", icon: "◈" },
  { id: "bi", label: "BI & Analytics", icon: "✦" },
  { id: "it", label: "IT & Infrastructure", icon: "▣" },
  { id: "ops", label: "Operations", icon: "◍" },
  { id: "partnerships", label: "Partnerships & BD", icon: "◌" },
];

export default function BizOpsDashboard() {
  const [activeDept, setActiveDept] = useState<DeptId>("overview");
  const dept = DEPARTMENTS.find((d) => d.id === activeDept)!;

  return (
    <div className="flex h-full">
      {/* Dept nav */}
      <div
        className="w-52 shrink-0 border-r overflow-y-auto h-full py-3"
        style={{ borderColor: "var(--border)", background: "var(--card)" }}
      >
        <p
          className="text-[10px] font-medium uppercase tracking-widest px-4 mb-2"
          style={{ color: "var(--ink-muted)" }}
        >
          14 Departments
        </p>
        {DEPARTMENTS.map((d) => (
          <button
            key={d.id}
            onClick={() => setActiveDept(d.id)}
            className="w-full text-left px-4 py-2.5 flex items-center gap-2 transition-colors hover:bg-[#EAE5D8]"
            style={{
              background: activeDept === d.id ? "var(--paper-dark)" : "transparent",
              borderLeft: activeDept === d.id ? "2px solid var(--gold)" : "2px solid transparent",
            }}
          >
            <span className="text-xs shrink-0" style={{ color: "var(--gold)" }}>
              {d.icon}
            </span>
            <span
              className="text-[11px]"
              style={{
                color: activeDept === d.id ? "var(--forest)" : "var(--ink-muted)",
                fontWeight: activeDept === d.id ? 600 : 400,
              }}
            >
              {d.label}
            </span>
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6" style={{ background: "var(--paper)" }}>
        <div className="flex items-center gap-2 mb-5">
          <span
            className="text-[10px] font-bold px-2 py-0.5 rounded"
            style={{ background: "var(--forest)", color: "var(--gold)" }}
          >
            BizOps
          </span>
          <h2
            className="text-sm font-semibold"
            style={{ color: "var(--forest)", fontFamily: "var(--font-lora), serif" }}
          >
            {dept.label}
          </h2>
        </div>

        {activeDept === "overview" && <OverviewDept />}
        {activeDept === "strategy" && <StrategyDept />}
        {activeDept === "marketing" && <MarketingDept />}
        {activeDept === "sales" && <SalesDept />}
        {activeDept === "cs" && <CSDept />}
        {activeDept === "product" && <ProductDept />}
        {activeDept === "engineering" && <EngineeringDept />}
        {activeDept === "finance" && <FinanceDept />}
        {activeDept === "hr" && <HRDept />}
        {activeDept === "bi" && <BIDept />}
        {activeDept === "it" && <ITDept />}
        {activeDept === "ops" && <OpsDept />}
        {activeDept === "partnerships" && <PartnershipsDept />}
      </div>
    </div>
  );
}

// ─── Shared UI ──────────────────────────────────────────────────────────────

function MetricCard({
  label,
  value,
  sub,
  alert,
  positive,
}: {
  label: string;
  value: string;
  sub?: string;
  alert?: boolean;
  positive?: boolean;
}) {
  const color = alert ? "var(--health-red)" : positive ? "var(--health-green)" : "var(--forest)";
  return (
    <div
      className="rounded-lg p-4"
      style={{ background: "var(--card)", border: "1px solid var(--border)" }}
    >
      <p
        className="text-[10px] font-medium uppercase tracking-wide mb-1"
        style={{ color: "var(--ink-muted)" }}
      >
        {label}
      </p>
      <p className="text-xl font-bold" style={{ color }}>
        {value}
      </p>
      {sub && (
        <p className="text-[10px] mt-0.5" style={{ color: "var(--ink-muted)" }}>
          {sub}
        </p>
      )}
    </div>
  );
}

function MetricRow({
  label,
  value,
  target,
  pct,
  color,
}: {
  label: string;
  value: string;
  target: string;
  pct: number;
  color?: string;
}) {
  const c = color ?? "var(--forest-light)";
  return (
    <div
      className="rounded-lg p-3.5"
      style={{ background: "var(--card)", border: "1px solid var(--border)" }}
    >
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-semibold" style={{ color: "var(--forest)" }}>
          {label}
        </p>
        <div className="text-right">
          <span className="text-xs font-bold" style={{ color: "var(--forest)" }}>
            {value}
          </span>
          <span className="text-[10px] ml-1" style={{ color: "var(--ink-muted)" }}>
            / {target}
          </span>
        </div>
      </div>
      <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "var(--border)" }}>
        <div
          className="h-full rounded-full"
          style={{ width: `${Math.min(pct, 100)}%`, background: c }}
        />
      </div>
    </div>
  );
}

function InsightBanner({ text, action }: { text: string; action: string }) {
  return (
    <div
      className="rounded-lg p-4 flex gap-3"
      style={{ background: "var(--forest)", border: "1px solid var(--forest-light)" }}
    >
      <span className="text-base shrink-0" style={{ color: "var(--gold)" }}>
        ✦
      </span>
      <div>
        <p className="text-xs leading-relaxed mb-1.5" style={{ color: "var(--paper-dark)" }}>
          {text}
        </p>
        <p className="text-[10px] font-semibold" style={{ color: "var(--gold)" }}>
          → {action}
        </p>
      </div>
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <p
      className="text-[10px] font-bold uppercase tracking-widest mb-2 mt-5 first:mt-0"
      style={{ color: "var(--ink-muted)" }}
    >
      {children}
    </p>
  );
}

// ─── Departments ─────────────────────────────────────────────────────────────

function OverviewDept() {
  return (
    <div className="space-y-4">
      <InsightBanner
        text="Today's AI Insights: Marketing spend is up 18% but lead quality has dropped. Engineering velocity declined 2 sprints. Finance is on track for Q2 target. Two departments at risk of missing quarterly targets."
        action="Review Marketing ROI and Engineering blockers today"
      />

      <SectionTitle>Company Goals</SectionTitle>
      <div className="space-y-2">
        <MetricRow label="ARR Target — $2.4M" value="$1.74M" target="$2.4M" pct={72} />
        <MetricRow
          label="NPS Target — 70"
          value="58"
          target="70"
          pct={83}
          color="var(--health-amber)"
        />
        <MetricRow label="Team Utilization — 90%" value="87%" target="90%" pct={97} />
        <MetricRow label="Gross Margin — 72%" value="68%" target="72%" pct={94} />
      </div>

      <SectionTitle>All Departments — Status Snapshot</SectionTitle>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
        {[
          { dept: "Strategy", status: "On Track", health: 82 },
          { dept: "Marketing", status: "At Risk", health: 54 },
          { dept: "Sales", status: "On Track", health: 79 },
          { dept: "Customer Success", status: "At Risk", health: 61 },
          { dept: "Product", status: "On Track", health: 88 },
          { dept: "Engineering", status: "Watch", health: 70 },
          { dept: "Finance", status: "On Track", health: 91 },
          { dept: "HR", status: "On Track", health: 85 },
          { dept: "BI & Analytics", status: "On Track", health: 78 },
          { dept: "IT", status: "On Track", health: 83 },
          { dept: "Operations", status: "On Track", health: 77 },
          { dept: "Partnerships", status: "Watch", health: 66 },
        ].map((d) => (
          <div
            key={d.dept}
            className="rounded-lg p-3"
            style={{ background: "var(--card)", border: "1px solid var(--border)" }}
          >
            <div className="flex items-center justify-between mb-1">
              <p className="text-xs font-semibold" style={{ color: "var(--forest)" }}>
                {d.dept}
              </p>
              <span
                className="text-[10px] px-1.5 py-0.5 rounded font-medium"
                style={{
                  background:
                    d.status === "On Track"
                      ? "#E8F5EE"
                      : d.status === "At Risk"
                        ? "#FDECEC"
                        : "#FFF3E0",
                  color:
                    d.status === "On Track"
                      ? "var(--health-green)"
                      : d.status === "At Risk"
                        ? "var(--health-red)"
                        : "var(--health-amber)",
                }}
              >
                {d.status}
              </span>
            </div>
            <div
              className="h-1 rounded-full overflow-hidden"
              style={{ background: "var(--border)" }}
            >
              <div
                className="h-full rounded-full"
                style={{
                  width: `${d.health}%`,
                  background:
                    d.status === "On Track"
                      ? "var(--health-green)"
                      : d.status === "At Risk"
                        ? "var(--health-red)"
                        : "var(--health-amber)",
                }}
              />
            </div>
          </div>
        ))}
      </div>

      <SectionTitle>Tool Ecosystem — 21 Systems</SectionTitle>
      <div className="grid grid-cols-3 gap-2 md:grid-cols-4">
        {[
          { name: "Salesforce", roi: "High", cost: "$820/mo", status: "Performing" },
          { name: "HubSpot", roi: "Medium", cost: "$450/mo", status: "Performing" },
          { name: "Slack", roi: "High", cost: "$340/mo", status: "Performing" },
          { name: "Zendesk", roi: "High", cost: "$390/mo", status: "Performing" },
          { name: "Notion", roi: "Medium", cost: "$120/mo", status: "Performing" },
          { name: "Vercel", roi: "High", cost: "$160/mo", status: "Performing" },
          { name: "n8n", roi: "High", cost: "$80/mo", status: "Performing" },
          { name: "Cloudflare", roi: "High", cost: "$240/mo", status: "Performing" },
        ].map((tool) => (
          <div
            key={tool.name}
            className="rounded-lg p-3"
            style={{ background: "var(--card)", border: "1px solid var(--border)" }}
          >
            <p className="text-xs font-semibold" style={{ color: "var(--forest)" }}>
              {tool.name}
            </p>
            <p className="text-[10px] mt-0.5" style={{ color: "var(--ink-muted)" }}>
              {tool.cost}
            </p>
            <span
              className="text-[10px] font-medium"
              style={{ color: tool.roi === "High" ? "var(--health-green)" : "var(--health-amber)" }}
            >
              {tool.roi} ROI
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function StrategyDept() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <MetricCard label="Company OKR Score" value="71%" sub="Q2 2025" />
        <MetricCard label="Runway" value="18 mo" sub="At current burn" />
        <MetricCard label="Board Next Meeting" value="Jun 15" />
        <MetricCard label="Strategic Risk" value="Medium" alert />
      </div>
      <SectionTitle>Q2 OKRs</SectionTitle>
      <div className="space-y-2">
        <MetricRow label="Reach $1.74M ARR" value="$1.74M" target="$2.0M Q2 target" pct={87} />
        <MetricRow
          label="Launch APAC expansion pilot"
          value="60%"
          target="100% by Jun 30"
          pct={60}
          color="var(--health-amber)"
        />
        <MetricRow label="Achieve 65 NPS" value="58" target="65" pct={89} />
        <MetricRow
          label="Reduce churn to 3%"
          value="4.2%"
          target="3%"
          pct={71}
          color="var(--health-amber)"
        />
      </div>
      <InsightBanner
        text="Churn rate is above target and trending the wrong direction. Two of four strategic OKRs are at risk. APAC pilot is behind schedule by 3 weeks."
        action="Schedule strategy review with leadership. Prioritize churn reduction initiative."
      />
    </div>
  );
}

function MarketingDept() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <MetricCard label="MQLs This Month" value="142" sub="Target: 180" alert />
        <MetricCard label="Campaign Spend" value="$18.4K" sub="+18% MoM" alert />
        <MetricCard label="Website Visitors" value="28,420" sub="+6% MoM" />
        <MetricCard label="Lead → MQL Rate" value="12.4%" sub="Target: 18%" alert />
      </div>
      <SectionTitle>Active Campaigns</SectionTitle>
      <div className="space-y-2">
        {[
          {
            name: "Q2 Product Launch — Blog Series",
            channel: "Content",
            spend: 2400,
            leads: 34,
            cpl: 71,
            status: "Active",
          },
          {
            name: "LinkedIn Thought Leadership",
            channel: "LinkedIn",
            spend: 3200,
            leads: 18,
            cpl: 178,
            status: "Active",
          },
          {
            name: "Email Nurture — Trial Users",
            channel: "Email",
            spend: 800,
            leads: 62,
            cpl: 13,
            status: "Active",
          },
          {
            name: "G2 Review Campaign",
            channel: "Review Sites",
            spend: 1200,
            leads: 8,
            cpl: 150,
            status: "Paused",
          },
        ].map((c) => (
          <div
            key={c.name}
            className="rounded-lg p-3.5"
            style={{ background: "var(--card)", border: "1px solid var(--border)" }}
          >
            <div className="flex items-start justify-between gap-3 mb-2">
              <div>
                <p className="text-xs font-semibold" style={{ color: "var(--forest)" }}>
                  {c.name}
                </p>
                <p className="text-[10px] mt-0.5" style={{ color: "var(--ink-muted)" }}>
                  {c.channel}
                </p>
              </div>
              <span
                className="text-[10px] px-1.5 py-0.5 rounded shrink-0"
                style={{
                  background: c.status === "Active" ? "#E8F5EE" : "var(--paper-dark)",
                  color: c.status === "Active" ? "var(--health-green)" : "var(--ink-muted)",
                }}
              >
                {c.status}
              </span>
            </div>
            <div className="flex gap-4 text-[11px]" style={{ color: "var(--ink-muted)" }}>
              <span>
                Spend:{" "}
                <strong style={{ color: "var(--forest)" }}>${c.spend.toLocaleString()}</strong>
              </span>
              <span>
                Leads: <strong style={{ color: "var(--forest)" }}>{c.leads}</strong>
              </span>
              <span>
                CPL:{" "}
                <strong
                  style={{ color: c.cpl > 100 ? "var(--health-amber)" : "var(--health-green)" }}
                >
                  ${c.cpl}
                </strong>
              </span>
            </div>
          </div>
        ))}
      </div>
      <InsightBanner
        text="LinkedIn spend is generating CPL of $178 vs email nurture at $13. Budget reallocation from LinkedIn to email nurture could yield 3x more MQLs at same spend."
        action="Pause LinkedIn campaign. Reallocate $2K to email nurture. Review in 2 weeks."
      />
    </div>
  );
}

function SalesDept() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <MetricCard label="Pipeline Value" value="$840K" sub="48 active deals" positive />
        <MetricCard label="Win Rate" value="28%" sub="Q2 YTD" />
        <MetricCard label="Avg Deal Size" value="$17.5K" sub="+12% vs Q1" positive />
        <MetricCard label="YTD Revenue" value="$1.74M" sub="Target: $2.0M" />
      </div>
      <SectionTitle>Pipeline by Stage</SectionTitle>
      <div className="space-y-2">
        {[
          { stage: "Discovery", deals: 18, value: 315000 },
          { stage: "Demo / Evaluation", deals: 12, value: 210000 },
          { stage: "Proposal", deals: 9, value: 157500 },
          { stage: "Negotiation", deals: 5, value: 87500 },
          { stage: "Won", deals: 4, value: 70000 },
        ].map((s) => (
          <div
            key={s.stage}
            className="rounded-lg p-3.5 flex items-center gap-4"
            style={{ background: "var(--card)", border: "1px solid var(--border)" }}
          >
            <div className="w-28 shrink-0">
              <p className="text-xs font-semibold" style={{ color: "var(--forest)" }}>
                {s.stage}
              </p>
              <p className="text-[10px]" style={{ color: "var(--ink-muted)" }}>
                {s.deals} deals
              </p>
            </div>
            <div className="flex-1">
              <div
                className="h-1.5 rounded-full overflow-hidden"
                style={{ background: "var(--border)" }}
              >
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${(s.value / 315000) * 100}%`,
                    background: s.stage === "Won" ? "var(--health-green)" : "var(--forest)",
                  }}
                />
              </div>
            </div>
            <span className="text-xs font-bold shrink-0" style={{ color: "var(--forest)" }}>
              ${(s.value / 1000).toFixed(0)}K
            </span>
          </div>
        ))}
      </div>
      <InsightBanner
        text="9 deals have been in Proposal stage for 30+ days without movement. Average deal cycle extended by 8 days vs Q1. Follow-up cadence gaps detected in 6 accounts."
        action="Run deal acceleration review. Set 72-hour follow-up rule for Proposal stage."
      />
    </div>
  );
}

function CSDept() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <MetricCard label="Portfolio ARR" value="$1.81M" sub="32 accounts" />
        <MetricCard label="At-Risk ARR" value="$780K" sub="5 accounts" alert />
        <MetricCard label="Avg Health Score" value="67" sub="Target: 78" alert />
        <MetricCard label="QBRs Scheduled" value="6 / 12" sub="Q2 coverage" alert />
      </div>
      <SectionTitle>Renewal Pipeline — Next 90 Days</SectionTitle>
      <div className="space-y-2">
        {[
          { name: "Vantage Telecom", arr: 540000, days: 11, confidence: "Low", health: 31 },
          { name: "MedCore Health", arr: 310000, days: 28, confidence: "Medium", health: 54 },
          { name: "Luminos Retail", arr: 88000, days: 63, confidence: "High", health: 68 },
        ].map((r) => (
          <div
            key={r.name}
            className="rounded-lg p-3.5 flex items-center gap-4"
            style={{ background: "var(--card)", border: "1px solid var(--border)" }}
          >
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold" style={{ color: "var(--forest)" }}>
                {r.name}
              </p>
              <p className="text-[10px]" style={{ color: "var(--ink-muted)" }}>
                ${(r.arr / 1000).toFixed(0)}K ARR · {r.days}d remaining
              </p>
            </div>
            <span
              className="text-[10px] font-medium px-2 py-0.5 rounded shrink-0"
              style={{
                background:
                  r.confidence === "High"
                    ? "#E8F5EE"
                    : r.confidence === "Medium"
                      ? "#FFF3E0"
                      : "#FDECEC",
                color:
                  r.confidence === "High"
                    ? "var(--health-green)"
                    : r.confidence === "Medium"
                      ? "var(--health-amber)"
                      : "var(--health-red)",
              }}
            >
              {r.confidence} confidence
            </span>
          </div>
        ))}
      </div>
      <InsightBanner
        text="$628K ARR is renewing in under 30 days with Low or Medium confidence. Vantage Telecom is 11 days out with health score of 31 and no QBR on calendar."
        action="Escalate Vantage Telecom to VP CS today. Book emergency QBR this week."
      />
    </div>
  );
}

function ProductDept() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <MetricCard label="Active Features in Sprint" value="14" />
        <MetricCard label="Feature Requests (Open)" value="83" sub="42 from CS" />
        <MetricCard label="Adoption — Core Features" value="61%" sub="Target: 75%" alert />
        <MetricCard label="Next Release" value="Jun 12" />
      </div>
      <SectionTitle>Roadmap — Q2 / Q3</SectionTitle>
      <div className="space-y-2">
        {[
          {
            name: "AI Insight Layer v2",
            phase: "In Sprint",
            priority: "P0",
            requestedBy: "CS + Sales",
          },
          {
            name: "Analytics Dashboard Beta",
            phase: "In Sprint",
            priority: "P0",
            requestedBy: "5 enterprise accounts",
          },
          {
            name: "SSO / SAML Integration",
            phase: "Next Sprint",
            priority: "P1",
            requestedBy: "MedCore, Vantage",
          },
          {
            name: "Bulk API Operations",
            phase: "Backlog",
            priority: "P1",
            requestedBy: "Engineering",
          },
          {
            name: "White-label Portal",
            phase: "Backlog",
            priority: "P2",
            requestedBy: "BD pipeline",
          },
        ].map((f) => (
          <div
            key={f.name}
            className="rounded-lg p-3.5 flex items-center gap-4"
            style={{ background: "var(--card)", border: "1px solid var(--border)" }}
          >
            <div className="flex-1">
              <p className="text-xs font-semibold" style={{ color: "var(--forest)" }}>
                {f.name}
              </p>
              <p className="text-[10px] mt-0.5" style={{ color: "var(--ink-muted)" }}>
                Requested by: {f.requestedBy}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span
                className="text-[10px] px-1.5 py-0.5 rounded font-bold"
                style={{ background: "var(--paper-dark)", color: "var(--forest)" }}
              >
                {f.priority}
              </span>
              <span
                className="text-[10px] px-1.5 py-0.5 rounded"
                style={{
                  background: f.phase === "In Sprint" ? "#E8F5EE" : "var(--paper-dark)",
                  color: f.phase === "In Sprint" ? "var(--health-green)" : "var(--ink-muted)",
                }}
              >
                {f.phase}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function EngineeringDept() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <MetricCard label="Sprint Velocity" value="42 pts" sub="Down from 58 pts" alert />
        <MetricCard label="Open PRs" value="18" sub="4 blocked > 5 days" alert />
        <MetricCard label="Tech Debt Score" value="34 / 100" sub="High urgency: 6 items" alert />
        <MetricCard label="Deployment Frequency" value="4.2 / wk" sub="Target: 5 / wk" />
      </div>
      <SectionTitle>Infrastructure Health</SectionTitle>
      <div className="space-y-2">
        {[
          {
            name: "VPS Stack (Hostinger)",
            uptime: 99.94,
            containers: "4 healthy",
            network: "iw-public, iw-cognition, iw-spine",
          },
          {
            name: "Cloudflare Workers (11)",
            uptime: 99.99,
            containers: "11 workers",
            network: "Edge — global",
          },
          {
            name: "Spine / Memory Layer",
            uptime: 99.91,
            containers: "Redis + Vector DB",
            network: "iw-spine",
          },
        ].map((inf) => (
          <div
            key={inf.name}
            className="rounded-lg p-3.5"
            style={{ background: "var(--card)", border: "1px solid var(--border)" }}
          >
            <div className="flex items-center justify-between mb-1">
              <p className="text-xs font-semibold" style={{ color: "var(--forest)" }}>
                {inf.name}
              </p>
              <span className="text-xs font-bold" style={{ color: "var(--health-green)" }}>
                {inf.uptime}% up
              </span>
            </div>
            <p className="text-[10px]" style={{ color: "var(--ink-muted)" }}>
              {inf.containers} · {inf.network}
            </p>
          </div>
        ))}
      </div>
      <InsightBanner
        text="Sprint velocity has dropped 28% over 2 sprints. Root causes: 4 PRs blocked on external dependency review, 3 engineers context-switching across 5+ concurrent tickets."
        action="Reduce WIP limit to 2 per engineer. Unblock the 4 stale PRs in today's standup."
      />
    </div>
  );
}

function FinanceDept() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <MetricCard label="MRR" value="$145K" sub="+8% MoM" positive />
        <MetricCard label="ARR" value="$1.74M" sub="Target: $2.4M" />
        <MetricCard label="YTD Revenue" value="$612K" sub="vs $490K last year" positive />
        <MetricCard label="Gross Margin" value="68%" sub="Target: 72%" />
      </div>
      <SectionTitle>Cost Breakdown by Department</SectionTitle>
      <div className="space-y-2">
        {[
          { dept: "Engineering", cost: 84000, budget: 90000 },
          { dept: "Marketing", cost: 18400, budget: 15000 },
          { dept: "Sales", cost: 31200, budget: 35000 },
          { dept: "Customer Success", cost: 24800, budget: 26000 },
          { dept: "IT & Infrastructure", cost: 7840, budget: 8000 },
          { dept: "Operations", cost: 6200, budget: 7000 },
        ].map((d) => {
          const over = d.cost > d.budget;
          return (
            <div
              key={d.dept}
              className="rounded-lg p-3.5 flex items-center gap-4"
              style={{ background: "var(--card)", border: "1px solid var(--border)" }}
            >
              <div className="w-40 shrink-0">
                <p className="text-xs font-semibold" style={{ color: "var(--forest)" }}>
                  {d.dept}
                </p>
              </div>
              <div className="flex-1">
                <div
                  className="h-1.5 rounded-full overflow-hidden"
                  style={{ background: "var(--border)" }}
                >
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.min((d.cost / d.budget) * 100, 100)}%`,
                      background: over ? "var(--health-red)" : "var(--forest-light)",
                    }}
                  />
                </div>
              </div>
              <div className="text-right shrink-0">
                <span
                  className="text-xs font-bold"
                  style={{ color: over ? "var(--health-red)" : "var(--forest)" }}
                >
                  ${(d.cost / 1000).toFixed(1)}K
                </span>
                <span className="text-[10px] ml-1" style={{ color: "var(--ink-muted)" }}>
                  / ${(d.budget / 1000).toFixed(0)}K
                </span>
              </div>
            </div>
          );
        })}
      </div>
      <InsightBanner
        text="Marketing is over budget by 23%. Tool cost has increased $2.1K vs last quarter. ARR growth rate is outpacing CAC — a positive efficiency signal."
        action="Review marketing spend with CMO. Identify over-budget line items for reallocation."
      />
    </div>
  );
}

function HRDept() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <MetricCard label="Team Size" value="12 FTEs" sub="+ 3 contractors" />
        <MetricCard label="Open Positions" value="4" sub="2 Engineering, 1 CS, 1 Sales" />
        <MetricCard label="Consulting Utilization" value="85%" sub="Target: 88%" />
        <MetricCard label="Implementation Util." value="90%" sub="Target: 90%" positive />
      </div>
      <SectionTitle>Hiring Pipeline</SectionTitle>
      <div className="space-y-2">
        {[
          { role: "Senior Backend Engineer", stage: "Final Interview", candidates: 2 },
          { role: "Customer Success Manager", stage: "Phone Screen", candidates: 6 },
          { role: "Frontend Engineer", stage: "Technical Assessment", candidates: 4 },
          { role: "Sales Development Rep", stage: "Sourcing", candidates: 0 },
        ].map((h) => (
          <div
            key={h.role}
            className="rounded-lg p-3.5 flex items-center gap-4"
            style={{ background: "var(--card)", border: "1px solid var(--border)" }}
          >
            <div className="flex-1">
              <p className="text-xs font-semibold" style={{ color: "var(--forest)" }}>
                {h.role}
              </p>
              <p className="text-[10px] mt-0.5" style={{ color: "var(--ink-muted)" }}>
                {h.stage}
              </p>
            </div>
            <span
              className="text-xs font-bold shrink-0"
              style={{ color: h.candidates === 0 ? "var(--health-red)" : "var(--forest)" }}
            >
              {h.candidates} candidate{h.candidates !== 1 ? "s" : ""}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function BIDept() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <MetricCard label="Active Data Sources" value="14 of 21" />
        <MetricCard label="Dashboards Live" value="9" />
        <MetricCard label="AI Insight Accuracy" value="87%" sub="Last 30 days" positive />
        <MetricCard label="Data Lag" value="< 4 min" sub="Real-time target: 5 min" positive />
      </div>
      <SectionTitle>Cross-Department Signals</SectionTitle>
      <div className="space-y-2">
        {[
          {
            signal: "Marketing ↔ Sales",
            finding:
              "MQL volume up but Sales qualified rate dropped from 62% to 41%. Lead quality mismatch.",
            severity: "High",
          },
          {
            signal: "CS ↔ Product",
            finding:
              "18 feature requests from at-risk accounts unaddressed for 60+ days. Correlated with churn signal.",
            severity: "High",
          },
          {
            signal: "Engineering ↔ Product",
            finding:
              "Sprint velocity decline correlates with 34% increase in unplanned engineering work from CS escalations.",
            severity: "Medium",
          },
          {
            signal: "Finance ↔ Sales",
            finding:
              "Average deal size trending up but time-to-close extended. Net revenue efficiency unchanged.",
            severity: "Low",
          },
        ].map((s) => (
          <div
            key={s.signal}
            className="rounded-lg p-3.5"
            style={{ background: "var(--card)", border: "1px solid var(--border)" }}
          >
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-[10px] font-bold" style={{ color: "var(--gold)" }}>
                {s.signal}
              </span>
              <span
                className="text-[10px] px-1.5 py-0.5 rounded"
                style={{
                  background:
                    s.severity === "High"
                      ? "#FDECEC"
                      : s.severity === "Medium"
                        ? "#FFF3E0"
                        : "var(--paper-dark)",
                  color:
                    s.severity === "High"
                      ? "var(--health-red)"
                      : s.severity === "Medium"
                        ? "var(--health-amber)"
                        : "var(--ink-muted)",
                }}
              >
                {s.severity}
              </span>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: "var(--forest)" }}>
              {s.finding}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function ITDept() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <MetricCard label="Tools Managed" value="21" sub="8 departments served" />
        <MetricCard label="Monthly Tool Cost" value="$7,840" sub="Budget: $8,000" positive />
        <MetricCard label="Security Posture" value="Good" sub="No open CVEs" positive />
        <MetricCard label="Integration Health" value="94%" sub="1 degraded" />
      </div>
      <SectionTitle>Connected Systems Status</SectionTitle>
      <div className="grid grid-cols-2 gap-2">
        {[
          { name: "Slack", status: "Connected", health: "Healthy" },
          { name: "Salesforce", status: "Connected", health: "Healthy" },
          { name: "Zendesk", status: "Connected", health: "Healthy" },
          { name: "Google Workspace", status: "Connected", health: "Healthy" },
          { name: "HubSpot", status: "Pending", health: "Setup" },
          { name: "Telegram", status: "Pending", health: "Setup" },
          { name: "WhatsApp", status: "Pending", health: "Setup" },
          { name: "n8n Workflows", status: "Connected", health: "Healthy" },
        ].map((sys) => (
          <div
            key={sys.name}
            className="rounded-lg p-3 flex items-center justify-between"
            style={{ background: "var(--card)", border: "1px solid var(--border)" }}
          >
            <p className="text-xs font-semibold" style={{ color: "var(--forest)" }}>
              {sys.name}
            </p>
            <div className="flex items-center gap-1.5">
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ background: sys.health === "Healthy" ? "#2D7A4F" : "#B8943F" }}
              />
              <span
                className="text-[10px]"
                style={{
                  color: sys.health === "Healthy" ? "var(--health-green)" : "var(--health-amber)",
                }}
              >
                {sys.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function OpsDept() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <MetricCard label="Active Workflows" value="34" sub="Powered by n8n + Hermes" />
        <MetricCard label="Automation Rate" value="67%" sub="of repeatable tasks" positive />
        <MetricCard label="Process Efficiency" value="78 / 100" />
        <MetricCard label="SLA Compliance" value="96.2%" positive />
      </div>
      <SectionTitle>Workflow Performance</SectionTitle>
      <div className="space-y-2">
        {[
          { name: "Account Health Score Recalc", runs: "Daily", success: 99.8, execTime: "42s" },
          { name: "CRM ↔ Spine Data Sync", runs: "Every 15 min", success: 97.4, execTime: "8s" },
          { name: "Renewal Alert Distribution", runs: "Daily", success: 100, execTime: "3s" },
          { name: "AI Insight Generation", runs: "Every 6 hrs", success: 94.1, execTime: "180s" },
        ].map((w) => (
          <div
            key={w.name}
            className="rounded-lg p-3.5 flex items-center gap-4"
            style={{ background: "var(--card)", border: "1px solid var(--border)" }}
          >
            <div className="flex-1">
              <p className="text-xs font-semibold" style={{ color: "var(--forest)" }}>
                {w.name}
              </p>
              <p className="text-[10px] mt-0.5" style={{ color: "var(--ink-muted)" }}>
                {w.runs} · avg {w.execTime}
              </p>
            </div>
            <span
              className="text-xs font-bold"
              style={{
                color:
                  w.success >= 99
                    ? "var(--health-green)"
                    : w.success >= 95
                      ? "var(--health-amber)"
                      : "var(--health-red)",
              }}
            >
              {w.success}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function PartnershipsDept() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <MetricCard label="Active Partners" value="8" sub="3 co-sell, 5 referral" />
        <MetricCard label="Partner Pipeline" value="$210K" />
        <MetricCard label="Co-sell Deals" value="3 active" />
        <MetricCard label="Partner NPS" value="62" />
      </div>
      <SectionTitle>Partner Portfolio</SectionTitle>
      <div className="space-y-2">
        {[
          { name: "CloudPartner Inc.", type: "Co-sell", pipeline: 90000, status: "Active" },
          { name: "TechAlliance Group", type: "Co-sell", pipeline: 70000, status: "Active" },
          { name: "Catalyst Consulting", type: "Referral", pipeline: 32000, status: "Active" },
          {
            name: "DataBridge Solutions",
            type: "Referral",
            pipeline: 18000,
            status: "Negotiating",
          },
        ].map((p) => (
          <div
            key={p.name}
            className="rounded-lg p-3.5 flex items-center gap-4"
            style={{ background: "var(--card)", border: "1px solid var(--border)" }}
          >
            <div className="flex-1">
              <p className="text-xs font-semibold" style={{ color: "var(--forest)" }}>
                {p.name}
              </p>
              <p className="text-[10px] mt-0.5" style={{ color: "var(--ink-muted)" }}>
                {p.type}
              </p>
            </div>
            <span className="text-xs font-bold" style={{ color: "var(--forest)" }}>
              ${(p.pipeline / 1000).toFixed(0)}K
            </span>
            <span
              className="text-[10px] px-1.5 py-0.5 rounded"
              style={{ background: "var(--paper-dark)", color: "var(--ink-muted)" }}
            >
              {p.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
