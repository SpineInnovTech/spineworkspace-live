"use client";

import { useState, useMemo } from "react";
import Link from "next/link";

// Pricing model: pay for flow, not connectors
const FLOW_UNITS = [
  { id: "records", label: "Records synced", unit: "1k records", price: 0.5, desc: "Contacts, deals, tickets, invoices — any entity synced to Spine" },
  { id: "events", label: "Events processed", unit: "1k events", price: 0.3, desc: "Webhooks, state changes, signals — every event through Hermes" },
  { id: "ai", label: "AI invocations", unit: "1k calls", price: 2.0, desc: "Twin, agents, cognitive capabilities — every AI action" },
  { id: "actions", label: "Governed actions", unit: "1k actions", price: 1.0, desc: "Writes back to source systems — approved execution" },
];

const TIERS = [
  {
    id: "starter",
    label: "Starter",
    price: "$299",
    period: "/mo",
    flowIncluded: "100k records + 50k events",
    overage: "$0.50 / 1k records",
    connectors: "Unlimited",
    pipelines: "5 active",
    ai: "10k AI calls included",
    bestFor: "Single team, 1-2 workbenches",
    cta: "Start free",
    popular: false,
  },
  {
    id: "growth",
    label: "Growth",
    price: "$999",
    period: "/mo",
    flowIncluded: "500k records + 250k events",
    overage: "$0.40 / 1k records",
    connectors: "Unlimited",
    pipelines: "20 active",
    ai: "50k AI calls included",
    bestFor: "Multi-team, 3-5 workbenches",
    cta: "Start Growth",
    popular: true,
  },
  {
    id: "scale",
    label: "Scale",
    price: "$2,999",
    period: "/mo",
    flowIncluded: "2M records + 1M events",
    overage: "$0.30 / 1k records",
    connectors: "Unlimited",
    pipelines: "Unlimited",
    ai: "200k AI calls included",
    bestFor: "Full org, all 13 workbenches",
    cta: "Start Scale",
    popular: false,
  },
  {
    id: "enterprise",
    label: "Enterprise",
    price: "Custom",
    period: "",
    flowIncluded: "Unlimited flow",
    overage: "Volume discounts",
    connectors: "Unlimited",
    pipelines: "Unlimited",
    ai: "Unlimited + custom models",
    bestFor: "10M+ records, dedicated Spine",
    cta: "Contact sales",
    popular: false,
  },
];

const CONNECTORS = [
  { name: "Salesforce", category: "CRM", icon: "◈" },
  { name: "HubSpot", category: "CRM", icon: "⬢" },
  { name: "Zendesk", category: "Support", icon: "⬣" },
  { name: "Jira", category: "Delivery", icon: "⬔" },
  { name: "NetSuite", category: "Finance", icon: "⬓" },
  { name: "Workday", category: "HR", icon: "⬒" },
  { name: "Slack", category: "Comms", icon: "⬕" },
  { name: "Gmail", category: "Comms", icon: "✉" },
];

export function PricingStrategy() {
  const [records, setRecords] = useState(250000);
  const [events, setEvents] = useState(100000);
  const [aiCalls, setAiCalls] = useState(25000);
  const [actions, setActions] = useState(10000);

  const estimate = useMemo(() => {
    const recordsCost = (records / 1000) * 0.5;
    const eventsCost = (events / 1000) * 0.3;
    const aiCost = (aiCalls / 1000) * 2.0;
    const actionsCost = (actions / 1000) * 1.0;
    const total = recordsCost + eventsCost + aiCost + actionsCost;
    
    let tier = "Pay-as-you-go";
    if (total < 299) tier = "Starter covers it";
    else if (total < 999) tier = "Growth saves 20%";
    else if (total < 2999) tier = "Scale saves 35%";
    else tier = "Enterprise custom";
    
    return { recordsCost, eventsCost, aiCost, actionsCost, total, tier };
  }, [records, events, aiCalls, actions]);

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-zinc-100">
      {/* Top bar */}
      <div className="sticky top-0 z-20 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-6 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-zinc-900">
              <span className="text-[13px] font-bold tracking-tight">S</span>
            </div>
            <div className="hidden sm:block">
              <div className="text-[13px] font-semibold tracking-tight text-white">Pricing Strategy</div>
              <div className="text-[11px] text-zinc-500">Pay for flow, not connectors</div>
            </div>
            <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-zinc-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Usage-based · pay-as-you-go
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/estate" className="hidden sm:inline-flex items-center rounded-full border border-zinc-800 bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800">
              Estate
            </Link>
            <Link href="/estate/capabilities" className="hidden sm:inline-flex items-center rounded-full border border-zinc-800 bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800">
              Capabilities
            </Link>
            <Link href="/workspace/home" className="inline-flex items-center rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-900 hover:bg-zinc-100">
              Workspace →
            </Link>
          </div>
        </div>
      </div>

      {/* Hero */}
      <div className="mx-auto max-w-[1280px] px-6 pb-6 pt-8">
        <div className="max-w-[760px]">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            You&apos;re right — per-connector pricing is wrong
          </div>
          <h1 className="mt-4 text-balance text-[32px] font-[650] leading-[0.95] tracking-[-0.03em] text-white md:text-[42px]">
            Connectors are free.
            <br />
            <span className="text-zinc-500">You pay for data flowing through pipelines.</span>
          </h1>
          <p className="mt-4 max-w-[640px] text-[15px] leading-relaxed text-zinc-400">
            Per-connector pricing punishes exploration. A customer with 10 connectors moving 10k records pays more than one with 2 connectors moving 1M records — backwards. <span className="font-semibold text-white">Spine charges for flow</span>: records synced, events processed, AI invoked, actions executed. Connectors are unlimited.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-zinc-900">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Unlimited connectors
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-300">
              Pay-as-you-go · no seat tax
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-300">
              Pipelines = value, not connectors
            </span>
          </div>
        </div>

        {/* Why per-connector is wrong */}
        <div className="mt-8 grid grid-cols-12 gap-3">
          <div className="col-span-12 lg:col-span-6 rounded-[20px] border border-red-500/20 bg-red-500/5 p-5">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">✕</span>
              <div className="text-xs font-semibold uppercase tracking-widest text-red-400">Per-connector pricing — why it fails</div>
            </div>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-zinc-400">
              <div className="flex gap-2">
                <span className="text-red-400">→</span>
                <span><span className="font-semibold text-white">Punishes exploration:</span> Customer wants to try 5 connectors, sees $500/mo before any value. They don&apos;t connect.</span>
              </div>
              <div className="flex gap-2">
                <span className="text-red-400">→</span>
                <span><span className="font-semibold text-white">Ignores value:</span> 10 connectors moving 10k records = $500. 2 connectors moving 1M records = $100. Backwards.</span>
              </div>
              <div className="flex gap-2">
                <span className="text-red-400">→</span>
                <span><span className="font-semibold text-white">Kills land-and-expand:</span> Every new connector is a procurement decision. Growth stalls.</span>
              </div>
            </div>
            <div className="mt-4 rounded-xl bg-zinc-900 p-3 text-xs">
              <div className="font-mono text-zinc-500">Competitor: $50/connector × 10 = $500/mo</div>
              <div className="font-mono text-red-400">Customer moves 10k records → $0.05/record (insane)</div>
            </div>
          </div>
          <div className="col-span-12 lg:col-span-6 rounded-[20px] border border-emerald-500/20 bg-emerald-500/5 p-5">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-xs font-bold text-white">✓</span>
              <div className="text-xs font-semibold uppercase tracking-widest text-emerald-400">Flow-based pricing — why it wins</div>
            </div>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-zinc-400">
              <div className="flex gap-2">
                <span className="text-emerald-400">→</span>
                <span><span className="font-semibold text-white">Connectors free:</span> Connect everything on day one. Value starts immediately, no procurement.</span>
              </div>
              <div className="flex gap-2">
                <span className="text-emerald-400">→</span>
                <span><span className="font-semibold text-white">Pay for value:</span> 10 connectors moving 10k records = $5. 2 connectors moving 1M records = $500. Correct.</span>
              </div>
              <div className="flex gap-2">
                <span className="text-emerald-400">→</span>
                <span><span className="font-semibold text-white">Land-and-expand:</span> New connector = zero cost. More data = more value = more revenue. Aligned.</span>
              </div>
            </div>
            <div className="mt-4 rounded-xl bg-zinc-900 p-3 text-xs">
              <div className="font-mono text-zinc-500">Spine: 10 connectors × $0 + 10k records × $0.0005 = $5/mo</div>
              <div className="font-mono text-emerald-400">Customer moves 10k records → $0.0005/record (fair)</div>
            </div>
          </div>
        </div>

        {/* How it works: connectors → pipelines → flow → billing */}
        <div className="mt-6 rounded-[20px] border border-zinc-800 bg-zinc-900 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500">How it works — connectors → pipelines → flow → billing</div>
            <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-900">You pay at the end, not the start</span>
          </div>
          <div className="mt-6 grid grid-cols-12 gap-3">
            <div className="col-span-12 sm:col-span-6 lg:col-span-3 rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-800 text-xs">◈</span>
                <div className="text-xs font-semibold text-white">1. Connectors</div>
                <span className="ml-auto rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-white">FREE</span>
              </div>
              <div className="mt-3 text-xs leading-relaxed text-zinc-400">Connect any source — Salesforce, Jira, Zendesk, etc. Unlimited. No charge to connect.</div>
              <div className="mt-3 flex flex-wrap gap-1">
                {CONNECTORS.slice(0, 4).map((c) => (
                  <span key={c.name} className="rounded-full bg-zinc-900 px-2 py-1 text-[11px] font-medium text-zinc-400 ring-1 ring-zinc-800">{c.icon} {c.name}</span>
                ))}
              </div>
              <div className="mt-3 text-[11px] font-medium text-emerald-400">→ $0 to connect</div>
            </div>
            <div className="col-span-12 sm:col-span-6 lg:col-span-3 rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-500 text-xs text-white">⇄</span>
                <div className="text-xs font-semibold text-white">2. Pipelines</div>
                <span className="ml-auto rounded-full bg-zinc-700 px-2 py-0.5 text-[10px] font-bold text-white">INCLUDED</span>
              </div>
              <div className="mt-3 text-xs leading-relaxed text-zinc-400">Define what flows: which entities, which events, which AI. Pipelines are config, not cost.</div>
              <div className="mt-3 space-y-1 text-[11px]">
                <div className="flex items-center gap-1.5 text-zinc-300"><span className="h-1 w-1 rounded-full bg-violet-500" /> Salesforce → Spine: Accounts, Opportunities</div>
                <div className="flex items-center gap-1.5 text-zinc-300"><span className="h-1 w-1 rounded-full bg-violet-500" /> Spine → Jira: Create ticket on churn risk</div>
              </div>
              <div className="mt-3 text-[11px] font-medium text-zinc-500">→ $0 to configure</div>
            </div>
            <div className="col-span-12 sm:col-span-6 lg:col-span-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500 text-xs text-white">≋</span>
                <div className="text-xs font-semibold text-white">3. Data Flow</div>
                <span className="ml-auto rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-white">METERED</span>
              </div>
              <div className="mt-3 text-xs leading-relaxed text-zinc-400">This is what you pay for: records synced, events processed, AI invoked, actions executed.</div>
              <div className="mt-3 space-y-1 text-[11px] font-medium">
                <div className="flex justify-between text-zinc-300"><span>Records synced</span><span className="text-emerald-400">$0.50 / 1k</span></div>
                <div className="flex justify-between text-zinc-300"><span>Events processed</span><span className="text-emerald-400">$0.30 / 1k</span></div>
                <div className="flex justify-between text-zinc-300"><span>AI invocations</span><span className="text-emerald-400">$2.00 / 1k</span></div>
              </div>
              <div className="mt-3 text-[11px] font-medium text-emerald-400">→ Pay for flow</div>
            </div>
            <div className="col-span-12 sm:col-span-6 lg:col-span-3 rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-xs text-zinc-900">$</span>
                <div className="text-xs font-semibold text-white">4. Billing</div>
                <span className="ml-auto rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-zinc-900">PAY-AS-YOU-GO</span>
              </div>
              <div className="mt-3 text-xs leading-relaxed text-zinc-400">Monthly bill = flow × rate. Tiers give volume discounts. No seat tax, no connector tax.</div>
              <div className="mt-3 rounded-xl bg-zinc-900 p-2.5 text-[11px]">
                <div className="font-mono text-zinc-500">250k records × $0.50/1k = $125</div>
                <div className="font-mono text-zinc-500">100k events × $0.30/1k = $30</div>
                <div className="font-mono font-semibold text-white">Total: $155 + tier base</div>
              </div>
              <div className="mt-3 text-[11px] font-medium text-white">→ Aligned with value</div>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-3 py-1.5 font-semibold text-white">
              <span className="h-1.5 w-1.5 rounded-full bg-white" /> Connectors: unlimited, free
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-950 px-3 py-1.5 font-medium text-zinc-300">
              Pipelines: config, not cost
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 font-medium text-emerald-400">
              Flow: metered, pay-as-you-go
            </span>
          </div>
        </div>
      </div>

      {/* Pricing tiers */}
      <div className="mx-auto max-w-[1280px] px-6 pb-6">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-[13px] font-semibold uppercase tracking-widest text-zinc-500">Tiers — base + flow, not per-connector</h2>
          <span className="hidden sm:inline text-xs text-zinc-500">All tiers: unlimited connectors · pay for flow</span>
        </div>
        <div className="mt-4 grid grid-cols-12 gap-3">
          {TIERS.map((tier) => (
            <div key={tier.id} className={`col-span-12 sm:col-span-6 lg:col-span-3 rounded-[20px] border p-5 ${tier.popular ? "border-white bg-white text-zinc-900" : "border-zinc-800 bg-zinc-900 text-white"}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className={`text-sm font-semibold ${tier.popular ? "text-zinc-900" : "text-white"}`}>{tier.label}</div>
                  <div className={`text-[11px] ${tier.popular ? "text-zinc-500" : "text-zinc-500"}`}>{tier.bestFor}</div>
                </div>
                {tier.popular && <span className="rounded-full bg-zinc-900 px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-white">Most popular</span>}
              </div>
              <div className="mt-4 flex items-baseline gap-1">
                <span className={`text-[28px] font-bold tracking-tight ${tier.popular ? "text-zinc-900" : "text-white"}`}>{tier.price}</span>
                <span className={`text-xs ${tier.popular ? "text-zinc-500" : "text-zinc-500"}`}>{tier.period}</span>
              </div>
              <div className={`mt-1 text-xs ${tier.popular ? "text-zinc-600" : "text-zinc-400"}`}>{tier.flowIncluded}</div>
              <div className="mt-4 space-y-2 border-t border-zinc-200 pt-4 text-xs">
                <div className="flex justify-between">
                  <span className={tier.popular ? "text-zinc-500" : "text-zinc-500"}>Connectors</span>
                  <span className={`font-semibold ${tier.popular ? "text-zinc-900" : "text-white"}`}>{tier.connectors}</span>
                </div>
                <div className="flex justify-between">
                  <span className={tier.popular ? "text-zinc-500" : "text-zinc-500"}>Pipelines</span>
                  <span className={`font-semibold ${tier.popular ? "text-zinc-900" : "text-white"}`}>{tier.pipelines}</span>
                </div>
                <div className="flex justify-between">
                  <span className={tier.popular ? "text-zinc-500" : "text-zinc-500"}>AI calls</span>
                  <span className={`font-semibold ${tier.popular ? "text-zinc-900" : "text-white"}`}>{tier.ai}</span>
                </div>
                <div className="flex justify-between">
                  <span className={tier.popular ? "text-zinc-500" : "text-zinc-500"}>Overage</span>
                  <span className={`font-semibold ${tier.popular ? "text-zinc-900" : "text-white"}`}>{tier.overage}</span>
                </div>
              </div>
              <button className={`mt-5 w-full rounded-full py-2.5 text-sm font-semibold ${tier.popular ? "bg-zinc-900 text-white hover:bg-zinc-800" : "bg-white text-zinc-900 hover:bg-zinc-100"}`}>
                {tier.cta}
              </button>
              <div className={`mt-3 text-center text-[11px] ${tier.popular ? "text-zinc-500" : "text-zinc-500"}`}>Unlimited connectors · pay for flow</div>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive calculator */}
      <div className="mx-auto max-w-[1280px] px-6 pb-8">
        <div className="rounded-[20px] border border-zinc-800 bg-zinc-900 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-white">Pay-as-you-go calculator — estimate your flow</div>
              <div className="text-xs text-zinc-500">Adjust sliders to see your monthly cost. Connectors always free.</div>
            </div>
            <span className="rounded-full bg-emerald-500 px-3 py-1 text-xs font-semibold text-white">Live estimate</span>
          </div>
          <div className="mt-6 grid grid-cols-12 gap-6">
            <div className="col-span-12 lg:col-span-7 space-y-5">
              {[
                { label: "Records synced / mo", value: records, setter: setRecords, max: 2000000, step: 10000, unit: "records", price: "$0.50 / 1k" },
                { label: "Events processed / mo", value: events, setter: setEvents, max: 1000000, step: 5000, unit: "events", price: "$0.30 / 1k" },
                { label: "AI invocations / mo", value: aiCalls, setter: setAiCalls, max: 200000, step: 1000, unit: "calls", price: "$2.00 / 1k" },
                { label: "Governed actions / mo", value: actions, setter: setActions, max: 100000, step: 1000, unit: "actions", price: "$1.00 / 1k" },
              ].map((item) => (
                <div key={item.label}>
                  <div className="flex items-center justify-between gap-3">
                    <div className="text-xs font-medium text-zinc-300">{item.label}</div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-white">{item.value.toLocaleString()} {item.unit}</span>
                      <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-[11px] text-zinc-400">{item.price}</span>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={item.max}
                    step={item.step}
                    value={item.value}
                    onChange={(e) => item.setter(Number(e.target.value))}
                    className="mt-2 w-full accent-white"
                  />
                  <div className="flex justify-between text-[11px] text-zinc-600">
                    <span>0</span>
                    <span>{item.max.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="col-span-12 lg:col-span-5">
              <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5">
                <div className="text-xs font-semibold uppercase tracking-widest text-zinc-500">Your monthly estimate</div>
                <div className="mt-4 space-y-2 text-sm">
                  <div className="flex justify-between text-zinc-400">
                    <span>Records: {(records / 1000).toLocaleString()}k × $0.50</span>
                    <span className="font-medium text-white">${estimate.recordsCost.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>Events: {(events / 1000).toLocaleString()}k × $0.30</span>
                    <span className="font-medium text-white">${estimate.eventsCost.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>AI: {(aiCalls / 1000).toLocaleString()}k × $2.00</span>
                    <span className="font-medium text-white">${estimate.aiCost.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>Actions: {(actions / 1000).toLocaleString()}k × $1.00</span>
                    <span className="font-medium text-white">${estimate.actionsCost.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between border-t border-zinc-800 pt-3 text-sm font-semibold text-white">
                    <span>Flow total</span>
                    <span>${estimate.total.toFixed(2)}/mo</span>
                  </div>
                  <div className="rounded-xl bg-emerald-500/10 p-3 text-xs">
                    <div className="font-semibold text-emerald-400">{estimate.tier}</div>
                    <div className="mt-1 leading-relaxed text-zinc-400">
                      {estimate.total < 299 ? "Your flow fits in Starter — $299/mo covers it with headroom." : estimate.total < 999 ? "Growth tier saves 20% on overage — $999/mo base." : estimate.total < 2999 ? "Scale tier saves 35% — $2,999/mo base." : "Enterprise custom pricing with volume discounts."}
                    </div>
                  </div>
                  <div className="text-[11px] leading-relaxed text-zinc-500">
                    Connectors: <span className="font-semibold text-emerald-400">unlimited, $0</span> · Pipelines: <span className="font-semibold text-white">included</span> · You pay only for flow.
                  </div>
                </div>
                <button className="mt-4 w-full rounded-full bg-white py-2.5 text-sm font-semibold text-zinc-900 hover:bg-zinc-100">Start free — pay for flow</button>
                <div className="mt-2 text-center text-[11px] text-zinc-600">No connector tax · no seat tax · cancel anytime</div>
              </div>
              <div className="mt-3 rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
                <div className="text-xs font-semibold text-white">Why this is fair</div>
                <div className="mt-2 space-y-1.5 text-xs leading-relaxed text-zinc-400">
                  <div>• Small team, 3 connectors, 50k records → <span className="font-semibold text-white">$25/mo</span> (not $150)</div>
                  <div>• Large org, 20 connectors, 2M records → <span className="font-semibold text-white">$1,000/mo</span> (not $1,000 + $1,000 connector tax)</div>
                  <div>• You grow connectors free, pay as data grows — aligned.</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom: what counts as flow */}
        <div className="mt-6 grid grid-cols-12 gap-3">
          <div className="col-span-12 lg:col-span-8 rounded-[20px] border border-zinc-800 bg-zinc-900 p-5">
            <div className="text-xs font-semibold uppercase tracking-widest text-zinc-500">What counts as flow — and what doesn&apos;t</div>
            <div className="mt-4 grid grid-cols-12 gap-3 text-xs">
              <div className="col-span-12 sm:col-span-6 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4">
                <div className="font-semibold text-emerald-400">Counts (you pay)</div>
                <div className="mt-2 space-y-1.5 leading-relaxed text-zinc-300">
                  <div>• Record synced to Spine (contact, deal, ticket, invoice)</div>
                  <div>• Event processed (webhook, state change, signal)</div>
                  <div>• AI invocation (Twin, agent, cognitive capability)</div>
                  <div>• Governed action (write back to source)</div>
                  <div>• Pipeline execution (scheduled sync, workflow run)</div>
                </div>
              </div>
              <div className="col-span-12 sm:col-span-6 rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
                <div className="font-semibold text-zinc-300">Doesn&apos;t count (free)</div>
                <div className="mt-2 space-y-1.5 leading-relaxed text-zinc-400">
                  <div>• Connecting a source (Salesforce, Jira, etc.)</div>
                  <div>• Configuring a pipeline (mapping, filters)</div>
                  <div>• Viewing data in workbench (reads from Spine)</div>
                  <div>• User seats (add teammates free)</div>
                  <div>• Workbenches (all 13 included, gated by flow tier)</div>
                </div>
              </div>
            </div>
          </div>
          <div className="col-span-12 lg:col-span-4 rounded-[20px] border border-zinc-800 bg-zinc-900 p-5">
            <div className="text-xs font-semibold uppercase tracking-widest text-zinc-500">Number of connectors matters — but not for billing</div>
            <div className="mt-3 text-sm leading-relaxed text-zinc-400">
              More connectors = more <span className="font-semibold text-white">potential flow</span>, not more cost. A customer with 20 connectors but 100k records pays less than one with 3 connectors and 1M records. That&apos;s correct — value is in data, not connections.
            </div>
            <div className="mt-4 rounded-xl bg-zinc-950 p-3 text-xs">
              <div className="font-semibold text-white">Your insight, built:</div>
              <div className="mt-1 leading-relaxed text-zinc-400">Connectors = doors. Pipelines = pipes. Flow = water. You don&apos;t charge for doors, you charge for water.</div>
            </div>
            <div className="mt-4 flex gap-2">
              <Link href="/estate/capabilities" className="flex-1 rounded-full border border-zinc-800 bg-zinc-950 py-2 text-center text-xs font-medium text-zinc-300 hover:bg-zinc-900">Capabilities →</Link>
              <Link href="/estate/commercial" className="flex-1 rounded-full bg-white py-2 text-center text-xs font-semibold text-zinc-900 hover:bg-zinc-100">Playbook →</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
