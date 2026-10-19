"use client";

import { useId, useState } from "react";
import {
  ArrowRight,
  Bot,
  Building2,
  Check,
  HelpCircle,
  Info,
  Layers,
  Minus,
  Plus,
  ShieldCheck,
  Sliders,
  Sparkles,
  Workflow,
} from "lucide-react";
import { SITE_LINKS } from "@/lib/site-links";

interface ToolOption {
  id: string;
  name: string;
  category: string;
  iconBg: string;
}

const AVAILABLE_TOOLS: ToolOption[] = [
  { id: "salesforce", name: "Salesforce CRM", category: "CRM & Revenue", iconBg: "#00A1E0" },
  { id: "hubspot", name: "HubSpot", category: "CRM & Marketing", iconBg: "#FF7A59" },
  { id: "zendesk", name: "Zendesk", category: "Customer Support", iconBg: "#03363D" },
  { id: "jira", name: "Atlassian Jira", category: "Engineering & Issues", iconBg: "#0052CC" },
  { id: "github", name: "GitHub", category: "Dev & Code", iconBg: "#24292E" },
  { id: "slack", name: "Slack", category: "Communications", iconBg: "#4A154B" },
  { id: "stripe", name: "Stripe", category: "Billing & Finance", iconBg: "#635BFF" },
  { id: "linear", name: "Linear", category: "Issue Tracking", iconBg: "#5E6AD2" },
  { id: "notion", name: "Notion", category: "Knowledge & Docs", iconBg: "#000000" },
  { id: "google-workspace", name: "Google Workspace", category: "Docs & Drive", iconBg: "#4285F4" },
];

const FAQS = [
  {
    q: "How do connected tools differ from MCP tools or capabilities?",
    a: "A single Model Context Protocol (MCP) server or CRM connector can expose dozens of individual tool functions (e.g. search, inspect, mutate, escalate). We meter the authorized source connection, not the count of discovered API verbs. You can call as many functions as your provider supports without paying per-verb penalties.",
  },
  {
    q: "What is a managed sync stream?",
    a: "A sync stream is an active high-frequency background replication pipeline (e.g. 5-minute polling or webhook ingest) that continuously mirrors provider mutations into the operational Business Context Spine. Standard 15-minute sync passes are included at no extra charge.",
  },
  {
    q: "Is a credit card required for the Free tier?",
    a: "No. The Free tier requires only a verified email or SSO authentication via One Access. It is permanently free for individual operators exploring host-connected discovery.",
  },
  {
    q: "Can I bring my own AI host subscriptions?",
    a: "Yes. External AI hosts such as ChatGPT (Plus/Team/Enterprise), Claude (Pro/Team), and Cursor connect directly via Spine Network MCP using your existing accounts and API keys. We do not apply inference surcharges to your host's native intelligence.",
  },
  {
    q: "How does the Human Approval Gate protect my external tools?",
    a: "Every mutating capability dispatch requires an explicit human authorization signature before Hermes executes the action. Read operations follow your verified role permissions, while write operations fail closed without a minted approval token.",
  },
];

export function PricingCalculator() {
  const [billingInterval, setBillingInterval] = useState<"monthly" | "annual">("monthly");
  const [userCount, setUserCount] = useState<number>(5);
  const [selectedTools, setSelectedTools] = useState<string[]>([
    "salesforce",
    "github",
    "slack",
  ]);
  const [syncStreams, setSyncStreams] = useState<number>(2);
  const [highCapacityTwin, setHighCapacityTwin] = useState<boolean>(false);

  const toggleTool = (id: string) => {
    setSelectedTools((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  };

  // Pricing formula:
  // Base: $29/user/month
  // Connected Tools: $15/tool/month
  // High-frequency sync streams: $10/stream/month
  // Twin high capacity: $49/month
  const baseUserCost = userCount * 29;
  const toolsCost = selectedTools.length * 15;
  const syncCost = syncStreams * 10;
  const twinCost = highCapacityTwin ? 49 : 0;
  const rawMonthlyTotal = baseUserCost + toolsCost + syncCost + twinCost;
  const finalMonthlyTotal =
    billingInterval === "annual" ? Math.round(rawMonthlyTotal * 0.8) : rawMonthlyTotal;

  return (
    <div className="w-full">
      {/* Billing Interval Toggle */}
      <div className="flex justify-center items-center gap-3 my-8">
        <span
          className={`text-sm font-medium ${
            billingInterval === "monthly" ? "text-[var(--foreground)] font-semibold" : "text-[var(--muted)]"
          }`}
        >
          Monthly billing
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={billingInterval === "annual"}
          aria-label="Toggle annual billing discount"
          onClick={() =>
            setBillingInterval((prev) => (prev === "monthly" ? "annual" : "monthly"))
          }
          className="relative inline-flex h-7 w-13 shrink-0 cursor-pointer rounded-full border-2 border-transparent bg-[var(--line)] transition-colors duration-200 ease-in-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
        >
          <span
            className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-[var(--primary)] shadow-md ring-0 transition duration-200 ease-in-out ${
              billingInterval === "annual" ? "translate-x-6 bg-[var(--lime)]" : "translate-x-0"
            }`}
          />
        </button>
        <span
          className={`text-sm font-medium flex items-center gap-1.5 ${
            billingInterval === "annual" ? "text-[var(--foreground)] font-semibold" : "text-[var(--muted)]"
          }`}
        >
          Annual billing
          <span className="inline-block rounded-full bg-[var(--lime)]/15 border border-[var(--lime)]/30 px-2 py-0.5 text-[11px] font-mono font-bold text-[var(--lime)]">
            Save 20%
          </span>
        </span>
      </div>

      {/* 3 Core Plan Tiers */}
      <div className="grid gap-6 md:grid-cols-3 max-w-6xl mx-auto mb-16">
        {/* Tier 1: Free */}
        <div className="flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 sm:p-7 shadow-xs">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--muted)]">
                INDIVIDUAL &amp; DISCOVERY
              </span>
              <span className="rounded-full bg-[var(--line)] px-2.5 py-0.5 text-[11px] font-mono text-[var(--muted)]">
                Permanent
              </span>
            </div>
            <h3 className="text-2xl font-bold tracking-tight text-[var(--foreground)]">Free</h3>
            <p className="mt-2 text-sm text-[var(--muted)] min-h-[40px]">
              For individual operators exploring host-connected discovery and personal memory continuity.
            </p>

            <div className="mt-6 flex items-baseline gap-1">
              <span className="text-4xl font-black text-[var(--foreground)]">$0</span>
              <span className="text-sm text-[var(--muted)]">/ month</span>
            </div>
            <p className="text-xs text-[var(--muted)] mt-1">No credit card required</p>

            <ul className="mt-6 space-y-3 text-sm text-[var(--foreground)] border-t border-[var(--border)] pt-6">
              <li className="flex items-start gap-2.5">
                <Check className="h-4 w-4 shrink-0 text-[var(--lime)] mt-0.5" />
                <span><strong>1 AI Host Connection</strong> (ChatGPT, Claude, Cursor, Devin via Network MCP)</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="h-4 w-4 shrink-0 text-[var(--lime)] mt-0.5" />
                <span><strong>Up to 2 Connected Sources</strong> (e.g. GitHub + Slack)</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="h-4 w-4 shrink-0 text-[var(--lime)] mt-0.5" />
                <span><strong>5,000 Context Entities</strong> indexed in operational Spine</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="h-4 w-4 shrink-0 text-[var(--lime)] mt-0.5" />
                <span>Standard 15-minute background sync passes</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="h-4 w-4 shrink-0 text-[var(--lime)] mt-0.5" />
                <span>Governed Human Approval Gate for all mutations</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="h-4 w-4 shrink-0 text-[var(--lime)] mt-0.5" />
                <span>Shared Workbench (Table &amp; Canvas views)</span>
              </li>
            </ul>
          </div>

          <a
            href={SITE_LINKS.signup}
            className="mt-8 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 text-sm font-semibold text-[var(--foreground)] hover:bg-[var(--line)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
          >
            Start Free with One Access <ArrowRight className="h-4 w-4" />
          </a>
        </div>

        {/* Tier 2: Team & Pro (Interactive Calculator Highlight) */}
        <div className="relative flex flex-col justify-between rounded-xl border-2 border-[var(--primary)] bg-[var(--card)] p-6 sm:p-7 shadow-xl">
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[var(--primary)] px-3 py-0.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--primary-foreground)] shadow-xs">
            POPULAR · USAGE GOVERNED
          </div>

          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--primary)]">
                TEAM &amp; SCALE
              </span>
              <span className="rounded-full bg-[var(--primary)]/10 border border-[var(--primary)]/30 px-2.5 py-0.5 text-[11px] font-mono text-[var(--primary)]">
                Customizable
              </span>
            </div>
            <h3 className="text-2xl font-bold tracking-tight text-[var(--foreground)]">Team</h3>
            <p className="mt-2 text-sm text-[var(--muted)] min-h-[40px]">
              For teams operating with shared business context, role-scoped projections, and live sync streams.
            </p>

            <div className="mt-6 flex items-baseline gap-1">
              <span className="text-4xl font-black text-[var(--foreground)]">
                ${finalMonthlyTotal}
              </span>
              <span className="text-sm text-[var(--muted)]">/ month</span>
            </div>
            <p className="text-xs text-[var(--lime)] mt-1 font-medium">
              Calculated for {userCount} seats + {selectedTools.length} tools ({billingInterval})
            </p>

            <ul className="mt-6 space-y-3 text-sm text-[var(--foreground)] border-t border-[var(--border)] pt-6">
              <li className="flex items-start gap-2.5">
                <Check className="h-4 w-4 shrink-0 text-[var(--lime)] mt-0.5" />
                <span><strong>Multi-Host Connectivity</strong> (ChatGPT, Claude, Devin, Cursor simultaneously)</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="h-4 w-4 shrink-0 text-[var(--lime)] mt-0.5" />
                <span><strong>Metered Tool Connectors</strong> ($15/mo per system of record)</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="h-4 w-4 shrink-0 text-[var(--lime)] mt-0.5" />
                <span><strong>High-Frequency Sync Streams</strong> (5-min replication &amp; webhooks)</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="h-4 w-4 shrink-0 text-[var(--lime)] mt-0.5" />
                <span><strong>Real-Time SSE Invalidation</strong> for live Workbench rehydration</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="h-4 w-4 shrink-0 text-[var(--lime)] mt-0.5" />
                <span><strong>Governed Hermes Execution</strong> with cryptographic verification</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="h-4 w-4 shrink-0 text-[var(--lime)] mt-0.5" />
                <span>Role × Department domain projections across 13 domains</span>
              </li>
            </ul>
          </div>

          <a
            href={SITE_LINKS.signup}
            className="mt-8 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--primary)] px-4 text-sm font-semibold text-[var(--primary-foreground)] hover:opacity-90 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
          >
            Start 14-Day Free Trial <ArrowRight className="h-4 w-4" />
          </a>
        </div>

        {/* Tier 3: Enterprise */}
        <div className="flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 sm:p-7 shadow-xs">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--muted)]">
                GOVERNED PLATFORM
              </span>
              <span className="rounded-full bg-[var(--line)] px-2.5 py-0.5 text-[11px] font-mono text-[var(--muted)]">
                Dedicated
              </span>
            </div>
            <h3 className="text-2xl font-bold tracking-tight text-[var(--foreground)]">Enterprise</h3>
            <p className="mt-2 text-sm text-[var(--muted)] min-h-[40px]">
              For organizations with custom security boundaries, private VPC deployment, and unified governance.
            </p>

            <div className="mt-6 flex items-baseline gap-1">
              <span className="text-4xl font-black text-[var(--foreground)]">Custom</span>
              <span className="text-sm text-[var(--muted)]">/ annual</span>
            </div>
            <p className="text-xs text-[var(--muted)] mt-1">Tailored to your enterprise data estate</p>

            <ul className="mt-6 space-y-3 text-sm text-[var(--foreground)] border-t border-[var(--border)] pt-6">
              <li className="flex items-start gap-2.5">
                <Check className="h-4 w-4 shrink-0 text-[var(--lime)] mt-0.5" />
                <span><strong>Dedicated VPC / On-Premise Storage</strong> placement (ADR-2026-09-15-01)</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="h-4 w-4 shrink-0 text-[var(--lime)] mt-0.5" />
                <span><strong>Unlimited Users &amp; Workspaces</strong> with custom policy boundaries</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="h-4 w-4 shrink-0 text-[var(--lime)] mt-0.5" />
                <span><strong>Private In-House MCP Endpoints</strong> &amp; custom enterprise adapters</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="h-4 w-4 shrink-0 text-[var(--lime)] mt-0.5" />
                <span>Single Sign-On (SAML / SCIM / OIDC) directory sync via One Access</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="h-4 w-4 shrink-0 text-[var(--lime)] mt-0.5" />
                <span>Full Audit Log retention with verifiable cryptographic Hermes chains</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="h-4 w-4 shrink-0 text-[var(--lime)] mt-0.5" />
                <span>24/7 Dedicated Enterprise SLA &amp; Solution Architecture partner</span>
              </li>
            </ul>
          </div>

          <a
            href="/contact"
            className="mt-8 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 text-sm font-semibold text-[var(--foreground)] hover:bg-[var(--line)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
          >
            Contact Enterprise Architecture <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </div>

      {/* Interactive Calculator Section */}
      <section className="max-w-6xl mx-auto rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 sm:p-10 shadow-lg mb-16">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-6 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 mb-2">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--primary)] bg-[var(--primary)]/10 px-2.5 py-0.5 rounded-full">
                INTERACTIVE ESTIMATOR
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--foreground)]">
              Calculate Your Connected Footprint
            </h2>
            <p className="text-sm text-[var(--muted)] mt-1">
              Select the active operators, systems of record, and sync streams your team needs.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-[var(--background)] border border-[var(--border)] rounded-xl p-3 px-5">
            <div className="text-right">
              <p className="text-xs text-[var(--muted)] uppercase font-mono">ESTIMATED TOTAL</p>
              <p className="text-2xl font-black text-[var(--foreground)]">
                ${finalMonthlyTotal} <span className="text-xs font-normal text-[var(--muted)]">/ mo</span>
              </p>
            </div>
            <a
              href={SITE_LINKS.signup}
              className="ml-2 inline-flex h-9 items-center rounded-lg bg-[var(--primary)] px-3 text-xs font-bold text-[var(--primary-foreground)] hover:opacity-90"
            >
              Start Plan <ArrowRight className="h-3.5 w-3.5 ml-1" />
            </a>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Controls Column */}
          <div className="lg:col-span-7 space-y-8">
            {/* Control 1: Users */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="text-sm font-semibold text-[var(--foreground)]">
                  Active Operators &amp; Knowledge Workers
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setUserCount((prev) => Math.max(1, prev - 1))}
                    aria-label="Decrease users"
                    className="h-8 w-8 rounded-lg border border-[var(--border)] bg-[var(--background)] flex items-center justify-center text-[var(--foreground)] hover:bg-[var(--line)]"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="font-mono text-base font-bold text-[var(--foreground)] w-8 text-center">
                    {userCount}
                  </span>
                  <button
                    type="button"
                    onClick={() => setUserCount((prev) => Math.min(50, prev + 1))}
                    aria-label="Increase users"
                    className="h-8 w-8 rounded-lg border border-[var(--border)] bg-[var(--background)] flex items-center justify-center text-[var(--foreground)] hover:bg-[var(--line)]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <input
                type="range"
                min="1"
                max="50"
                value={userCount}
                onChange={(e) => setUserCount(Number(e.target.value))}
                aria-label="Operator seat slider"
                className="w-full accent-[var(--primary)] h-2 bg-[var(--line)] rounded-lg cursor-pointer"
              />
              <p className="text-xs text-[var(--muted)] mt-1">
                $29 / user / month · Includes shared workspace, Workbench, and personal memory
              </p>
            </div>

            {/* Control 2: Connected Tools */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <label className="text-sm font-semibold text-[var(--foreground)] block">
                    Connected Systems of Record ({selectedTools.length} Selected)
                  </label>
                  <span className="text-xs text-[var(--muted)]">
                    $15 / tool / month · We count the connected source, not MCP verb counts
                  </span>
                </div>
                <span className="text-xs font-mono font-bold text-[var(--lime)]">
                  +${toolsCost}/mo
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {AVAILABLE_TOOLS.map((tool) => {
                  const isChecked = selectedTools.includes(tool.id);
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => toggleTool(tool.id)}
                      className={`flex items-center gap-2 rounded-lg border p-2.5 text-left transition-all ${
                        isChecked
                          ? "border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--foreground)] font-semibold"
                          : "border-[var(--border)] bg-[var(--background)] text-[var(--muted)] hover:border-[var(--line)]"
                      }`}
                    >
                      <span
                        className="h-3 w-3 rounded-full shrink-0 flex items-center justify-center text-[8px]"
                        style={{ backgroundColor: isChecked ? "var(--lime)" : "var(--border)" }}
                      >
                        {isChecked && <Check className="h-2 w-2 text-black" />}
                      </span>
                      <span className="text-xs truncate">{tool.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Control 3: Managed Sync Streams */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <label className="text-sm font-semibold text-[var(--foreground)] block">
                    Active High-Frequency Sync Streams
                  </label>
                  <span className="text-xs text-[var(--muted)]">
                    $10 / stream / month · 5-minute sync intervals &amp; continuous webhook ingestion
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSyncStreams((prev) => Math.max(1, prev - 1))}
                    aria-label="Decrease sync streams"
                    className="h-8 w-8 rounded-lg border border-[var(--border)] bg-[var(--background)] flex items-center justify-center text-[var(--foreground)] hover:bg-[var(--line)]"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="font-mono text-base font-bold text-[var(--foreground)] w-8 text-center">
                    {syncStreams}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSyncStreams((prev) => Math.min(20, prev + 1))}
                    aria-label="Increase sync streams"
                    className="h-8 w-8 rounded-lg border border-[var(--border)] bg-[var(--background)] flex items-center justify-center text-[var(--foreground)] hover:bg-[var(--line)]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Control 4: Twin High-Throughput Automation */}
            <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--background)] p-4">
              <div>
                <span className="text-sm font-semibold text-[var(--foreground)] flex items-center gap-2">
                  <Bot className="h-4 w-4 text-[var(--primary)]" />
                  High-Capacity Spine Twin Automation Pack
                </span>
                <p className="text-xs text-[var(--muted)] mt-0.5">
                  Expand from 250 to 2,500 background proposal preparations and signal syntheses per month.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={highCapacityTwin}
                aria-label="Toggle high capacity Twin automation"
                onClick={() => setHighCapacityTwin((prev) => !prev)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                  highCapacityTwin ? "bg-[var(--primary)]" : "bg-[var(--line)]"
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    highCapacityTwin ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Breakdown Column */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--background)] p-6">
            <div>
              <h3 className="text-base font-bold text-[var(--foreground)] mb-4 pb-2 border-b border-[var(--border)]">
                Investment Breakdown
              </h3>

              <div className="space-y-3.5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[var(--muted)]">
                    {userCount} Operator Seats × $29
                  </span>
                  <span className="font-mono font-bold text-[var(--foreground)]">
                    ${baseUserCost}/mo
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[var(--muted)]">
                    {selectedTools.length} Connected Tools × $15
                  </span>
                  <span className="font-mono font-bold text-[var(--foreground)]">
                    ${toolsCost}/mo
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[var(--muted)]">
                    {syncStreams} High-Frequency Streams × $10
                  </span>
                  <span className="font-mono font-bold text-[var(--foreground)]">
                    ${syncCost}/mo
                  </span>
                </div>

                {highCapacityTwin && (
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--muted)]">
                      Twin High-Capacity Automation
                    </span>
                    <span className="font-mono font-bold text-[var(--foreground)]">
                      +$49/mo
                    </span>
                  </div>
                )}

                {billingInterval === "annual" && (
                  <div className="flex items-center justify-between text-[var(--lime)] pt-2 border-t border-[var(--border)]">
                    <span>Annual discount (20%)</span>
                    <span className="font-mono font-bold">
                      -${Math.round(rawMonthlyTotal * 0.2)}/mo
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-[var(--border)]">
              <div className="flex items-baseline justify-between mb-4">
                <span className="text-sm font-semibold text-[var(--foreground)]">Total Monthly</span>
                <div className="text-right">
                  <span className="text-3xl font-black text-[var(--foreground)]">
                    ${finalMonthlyTotal}
                  </span>
                  <span className="text-xs text-[var(--muted)] block">
                    {billingInterval === "annual" ? "billed annually ($" + finalMonthlyTotal * 12 + "/yr)" : "billed monthly"}
                  </span>
                </div>
              </div>

              <a
                href={SITE_LINKS.signup}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--primary)] px-4 text-sm font-bold text-[var(--primary-foreground)] hover:opacity-90 shadow-sm transition-all"
              >
                Start with this configuration <ArrowRight className="h-4 w-4" />
              </a>
              <p className="text-[11px] text-center text-[var(--muted)] mt-2">
                14-day free trial on Team plans · Downgrade to Free anytime
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Comparison Matrix */}
      <section className="max-w-6xl mx-auto rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 sm:p-8 mb-16 overflow-x-auto">
        <h2 className="text-xl sm:text-2xl font-bold text-[var(--foreground)] mb-6">
          Compare Capabilities Across Tiers
        </h2>

        <table className="w-full text-left text-sm border-collapse min-w-[620px]">
          <thead>
            <tr className="border-b border-[var(--border)] text-xs font-mono uppercase text-[var(--muted)]">
              <th className="py-3 px-4 font-semibold">Capability</th>
              <th className="py-3 px-4 font-semibold">Free</th>
              <th className="py-3 px-4 font-semibold text-[var(--primary)]">Team &amp; Pro</th>
              <th className="py-3 px-4 font-semibold">Enterprise</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            <tr>
              <td className="py-3 px-4 font-medium text-[var(--foreground)]">AI Host Connections</td>
              <td className="py-3 px-4 text-[var(--muted)]">1 Host (Network MCP)</td>
              <td className="py-3 px-4 text-[var(--foreground)]">Unlimited Hosts</td>
              <td className="py-3 px-4 text-[var(--foreground)]">Unlimited + Custom Private MCP</td>
            </tr>
            <tr>
              <td className="py-3 px-4 font-medium text-[var(--foreground)]">Connected Sources of Record</td>
              <td className="py-3 px-4 text-[var(--muted)]">2 Sources</td>
              <td className="py-3 px-4 text-[var(--foreground)]">Metered by usage ($15/ea)</td>
              <td className="py-3 px-4 text-[var(--foreground)]">Unlimited Included</td>
            </tr>
            <tr>
              <td className="py-3 px-4 font-medium text-[var(--foreground)]">Sync Stream Frequency</td>
              <td className="py-3 px-4 text-[var(--muted)]">15 minutes</td>
              <td className="py-3 px-4 text-[var(--foreground)]">5 minutes &amp; Real-Time Webhook</td>
              <td className="py-3 px-4 text-[var(--foreground)]">Instant Streaming &amp; Event Subscriptions</td>
            </tr>
            <tr>
              <td className="py-3 px-4 font-medium text-[var(--foreground)]">Human Approval Gate</td>
              <td className="py-3 px-4 text-[var(--lime)]"><Check className="h-4 w-4 inline" /> Included</td>
              <td className="py-3 px-4 text-[var(--lime)]"><Check className="h-4 w-4 inline" /> Cryptographic Signatures</td>
              <td className="py-3 px-4 text-[var(--lime)]"><Check className="h-4 w-4 inline" /> Custom Policy &amp; Multi-Signer</td>
            </tr>
            <tr>
              <td className="py-3 px-4 font-medium text-[var(--foreground)]">Real-Time Invalidation Stream</td>
              <td className="py-3 px-4 text-[var(--muted)]">Polling</td>
              <td className="py-3 px-4 text-[var(--lime)]"><Check className="h-4 w-4 inline" /> SSE Stream (/workbench/events)</td>
              <td className="py-3 px-4 text-[var(--lime)]"><Check className="h-4 w-4 inline" /> Dedicated Enterprise SSE Edge</td>
            </tr>
            <tr>
              <td className="py-3 px-4 font-medium text-[var(--foreground)]">Storage Placement</td>
              <td className="py-3 px-4 text-[var(--muted)]">Shared Multi-Tenant</td>
              <td className="py-3 px-4 text-[var(--foreground)]">Isolated Tenant Schema</td>
              <td className="py-3 px-4 text-[var(--foreground)]">Dedicated VPC / On-Premise Spine</td>
            </tr>
            <tr>
              <td className="py-3 px-4 font-medium text-[var(--foreground)]">Directory &amp; SSO Sync</td>
              <td className="py-3 px-4 text-[var(--muted)]">Email / Descope OTP</td>
              <td className="py-3 px-4 text-[var(--foreground)]">Google / Microsoft SSO</td>
              <td className="py-3 px-4 text-[var(--lime)]"><Check className="h-4 w-4 inline" /> SAML 2.0 / SCIM Directory Sync</td>
            </tr>
          </tbody>
        </table>
      </section>

      {/* Pricing FAQs */}
      <section className="max-w-4xl mx-auto mb-20">
        <div className="text-center mb-10">
          <p className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--primary)] mb-2">
            TRANSPARENCY &amp; BOUNDARIES
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[var(--foreground)]">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-4">
          {FAQS.map((faq) => (
            <div
              key={faq.q}
              className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6"
            >
              <h3 className="text-base font-semibold text-[var(--foreground)] flex items-start gap-2">
                <HelpCircle className="h-4 w-4 text-[var(--primary)] shrink-0 mt-1" />
                <span>{faq.q}</span>
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)] pl-6">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
