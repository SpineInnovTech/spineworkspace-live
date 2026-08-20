"use client";

import { useEffect, useRef, useState } from "react";
import {
  MessageSquarePlus,
  Cpu,
  ShieldCheck,
  GitMerge,
  LayoutGrid,
  Lock,
  Info,
  AlertCircle,
  TrendingUp,
  CheckCircle2,
  Clock,
  BarChart2,
  Users,
  Bot,
  TableProperties,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ── Scroll reveal hook ───────────────────────────────────────────────────────
function useScrollReveal() {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>(".reveal");
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("revealed");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

// ── Twin capabilities ────────────────────────────────────────────────────────
const twinCapabilities = [
  "Assembling context from multiple systems",
  "Linking records, conversations, and documents",
  "Preparing daily and weekly work briefs",
  "Investigating risks and exceptions",
  "Drafting communication",
  "Preparing meetings and follow-ups",
  "Coordinating multi-tool actions",
  "Detecting failures or missing information",
  "Preparing evidence-backed recommendations",
  "Returning completed outcomes for review",
];

const governanceItems = [
  { label: "Connected applications", icon: GitMerge },
  { label: "Available capabilities", icon: LayoutGrid },
  { label: "User and role access", icon: Lock },
  { label: "Write permissions", icon: ShieldCheck },
  { label: "Approval requirements", icon: MessageSquarePlus },
  { label: "Execution authority", icon: Cpu },
];

// ── Canvas block demo ────────────────────────────────────────────────────────
type BlockType = "callout" | "kpi" | "table" | "chart" | "twin";

const BLOCK_TABS: { key: BlockType; label: string; icon: React.ElementType }[] = [
  { key: "callout", label: "Callout", icon: AlertCircle },
  { key: "kpi", label: "KPI Strip", icon: TrendingUp },
  { key: "table", label: "Table", icon: TableProperties },
  { key: "chart", label: "Chart", icon: BarChart2 },
  { key: "twin", label: "Ask Twin", icon: Bot },
];

// Bar chart data
const PIPELINE_DATA = [
  { label: "Prospect", value: 85, color: "bg-primary/40" },
  { label: "Discovery", value: 62, color: "bg-primary/55" },
  { label: "Proposal", value: 45, color: "bg-primary/70" },
  { label: "Negotiation", value: 30, color: "bg-primary/85" },
  { label: "Won", value: 18, color: "bg-primary" },
];

function CalloutBlock() {
  return (
    <div className="space-y-3 animate-fade-up">
      <div className="flex items-start gap-2.5 rounded-lg border border-blue-500/20 bg-blue-500/5 p-3">
        <Info className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-foreground/85">
          <span className="font-semibold">Info</span> — This canvas is projected from the Spine. All
          blocks are RBAC-filtered before rendering.
        </p>
      </div>
      <div className="flex items-start gap-2.5 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
        <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-foreground/85">
          <span className="font-semibold">Alert</span> — Acme Corp renewal requires approval before
          stage advance. Due in 3 days.
        </p>
      </div>
      <div className="flex items-start gap-2.5 rounded-lg border border-green-500/20 bg-green-500/5 p-3">
        <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-foreground/85">
          <span className="font-semibold">Tip</span> — Deals closing this month with no activity in
          7+ days are highlighted in the table below.
        </p>
      </div>
    </div>
  );
}

function KpiBlock() {
  return (
    <div className="animate-fade-up space-y-3">
      <p className="text-xs text-muted-foreground font-mono">
        kpi_strip · formula-bound · RBAC post-filter
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          {
            label: "Open Pipeline",
            value: "$571K",
            sub: "+12% MoM",
            icon: TrendingUp,
            color: "text-primary",
          },
          {
            label: "Deals Closing",
            value: "5",
            sub: "this month",
            icon: Clock,
            color: "text-foreground",
          },
          {
            label: "Win Rate",
            value: "68%",
            sub: "last 90 days",
            icon: CheckCircle2,
            color: "text-green-500 dark:text-green-400",
          },
          {
            label: "Avg Deal Size",
            value: "$114K",
            sub: "+$8K vs Q2",
            icon: LayoutGrid,
            color: "text-muted-foreground",
          },
        ].map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="rounded-lg border border-border bg-card p-4">
              <div className="flex items-center gap-1.5 mb-2">
                <Icon className={cn("w-3.5 h-3.5", k.color)} />
                <p className="text-[11px] text-muted-foreground">{k.label}</p>
              </div>
              <p className={cn("text-2xl font-bold", k.color)}>{k.value}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">{k.sub}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TableBlock() {
  const rows = [
    {
      deal: "Acme Corp Renewal",
      stage: "Negotiation",
      value: "$142K",
      owner: "J. Rivera",
      status: "Active",
    },
    {
      deal: "Globex Expansion",
      stage: "Proposal",
      value: "$88K",
      owner: "M. Chen",
      status: "Active",
    },
    {
      deal: "Initech Migration",
      stage: "Discovery",
      value: "$55K",
      owner: "S. Park",
      status: "Blocked",
    },
    {
      deal: "Umbrella Pilot",
      stage: "Closed Won",
      value: "$210K",
      owner: "J. Rivera",
      status: "Done",
    },
  ];
  return (
    <div className="animate-fade-up space-y-2">
      <p className="text-xs text-muted-foreground font-mono">
        table · entity: deals · filter: owner=me AND status != lost · margin OMITTED
      </p>
      <div className="overflow-hidden rounded-lg border border-border text-sm">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
              <th className="px-4 py-2">Deal</th>
              <th className="px-4 py-2 hidden sm:table-cell">Stage</th>
              <th className="px-4 py-2">Value</th>
              <th className="px-4 py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr
                key={r.deal}
                className="border-b border-border/60 last:border-0 hover:bg-muted/30 transition-colors cursor-pointer"
              >
                <td className="px-4 py-2.5">
                  <p className="font-medium">{r.deal}</p>
                  <p className="text-xs text-muted-foreground">{r.owner}</p>
                </td>
                <td className="px-4 py-2.5 text-muted-foreground hidden sm:table-cell">
                  {r.stage}
                </td>
                <td className="px-4 py-2.5 font-semibold">{r.value}</td>
                <td className="px-4 py-2.5">
                  <span
                    className={cn(
                      "text-xs px-2 py-0.5 rounded-full font-medium",
                      r.status === "Active"
                        ? "bg-primary/10 text-primary"
                        : r.status === "Blocked"
                          ? "bg-red-500/10 text-red-500"
                          : "bg-green-500/10 text-green-600 dark:text-green-400"
                    )}
                  >
                    {r.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ChartBlock() {
  return (
    <div className="animate-fade-up space-y-2">
      <p className="text-xs text-muted-foreground font-mono">
        chart · type: bar · entity: deals · group_by: stage · measure: count
      </p>
      <div className="rounded-lg border border-border bg-card p-5">
        <p className="text-sm font-semibold text-foreground mb-4">Pipeline by Stage</p>
        <div className="space-y-3">
          {PIPELINE_DATA.map((bar) => (
            <div key={bar.label} className="flex items-center gap-3">
              <span className="text-xs text-muted-foreground w-20 flex-shrink-0 text-right">
                {bar.label}
              </span>
              <div className="flex-1 bg-muted/40 rounded-full h-4 overflow-hidden">
                <div
                  className={cn("h-full rounded-full transition-all duration-700", bar.color)}
                  style={{ width: `${bar.value}%` }}
                />
              </div>
              <span className="text-xs font-medium text-foreground w-6 text-right">
                {Math.round(bar.value / 5)}
              </span>
            </div>
          ))}
        </div>
        <p className="text-[11px] text-muted-foreground mt-4 border-t border-border/60 pt-3">
          Evaluated post-RBAC · CRO sees value totals · Sales Rep sees count only
        </p>
      </div>
    </div>
  );
}

function TwinInlineBlock() {
  const messages = [
    { role: "user", text: "What is the risk on the Acme renewal?" },
    {
      role: "twin",
      text: "Acme Corp renewal closes Aug 15. No signed NDA on file. Last stakeholder contact was 9 days ago. Similar deals with >7 day gaps have a 34% higher churn rate. Recommend: schedule a call and request NDA before advancing to Negotiation.",
    },
    { role: "user", text: "Draft a follow-up email to Jordan at Acme." },
    {
      role: "twin",
      text: 'Draft ready. Subject: "Next steps on IntegrateWise renewal." Requires your approval before send — proposal queued in inbox.',
    },
  ];
  return (
    <div className="animate-fade-up space-y-2">
      <p className="text-xs text-muted-foreground font-mono">
        twin_panel · session-scoped · write_mode: proposal_only · memory: agent
      </p>
      <div className="rounded-lg border border-border bg-card overflow-hidden">
        <div className="flex items-center gap-2 px-4 py-2.5 border-b border-border bg-muted/30">
          <Bot className="w-4 h-4 text-primary" />
          <span className="text-xs font-medium text-foreground">Twin · Pipeline context</span>
          <span className="ml-auto text-[10px] text-muted-foreground">
            session-scoped · no writes without approval
          </span>
        </div>
        <div className="p-4 space-y-3 max-h-52 overflow-y-auto">
          {messages.map((m, i) => (
            <div
              key={i}
              className={cn("flex gap-2", m.role === "user" ? "justify-end" : "justify-start")}
            >
              {m.role === "twin" && (
                <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Bot className="w-3.5 h-3.5 text-primary" />
                </div>
              )}
              <div
                className={cn(
                  "text-xs rounded-lg px-3 py-2 max-w-[80%] leading-relaxed",
                  m.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted/60 text-foreground border border-border/60"
                )}
              >
                {m.text}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── App category logos in Spine section ──────────────────────────────────────
const SPINE_APPS = [
  { slug: "salesforce", name: "Salesforce" },
  { slug: "slack", name: "Slack" },
  { slug: "github", name: "GitHub" },
  { slug: "stripe", name: "Stripe" },
  { slug: "jira", name: "Jira" },
  { slug: "zendesk", name: "Zendesk" },
  { slug: "notion", name: "Notion" },
  { slug: "datadog", name: "Datadog" },
];

function logoUrl(slug: string) {
  return `https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/${slug}/default.svg`;
}

// ── Main component ────────────────────────────────────────────────────────────
export function Features() {
  const [activeBlock, setActiveBlock] = useState<BlockType>("callout");
  useScrollReveal();

  return (
    <section className="py-24 bg-background border-t border-border">
      <div className="max-w-6xl mx-auto px-6 space-y-20">
        {/* Twin and Co-worker */}
        <div className="grid md:grid-cols-2 gap-12 items-start reveal">
          <div className="space-y-5">
            <p className="text-xs font-semibold text-primary uppercase tracking-widest">
              Twin and Co-worker
            </p>
            <h2 className="text-3xl font-bold text-balance">
              AI that starts with the situation — not a blank chat.
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Your Twin understands who you are, what you are responsible for, which tools you can
              access, what work is active, what changed recently, which people and records are
              involved, what has already been decided, and which actions are permitted.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-2">
              {[
                {
                  step: "Ask",
                  desc: "Request an explanation, summary, investigation, comparison, or recommendation.",
                },
                {
                  step: "Assign",
                  desc: "Give the Twin an objective and let it coordinate the heavy lifting.",
                },
                {
                  step: "Approve",
                  desc: "Review the proposed plan and intended changes before execution.",
                },
                {
                  step: "Track",
                  desc: "See whether work is queued, running, blocked, completed, or reconciled.",
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="p-4 rounded-lg border border-border bg-card space-y-1 hover:border-primary/30 transition-colors"
                >
                  <p className="text-xs font-semibold text-primary">{item.step}</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-border bg-card p-6 space-y-4">
            <p className="text-sm font-semibold text-foreground">What the Co-worker handles</p>
            <p className="text-xs text-muted-foreground">
              Less application operation. More human judgment.
            </p>
            <ul className="space-y-2">
              {twinCapabilities.map((item, i) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-sm text-muted-foreground animate-fade-up"
                  style={{ animationDelay: `${i * 40}ms` }}
                >
                  <span className="w-1 h-1 rounded-full bg-primary mt-2 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
            <p className="text-xs text-muted-foreground border-t border-border pt-4 leading-relaxed">
              You remain responsible for judgment, approval, and authority. The system handles
              coordination, repetition, context assembly, and operational follow-through.
            </p>
          </div>
        </div>

        {/* Canvas Block Demo */}
        <div className="space-y-5 reveal">
          <div className="text-center space-y-2">
            <p className="text-xs font-semibold text-primary uppercase tracking-widest">
              Canvas Block Types
            </p>
            <h3 className="text-2xl font-bold text-balance">
              Every canvas is composed of typed blocks.
            </h3>
            <p className="text-sm text-muted-foreground max-w-xl mx-auto text-pretty">
              Callouts, KPI strips, tables, charts, and the Twin panel — defined as JSONB, rendered
              by the Projection Engine, shaped per role.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card overflow-hidden">
            {/* Block type tabs */}
            <div className="flex items-center gap-1 px-4 py-3 border-b border-border bg-muted/30 overflow-x-auto">
              {BLOCK_TABS.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setActiveBlock(key)}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-all duration-200 flex-shrink-0",
                    activeBlock === key
                      ? "bg-background text-foreground shadow-sm border border-border/60"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              ))}
            </div>
            <div className="p-5">
              {activeBlock === "callout" && <CalloutBlock />}
              {activeBlock === "kpi" && <KpiBlock />}
              {activeBlock === "table" && <TableBlock />}
              {activeBlock === "chart" && <ChartBlock />}
              {activeBlock === "twin" && <TwinInlineBlock />}
            </div>
          </div>
        </div>

        {/* Governance */}
        <div className="rounded-xl border border-border bg-card p-8 space-y-6 reveal">
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <p className="text-xs font-semibold text-primary uppercase tracking-widest">
                Governance
              </p>
              <h3 className="text-2xl font-bold text-balance">AI proposes. Humans decide.</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                IntegrateWise separates intelligence from authority. The Twin may observe, assemble
                context, investigate, draft, recommend, prepare an execution plan, request approval,
                and track approved work. The Twin cannot bypass workspace policy, governance,
                permission, or required approval.
              </p>
              <p className="text-sm font-medium text-foreground border-l-2 border-primary pl-3">
                Your work. Your context. Your approval.
              </p>
            </div>
            <div className="space-y-3">
              <p className="text-sm font-medium text-foreground mb-4">You control</p>
              <div className="grid grid-cols-2 gap-3">
                {governanceItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="flex items-center gap-2 p-3 rounded-lg bg-muted/30 border border-border hover:border-primary/30 transition-colors"
                    >
                      <Icon className="w-4 h-4 text-primary flex-shrink-0" />
                      <span className="text-sm text-foreground">{item.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Spine Network */}
        <div className="space-y-6 reveal">
          <div className="text-center space-y-3">
            <p className="text-xs font-semibold text-primary uppercase tracking-widest">
              IntegrateWise Spine Network
            </p>
            <h3 className="text-3xl font-bold text-balance">
              The connected engine behind the Workbench.
            </h3>
            <p className="text-muted-foreground max-w-2xl mx-auto text-sm leading-relaxed text-pretty">
              The Spine organizes every entity by app category (source), business domain (RBAC
              classification), and lifecycle stage (routing key) — so every projection is
              deterministic and every query is governed.
            </p>
          </div>

          {/* App category logos */}
          <div className="flex flex-wrap justify-center gap-4">
            {SPINE_APPS.map(({ slug, name }) => (
              <div key={slug} className="flex flex-col items-center gap-1.5 group">
                <div className="w-10 h-10 rounded-xl border border-border bg-card flex items-center justify-center group-hover:border-primary/40 transition-colors">
                  <img
                    src={logoUrl(slug)}
                    alt={name}
                    width={20}
                    height={20}
                    className="w-5 h-5 object-contain opacity-70 grayscale group-hover:opacity-100 group-hover:grayscale-0 transition-all"
                    loading="lazy"
                  />
                </div>
                <span className="text-[10px] text-muted-foreground">{name}</span>
              </div>
            ))}
            <div className="flex flex-col items-center gap-1.5">
              <div className="w-10 h-10 rounded-xl border border-dashed border-border bg-muted/20 flex items-center justify-center">
                <Users className="w-4 h-4 text-muted-foreground" />
              </div>
              <span className="text-[10px] text-muted-foreground">+100 more</span>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              "Maintain relationships between work and business context",
              "Expose permitted context to the Twin per RBAC role",
              "Coordinate approved capabilities across tools",
              "Preserve evidence and provenance of every action",
              "Track execution across tools and agents",
              "Reconcile outcomes back to canonical entities",
              "Resolve information from multiple connected systems",
              "Maintain continuity across applications and AI environments",
            ].map((capability) => (
              <div
                key={capability}
                className="p-4 rounded-lg border border-border bg-card text-xs text-muted-foreground leading-relaxed flex items-start gap-2 hover:border-primary/30 transition-colors"
              >
                <span className="w-1 h-1 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                {capability}
              </div>
            ))}
          </div>

          {/* Channel list */}
          <div className="text-center space-y-3 pt-4">
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
              Connect once. Meet your team inside the tools they already use.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {[
                "ChatGPT",
                "Claude",
                "Gemini",
                "Cursor",
                "Vercel",
                "GitHub",
                "Notion",
                "Coda",
                "MCP-compatible clients",
              ].map((channel) => (
                <span
                  key={channel}
                  className="text-xs px-3 py-1.5 rounded-full border border-border bg-muted/30 text-muted-foreground hover:border-primary/40 hover:text-foreground transition-colors"
                >
                  {channel}
                </span>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              Every channel connects to the same governed Spine Network. No channel receives its own
              disconnected copy of your organizational truth.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
