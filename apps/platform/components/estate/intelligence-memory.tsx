"use client";

import { useState } from "react";
import Link from "next/link";

const INTELLIGENCE_PROVIDERS = [
  { name: "OpenAI", model: "Frontier models", icon: "◐", color: "bg-zinc-900", rented: true },
  { name: "Anthropic", model: "Frontier models", icon: "◑", color: "bg-orange-600", rented: true },
  { name: "Google", model: "Frontier models", icon: "◒", color: "bg-blue-600", rented: true },
  { name: "Mistral", model: "Open-weight models", icon: "◓", color: "bg-red-600", rented: true },
  { name: "Your LLM", model: "Self-hosted", icon: "⬢", color: "bg-violet-600", rented: true },
];

const MEMORY_LAYERS = [
  { label: "Business Context", desc: "Entities, relationships, KPIs — your single source of truth", icon: "⬣", owned: true },
  { label: "Continuity", desc: "Every decision, every action, every outcome — preserved", icon: "◈", owned: true },
  { label: "Work & Evidence", desc: "Tasks, approvals, verification — accountable history", icon: "⬔", owned: true },
  { label: "Twin Memory", desc: "Your AI's learned context — portable, not locked to a model", icon: "⬕", owned: true },
];

const COMPARISON = [
  { aspect: "Who pays?", rented: "You pay OpenAI/Anthropic directly", owned: "You pay Spine for storage & flow" },
  { aspect: "Who owns?", rented: "They own the model, you rent inference", owned: "You own the memory, forever" },
  { aspect: "Switch cost?", rented: "Zero — swap one vendor's model for another tomorrow", owned: "Zero — memory moves with you" },
  { aspect: "Lock-in?", rented: "None — BYO intelligence", owned: "None — export anytime, open format" },
  { aspect: "Pricing?", rented: "Their token pricing, pass-through", owned: "Our flow pricing, predictable" },
];

export function IntelligenceMemory() {
  const [selectedProvider, setSelectedProvider] = useState(0);
  const [showMemory, setShowMemory] = useState(true);

  return (
    <div className="min-h-screen bg-[#fafaf9] text-zinc-900">
      {/* Top bar */}
      <div className="sticky top-0 z-20 border-b border-zinc-200 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-6 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-white">
              <span className="text-[13px] font-bold tracking-tight">S</span>
            </div>
            <div className="hidden sm:block">
              <div className="text-[13px] font-semibold tracking-tight text-zinc-900">Intelligence & Memory</div>
              <div className="text-[11px] text-zinc-500">Rented vs Owned</div>
            </div>
            <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium text-zinc-600">
              <span className="h-1.5 w-1.5 rounded-full bg-violet-500" />
              BYO Intelligence · Your Memory
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/estate" className="hidden sm:inline-flex items-center rounded-full border border-zinc-200 bg-white px-3.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50">
              Estate
            </Link>
            <Link href="/estate/pricing" className="hidden sm:inline-flex items-center rounded-full border border-zinc-200 bg-white px-3.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50">
              Pricing
            </Link>
            <Link href="/overview" className="inline-flex items-center rounded-full bg-zinc-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800">
              Platform Console →
            </Link>
          </div>
        </div>
      </div>

      {/* Hero — the principle */}
      <div className="mx-auto max-w-[1280px] px-6 pb-6 pt-8">
        <div className="max-w-[760px]">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-violet-700">
            <span className="h-1.5 w-1.5 rounded-full bg-violet-600" />
            Your principle — built
          </div>
          <h1 className="mt-4 text-balance text-[32px] font-[650] leading-[0.95] tracking-[-0.03em] text-zinc-900 md:text-[42px]">
            Intelligence is rented.
            <br />
            <span className="text-violet-600">Memory is yours.</span>
          </h1>
          <p className="mt-4 max-w-[640px] text-[15px] leading-relaxed text-zinc-600">
            Bring your own intelligence — OpenAI, Anthropic, Gemini, or self-hosted. Spine doesn&apos;t sell you a model, it keeps your memory. <span className="font-semibold text-zinc-900">Every decision, every context, every outcome stays yours</span>, no matter which intelligence you rent tomorrow.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white">
              <span className="h-1.5 w-1.5 rounded-full bg-violet-500" /> BYO LLM — no lock-in
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700">
              Memory portable · export anytime
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700">
              We charge for flow, not tokens
            </span>
          </div>
        </div>

        {/* The split — rented vs owned */}
        <div className="mt-8 grid grid-cols-12 gap-3">
          <div className="col-span-12 lg:col-span-6 rounded-[20px] border border-zinc-200 bg-white p-5">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-100 text-xs">◐</span>
              <div className="text-xs font-semibold uppercase tracking-widest text-zinc-500">Intelligence — rented</div>
              <span className="ml-auto rounded-full bg-zinc-900 px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-white">Ephemeral</span>
            </div>
            <div className="mt-4">
              <div className="text-[22px] font-bold tracking-tight text-zinc-900">You rent inference.</div>
              <div className="mt-1 text-sm leading-relaxed text-zinc-600">Models are commodities. One vendor today, another tomorrow, a third next quarter. You pay them directly, swap anytime. Spine orchestrates, doesn&apos;t own.</div>
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {INTELLIGENCE_PROVIDERS.map((p, i) => (
                <button
                  key={p.name}
                  onClick={() => setSelectedProvider(i)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition ${selectedProvider === i ? "bg-zinc-900 text-white" : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"}`}
                >
                  <span className={`flex h-4 w-4 items-center justify-center rounded-full text-[10px] text-white ${p.color}`}>{p.icon}</span>
                  {p.name}
                </button>
              ))}
            </div>
            <div className="mt-4 rounded-xl bg-zinc-50 p-3 text-xs">
              <div className="font-semibold text-zinc-900">Selected: {INTELLIGENCE_PROVIDERS[selectedProvider].name} — {INTELLIGENCE_PROVIDERS[selectedProvider].model}</div>
              <div className="mt-1 leading-relaxed text-zinc-600">You bring your API key. Spine routes Twin, agents, and capabilities through it. Token cost is pass-through — we don&apos;t mark up intelligence.</div>
              <div className="mt-2 font-mono text-[11px] text-zinc-500">Your OpenAI bill: $0.03/1k tokens → you pay OpenAI directly</div>
            </div>
            <div className="mt-4 flex gap-2 text-xs">
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-1 font-medium text-amber-800">⚡ Swap anytime</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2 py-1 font-medium text-zinc-700">No lock-in</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2 py-1 font-medium text-zinc-700">Pass-through pricing</span>
            </div>
          </div>

          <div className="col-span-12 lg:col-span-6 rounded-[20px] border border-violet-200 bg-violet-50 p-5">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-violet-600 text-xs text-white">⬣</span>
              <div className="text-xs font-semibold uppercase tracking-widest text-violet-700">Memory — yours</div>
              <span className="ml-auto rounded-full bg-violet-600 px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-white">Permanent</span>
            </div>
            <div className="mt-4">
              <div className="text-[22px] font-bold tracking-tight text-zinc-900">You own the memory.</div>
              <div className="mt-1 text-sm leading-relaxed text-zinc-600">Business context, continuity, work, evidence — everything Spine stores is yours. Export anytime, open format, no matter which intelligence you rented.</div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {MEMORY_LAYERS.map((m) => (
                <div key={m.label} className="rounded-xl border border-violet-200 bg-white p-3">
                  <div className="flex items-center gap-1.5">
                    <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-violet-600 text-[10px] text-white">{m.icon}</span>
                    <span className="text-xs font-semibold text-zinc-900">{m.label}</span>
                  </div>
                  <div className="mt-1 text-[11px] leading-relaxed text-zinc-600">{m.desc}</div>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-xl bg-white p-3 text-xs">
              <div className="font-semibold text-zinc-900">Your memory, portable</div>
              <div className="mt-1 leading-relaxed text-zinc-600">Switch model vendors? Memory stays. Cancel Spine? Export your continuity as JSON, take it anywhere. Intelligence is rented, memory is yours — forever.</div>
              <div className="mt-2 font-mono text-[11px] text-violet-600">Your Spine export: continuity.json → 2.4M records, 18 months of decisions</div>
            </div>
            <div className="mt-4 flex gap-2 text-xs">
              <span className="inline-flex items-center gap-1 rounded-full bg-violet-600 px-2 py-1 font-medium text-white">✓ You own it</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-1 font-medium text-zinc-700 ring-1 ring-violet-200">Export anytime</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-1 font-medium text-zinc-700 ring-1 ring-violet-200">Open format</span>
            </div>
          </div>
        </div>

        {/* Architecture — how it works */}
        <div className="mt-6 rounded-[20px] border border-zinc-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500">Architecture — how rented intelligence meets owned memory</div>
            <button onClick={() => setShowMemory(!showMemory)} className="rounded-full bg-zinc-900 px-3 py-1 text-xs font-medium text-white hover:bg-zinc-800">
              {showMemory ? "Hide memory layer" : "Show memory layer"} →
            </button>
          </div>
          <div className="mt-6 grid grid-cols-12 gap-3">
            <div className="col-span-12 lg:col-span-4 rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-900 text-xs text-white">◐</span>
                <div className="text-xs font-semibold text-zinc-900">Intelligence Layer</div>
                <span className="ml-auto rounded-full bg-zinc-900 px-2 py-0.5 text-[10px] font-bold text-white">RENTED</span>
              </div>
              <div className="mt-3 text-xs leading-relaxed text-zinc-600">Customer&apos;s subscriptions — OpenAI, Anthropic, etc. Spine routes Twin and agents through them. Ephemeral, swappable.</div>
              <div className="mt-3 space-y-1.5">
                {INTELLIGENCE_PROVIDERS.slice(0, 3).map((p) => (
                  <div key={p.name} className="flex items-center gap-2 rounded-xl bg-white p-2.5 ring-1 ring-zinc-200">
                    <span className={`flex h-6 w-6 items-center justify-center rounded-lg text-xs text-white ${p.color}`}>{p.icon}</span>
                    <div>
                      <div className="text-xs font-semibold text-zinc-900">{p.name}</div>
                      <div className="text-[11px] text-zinc-500">{p.model} · rented</div>
                    </div>
                    <span className="ml-auto text-[11px] font-medium text-zinc-500">$0.03/1k</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 text-[11px] font-medium text-zinc-500">→ You pay them directly</div>
            </div>

            <div className="col-span-12 lg:col-span-4 rounded-2xl border border-violet-200 bg-violet-50 p-4">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-600 text-xs text-white">⬣</span>
                <div className="text-xs font-semibold text-zinc-900">Spine — Orchestration</div>
                <span className="ml-auto rounded-full bg-violet-600 px-2 py-0.5 text-[10px] font-bold text-white">YOURS</span>
              </div>
              <div className="mt-3 text-xs leading-relaxed text-zinc-600">Spine assembles context, routes to intelligence, captures memory. The fabric that makes rented intelligence useful.</div>
              <div className="mt-3 space-y-1.5">
                <div className="rounded-xl bg-white p-2.5 ring-1 ring-violet-200">
                  <div className="text-xs font-semibold text-zinc-900">Context Assembly</div>
                  <div className="text-[11px] text-zinc-600">Gather business context → send to rented LLM</div>
                </div>
                <div className="rounded-xl bg-white p-2.5 ring-1 ring-violet-200">
                  <div className="text-xs font-semibold text-zinc-900">Twin & Agents</div>
                  <div className="text-[11px] text-zinc-600">Invoke intelligence → get proposal → govern</div>
                </div>
                <div className="rounded-xl bg-white p-2.5 ring-1 ring-violet-200">
                  <div className="text-xs font-semibold text-zinc-900">Continuity Capture</div>
                  <div className="text-[11px] text-zinc-600">Save decision + evidence → your memory</div>
                </div>
              </div>
              <div className="mt-3 text-[11px] font-medium text-violet-700">→ We orchestrate, you own</div>
            </div>

            <div className={`col-span-12 lg:col-span-4 rounded-2xl border p-4 transition ${showMemory ? "border-violet-200 bg-violet-600 text-white" : "border-zinc-200 bg-zinc-50 text-zinc-900"}`}>
              <div className="flex items-center gap-2">
                <span className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs ${showMemory ? "bg-white text-violet-600" : "bg-zinc-900 text-white"}`}>◈</span>
                <div className={`text-xs font-semibold ${showMemory ? "text-white" : "text-zinc-900"}`}>Memory Layer</div>
                <span className={`ml-auto rounded-full px-2 py-0.5 text-[10px] font-bold ${showMemory ? "bg-white text-violet-600" : "bg-zinc-900 text-white"}`}>OWNED</span>
              </div>
              <div className={`mt-3 text-xs leading-relaxed ${showMemory ? "text-violet-100" : "text-zinc-600"}`}>Your business context, continuity, work — stored in Spine, owned by you. Portable, exportable, forever.</div>
              <div className="mt-3 space-y-1.5">
                {MEMORY_LAYERS.slice(0, 3).map((m) => (
                  <div key={m.label} className={`rounded-xl p-2.5 ${showMemory ? "bg-white/10 ring-1 ring-white/20" : "bg-white ring-1 ring-zinc-200"}`}>
                    <div className={`text-xs font-semibold ${showMemory ? "text-white" : "text-zinc-900"}`}>{m.label}</div>
                    <div className={`text-[11px] ${showMemory ? "text-violet-100" : "text-zinc-600"}`}>{m.desc}</div>
                  </div>
                ))}
              </div>
              <div className={`mt-3 text-[11px] font-medium ${showMemory ? "text-white" : "text-zinc-500"}`}>→ You own it forever</div>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-3 py-1.5 font-semibold text-white">
              <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" /> Intelligence: rented, ephemeral
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-600 px-3 py-1.5 font-semibold text-white">
              <span className="h-1.5 w-1.5 rounded-full bg-white" /> Memory: owned, permanent
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1.5 font-medium text-zinc-700">
              Spine: the fabric between them
            </span>
          </div>
        </div>
      </div>

      {/* Comparison table */}
      <div className="mx-auto max-w-[1280px] px-6 pb-6">
        <div className="rounded-[20px] border border-zinc-200 bg-white p-5">
          <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500">Rented vs Owned — side by side</div>
          <div className="mt-4 overflow-hidden rounded-2xl border border-zinc-200">
            <div className="grid grid-cols-12 gap-0 bg-zinc-50 text-xs font-semibold uppercase tracking-widest text-zinc-500">
              <div className="col-span-4 p-3">Aspect</div>
              <div className="col-span-4 p-3">Intelligence — rented</div>
              <div className="col-span-4 p-3 bg-violet-50 text-violet-700">Memory — yours</div>
            </div>
            {COMPARISON.map((row, i) => (
              <div key={row.aspect} className={`grid grid-cols-12 gap-0 text-sm ${i % 2 === 0 ? "bg-white" : "bg-zinc-50"}`}>
                <div className="col-span-4 p-3 font-medium text-zinc-900">{row.aspect}</div>
                <div className="col-span-4 p-3 text-zinc-600">{row.rented}</div>
                <div className="col-span-4 p-3 bg-violet-50 font-medium text-zinc-900">{row.owned}</div>
              </div>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-12 gap-3 text-xs">
            <div className="col-span-12 sm:col-span-6 rounded-xl bg-zinc-50 p-3">
              <div className="font-semibold text-zinc-900">What this means for pricing</div>
              <div className="mt-1 leading-relaxed text-zinc-600">We don&apos;t charge for intelligence — you already pay OpenAI/Anthropic. We charge for <span className="font-semibold text-zinc-900">memory & flow</span>: records stored, events processed, continuity preserved. That&apos;s the value we create.</div>
            </div>
            <div className="col-span-12 sm:col-span-6 rounded-xl bg-violet-50 p-3">
              <div className="font-semibold text-violet-900">What this means for trust</div>
              <div className="mt-1 leading-relaxed text-zinc-600">Customer can leave any intelligence provider, never lose memory. Can leave Spine, take memory with them. <span className="font-semibold text-violet-900">No lock-in anywhere</span> — that&apos;s why they trust us with their business context.</div>
            </div>
          </div>
        </div>
      </div>

      {/* Commercial model */}
      <div className="mx-auto max-w-[1280px] px-6 pb-8">
        <div className="grid grid-cols-12 gap-3">
          <div className="col-span-12 lg:col-span-8 rounded-[20px] border border-zinc-200 bg-white p-5">
            <div className="text-xs font-semibold uppercase tracking-widest text-zinc-500">Commercial model — we charge for memory, not intelligence</div>
            <div className="mt-4 grid grid-cols-12 gap-3">
              <div className="col-span-12 sm:col-span-6 rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
                <div className="text-xs font-semibold text-zinc-500">You pay them (intelligence)</div>
                <div className="mt-2 text-sm font-semibold text-zinc-900">OpenAI / Anthropic / Google</div>
                <div className="mt-1 text-xs leading-relaxed text-zinc-600">Your API keys, your bill, your choice. $0.03/1k tokens, pass-through. Swap anytime.</div>
                <div className="mt-3 rounded-xl bg-white p-2.5 text-xs">
                  <div className="font-mono text-zinc-500">Per-token usage, billed by the vendor at their current list price</div>
                  <div className="font-mono text-zinc-500">Customer holds the vendor account and the invoice</div>
                  <div className="mt-1 font-semibold text-zinc-900">→ You pay them directly</div>
                </div>
              </div>
              <div className="col-span-12 sm:col-span-6 rounded-2xl border border-violet-200 bg-violet-50 p-4">
                <div className="text-xs font-semibold text-violet-700">You pay us (memory & flow)</div>
                <div className="mt-2 text-sm font-semibold text-zinc-900">Spine — storage, flow, continuity</div>
                <div className="mt-1 text-xs leading-relaxed text-zinc-600">Records stored, events processed, continuity preserved. That&apos;s our value.</div>
                <div className="mt-3 rounded-xl bg-white p-2.5 text-xs">
                  <div className="font-mono text-zinc-500">Records: $0.50/1k · Events: $0.30/1k</div>
                  <div className="font-mono text-zinc-500">AI invocations: $2/1k (orchestration)</div>
                  <div className="mt-1 font-semibold text-violet-700">→ You pay us for memory</div>
                </div>
              </div>
            </div>
            <div className="mt-4 rounded-xl bg-zinc-900 p-4 text-sm">
              <div className="font-semibold text-white">Your principle, as pricing:</div>
              <div className="mt-1 leading-relaxed text-zinc-400">Intelligence is rented — customer brings their own LLM subscription, we don&apos;t mark it up. Memory is yours — we charge for storing and flowing your business context. That&apos;s fair, that&apos;s portable, that&apos;s why they trust us.</div>
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                <span className="rounded-full bg-white px-2.5 py-1 font-semibold text-zinc-900">Intelligence: pass-through</span>
                <span className="rounded-full bg-violet-600 px-2.5 py-1 font-semibold text-white">Memory: our product</span>
                <span className="rounded-full border border-zinc-700 bg-zinc-800 px-2.5 py-1 font-medium text-zinc-300">No double-charging</span>
              </div>
            </div>
          </div>
          <div className="col-span-12 lg:col-span-4 rounded-[20px] border border-zinc-200 bg-white p-5">
            <div className="text-xs font-semibold uppercase tracking-widest text-zinc-500">Why this wins</div>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-zinc-600">
              <div className="flex gap-2">
                <span className="text-violet-600">→</span>
                <span><span className="font-semibold text-zinc-900">No lock-in:</span> Customer can swap model vendors tomorrow, memory stays. They trust us because we don&apos;t hold them hostage.</span>
              </div>
              <div className="flex gap-2">
                <span className="text-violet-600">→</span>
                <span><span className="font-semibold text-zinc-900">Cost control:</span> They see intelligence cost (their OpenAI bill) and memory cost (our flow bill) separately. No hidden markup.</span>
              </div>
              <div className="flex gap-2">
                <span className="text-violet-600">→</span>
                <span><span className="font-semibold text-zinc-900">Future-proof:</span> New model drops? They adopt it day one, we orchestrate it. We don&apos;t need to rebuild, they don&apos;t need to migrate.</span>
              </div>
            </div>
            <div className="mt-4 rounded-xl bg-violet-50 p-3 text-xs">
              <div className="font-semibold text-violet-900">Your words, built:</div>
              <div className="mt-1 italic leading-relaxed text-zinc-700">&quot;Intelligence is rented and memory is yours&quot; — that&apos;s not a tagline, that&apos;s the architecture. Rented intelligence, owned memory, Spine in between.</div>
            </div>
            <div className="mt-4 flex gap-2">
              <Link href="/estate/pricing" className="flex-1 rounded-full border border-zinc-200 bg-white py-2 text-center text-xs font-medium text-zinc-700 hover:bg-zinc-50">Pricing →</Link>
              <Link href="/estate/capabilities" className="flex-1 rounded-full bg-zinc-900 py-2 text-center text-xs font-semibold text-white hover:bg-zinc-800">Capabilities →</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
