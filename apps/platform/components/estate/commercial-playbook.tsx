"use client";

import { useState } from "react";
import Link from "next/link";

// Commercial portfolio - grouped by monetization potential, not hosting
const PORTFOLIO = [
  {
    id: "suite",
    label: "The Suite",
    tag: "Sell as one product",
    count: 19,
    revenue: "Primary",
    color: "emerald",
    description: "19 Cloudflare surfaces already live with traffic. This IS the product — marketing + app + 16 workflow doors.",
    items: [
      { name: "SpineWorkspace App", url: "app.spineworkspace.com", visitors: 5286, price: "$49-199/seat", buyer: "CS / Ops teams", readiness: 85, note: "Sign-in live. Add Stripe → charge tomorrow." },
      { name: "16 Workflow Pages", url: "*.spineworkspace.com", visitors: 4045, price: "Included in suite", buyer: "All 13 domains", readiness: 90, note: "Already routing. Gate with entitlements." },
      { name: "SpineWorkspace.com", url: "spineworkspace.com", visitors: 4045, price: "Marketing", buyer: "Inbound", readiness: 95, note: "Keep as is. Add pricing + checkout." },
    ],
    action: "Add Stripe + Descope entitlements to spineworkspace-web Worker. One billing integration covers all 19.",
    effort: "2-3 days",
  },
  {
    id: "workbenches",
    label: "Human Workbenches",
    tag: "Highest willingness to pay",
    count: 4,
    revenue: "$2k-10k ACV each",
    color: "violet",
    description: "4 Lovable/Firebase workbenches with real UX. Customers pay for these — they're the 'jobs to be done'.",
    items: [
      { name: "Customer Success Workbench", url: "cs.spineworkspace.com", visitors: 0, price: "$99-299/mo", buyer: "CS leaders", readiness: 60, note: "Lovable UX is good. Wrap with auth + billing, keep hosted there." },
      { name: "Business Cockpit", url: "business-cockpit.spineworkspace.com", visitors: 0, price: "$149-499/mo", buyer: "Founders / COOs", readiness: 55, note: "Executive dashboard. High ACV. Needs tenant isolation." },
      { name: "TwinSpace", url: "twinspace.spineworkspace.com", visitors: 98, price: "$49-199/mo", buyer: "AI-forward teams", readiness: 40, note: "Degraded (98 blocks). Fix WAF, then monetize continuity." },
      { name: "IntegrateWise Ops", url: "ops.integratewise.ai", visitors: 0, price: "$199-599/mo", buyer: "Ops / RevOps", readiness: 50, note: "Separate CF account. Keep separate, bill via gateway." },
    ],
    action: "Don't rebuild. Add gateway auth in front (Cloudflare Access or Descope). Bill via Stripe, proxy to Lovable origin.",
    effort: "1 week per workbench",
  },
  {
    id: "incubate",
    label: "Incubate & Harvest",
    tag: "Future suite features",
    count: 7,
    revenue: "R&D",
    color: "amber",
    description: "Vercel experiments with zero traffic. Don't sell — harvest patterns into the Suite.",
    items: [
      { name: "SpineWorkOS / SpineOS", url: "spineworkos.vercel.app", visitors: 0, price: "—", buyer: "Internal", readiness: 30, note: "OS shell experiments. Extract layout patterns." },
      { name: "Customer Zero", url: "zerocustomer.spineworkspace.com", visitors: 0, price: "—", buyer: "Design partner", readiness: 35, note: "Keep as design-partner tenant, not product." },
      { name: "Organization Memory", url: "org-memory.spineworkspace.com", visitors: 0, price: "Add-on $29/mo", buyer: "All suite customers", readiness: 45, note: "Continuity is differentiator. Ship as suite add-on." },
      { name: "IntegrateWise Branding", url: "integratewise-branding", visitors: 0, price: "—", buyer: "—", readiness: 20, note: "Archive. Branding done." },
    ],
    action: "No billing. Use as pattern library. When a view is validated, rebuild it in spineworkspace-live (Tier 2) and ship to Cloudflare.",
    effort: "Ongoing harvest",
  },
];

const PATHS = [
  {
    id: "standalone",
    title: "Path A — Standalone",
    subtitle: "Fastest to revenue",
    time: "This week",
    cost: "$0 code merge",
    bestFor: "Prove willingness to pay",
    steps: [
      "Keep every deployment where it is (Cloudflare, Vercel, Lovable, Firebase)",
      "Add Descope auth + Stripe checkout to each workbench origin (1 env var each)",
      "Set price per workbench: CS $99, Cockpit $149, TwinSpace $49",
      "Sell separately. No SSO, no bundle. Just 4 Stripe products.",
    ],
    pros: ["Live in days", "No engineering risk", "Tests pricing independently"],
    cons: ["4 logins for customer", "No bundle leverage", "Churn risk"],
    verdict: "Do this for 30 days to get first $10k MRR and learn pricing.",
  },
  {
    id: "gateway",
    title: "Path B — Gateway Bundle",
    subtitle: "Best commercial model",
    time: "2-3 weeks",
    cost: "$0 code merge",
    bestFor: "Scale to $100k MRR",
    steps: [
      "Deploy one Cloudflare Worker as gateway: gateway.spineworkspace.com",
      "Gateway handles: Descope SSO → entitlement check → Stripe billing → proxy to origin",
      "Customer logs in once, sees all workbenches they paid for. Origins stay separate.",
      "Sell as suite: Starter $199 (App + 3 workbenches), Pro $499 (all), Enterprise custom",
    ],
    pros: ["One login, one bill", "Bundle pricing power", "Origins stay separate — zero merge"],
    cons: ["Gateway is new infra", "Needs entitlement mapping"],
    verdict: "This is the commercial architecture. Standalone proves it, Gateway scales it.",
  },
  {
    id: "harvest",
    title: "Path C — Gradual Harvest",
    subtitle: "Long-term moat",
    time: "3-6 months",
    cost: "Rebuild in spineworkspace-live",
    bestFor: "Single codebase at scale",
    steps: [
      "Keep Gateway (Path B) running — customers never notice migration",
      "Pick best Lovable view each sprint, rebuild in packages/workbenches (this repo)",
      "Ship rebuilt view to Cloudflare, flip gateway route from Lovable → Cloudflare origin",
      "After 6 months, Lovable origins are empty — decommission, now truly unified",
    ],
    pros: ["Ends with one codebase", "Zero downtime migration", "Customers see continuous improvement"],
    cons: ["Slowest", "Requires product velocity"],
    verdict: "Start after Gateway is live. Harvest is optimization, not prerequisite.",
  },
];

export function CommercialPlaybook() {
  const [activePath, setActivePath] = useState("gateway");
  const [expandedGroup, setExpandedGroup] = useState<string | null>("suite");

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-zinc-100">
      {/* Top bar */}
      <div className="sticky top-0 z-20 border-b border-zinc-800 bg-[#0a0a0b]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-6 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-zinc-900">
              <span className="text-[13px] font-bold tracking-tight">S</span>
            </div>
            <div className="hidden sm:block">
              <div className="text-[13px] font-semibold tracking-tight">Commercial Playbook</div>
              <div className="text-[11px] text-zinc-500">Monetize 30 surfaces without merging code</div>
            </div>
            <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-zinc-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              1,030 uniques · 21k req/day · live
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/estate" className="hidden sm:inline-flex items-center rounded-full border border-zinc-800 bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800">
              Estate Hub
            </Link>
            <Link href="/overview" className="inline-flex items-center rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-900 hover:bg-zinc-100">
              Platform Console →
            </Link>
          </div>
        </div>
      </div>

      {/* Hero — the answer */}
      <div className="mx-auto max-w-[1280px] px-6 pb-8 pt-10">
        <div className="max-w-[760px]">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-amber-400">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            You don&apos;t need to merge. You need a gateway.
          </div>
          <h1 className="mt-4 text-balance text-[32px] font-[650] leading-[0.95] tracking-[-0.03em] text-white md:text-[42px]">
            Keep 30 apps where they are.
            <br />
            <span className="text-zinc-500">Sell them as one product.</span>
          </h1>
          <p className="mt-4 max-w-[640px] text-[15px] leading-relaxed text-zinc-400">
            Your 19 Cloudflare surfaces already get 1k uniques/day. Your 4 Lovable workbenches have the UX customers pay for. Merging codebases delays revenue by months. A gateway makes them feel unified in weeks — with zero migration.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <a href="#paths" className="inline-flex items-center rounded-full bg-white px-4 py-2 text-sm font-semibold text-zinc-900 hover:bg-zinc-100">
              See 3 paths →
            </a>
            <a href="#portfolio" className="inline-flex items-center rounded-full border border-zinc-800 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-300 hover:bg-zinc-800">
              Portfolio breakdown
            </a>
            <span className="inline-flex items-center rounded-full border border-zinc-800 px-3 py-2 text-xs text-zinc-500">No code merge required</span>
          </div>
        </div>

        {/* Key metric */}
        <div className="mt-8 grid grid-cols-12 gap-3">
          <div className="col-span-12 md:col-span-8 rounded-[20px] border border-zinc-800 bg-zinc-900/50 p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500">What you have today</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-400 ring-1 ring-emerald-500/20">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> 19 live · Cloudflare · 5,286 app visits/day
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/10 px-3 py-1.5 text-xs font-medium text-violet-300 ring-1 ring-violet-500/20">
                    4 workbenches · Lovable/Firebase · ready to bill
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-400 ring-1 ring-zinc-700">
                    7 experiments · Vercel · harvest, don&apos;t sell
                  </span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500">Fastest path to $10k MRR</div>
                <div className="mt-1 text-2xl font-semibold tracking-tight text-white">7 days</div>
                <div className="text-xs text-zinc-500">Stripe on 4 workbenches, no gateway</div>
              </div>
            </div>
          </div>
          <div className="col-span-12 md:col-span-4 rounded-[20px] border border-amber-500/20 bg-amber-500/[0.06] p-5">
            <div className="text-[11px] font-semibold uppercase tracking-widest text-amber-400">Founder decision</div>
            <div className="mt-2 text-sm font-medium leading-snug text-white">Don&apos;t rebuild Lovable UX. Wrap it, bill it, harvest it later.</div>
            <div className="mt-2 text-xs leading-relaxed text-zinc-400">Lovable gave you validated views for free. Rebuilding them now is waste. Gateway lets you charge while you harvest at leisure.</div>
          </div>
        </div>
      </div>

      {/* Portfolio — grouped by commercial potential */}
      <div id="portfolio" className="mx-auto max-w-[1280px] px-6 py-8">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-[13px] font-semibold uppercase tracking-widest text-zinc-500">Portfolio — grouped by how you sell it</h2>
          <span className="text-xs text-zinc-600">Click to expand pricing & readiness</span>
        </div>

        <div className="mt-4 grid grid-cols-12 gap-4">
          {PORTFOLIO.map((group) => (
            <div key={group.id} className="col-span-12 md:col-span-4">
              <button
                onClick={() => setExpandedGroup(expandedGroup === group.id ? null : group.id)}
                className={`group w-full text-left rounded-[20px] border p-5 text-left transition ${
                  expandedGroup === group.id ? "border-zinc-700 bg-zinc-900" : "border-zinc-800 bg-zinc-900/40 hover:bg-zinc-900 hover:border-zinc-700"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest ${
                      group.color === "emerald" ? "bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/20" :
                      group.color === "violet" ? "bg-violet-500/15 text-violet-300 ring-1 ring-violet-500/20" :
                      "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/20"
                    }`}>
                      {group.tag}
                    </div>
                    <div className="mt-2 text-[17px] font-semibold tracking-tight text-white">{group.label}</div>
                    <div className="text-xs text-zinc-500">{group.count} surfaces · {group.revenue}</div>
                  </div>
                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs transition ${expandedGroup === group.id ? "border-zinc-600 bg-zinc-800 text-white" : "border-zinc-800 bg-zinc-900 text-zinc-500 group-hover:border-zinc-700"}`}>
                    {expandedGroup === group.id ? "−" : "+"}
                  </span>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-zinc-400">{group.description}</p>
                <div className="mt-3 flex items-center gap-2 text-[11px]">
                  <span className="font-medium text-zinc-300">{group.effort}</span>
                  <span className="text-zinc-600">·</span>
                  <span className="text-zinc-500 truncate">{group.action.slice(0, 48)}…</span>
                </div>
              </button>

              {expandedGroup === group.id && (
                <div className="mt-3 space-y-2">
                  {group.items.map((item) => (
                    <div key={item.name} className="rounded-2xl border border-zinc-800 bg-[#111113] p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-white truncate">{item.name}</div>
                          <div className="text-[11px] text-zinc-500 truncate">{item.url} {item.visitors ? `· ${item.visitors.toLocaleString()} visits` : ""}</div>
                        </div>
                        <span className={`shrink-0 rounded-full px-2 py-1 text-[11px] font-semibold ${
                          item.readiness >= 80 ? "bg-emerald-500/15 text-emerald-400" :
                          item.readiness >= 50 ? "bg-amber-500/15 text-amber-300" :
                          "bg-zinc-800 text-zinc-400"
                        }`}>
                          {item.readiness}% ready
                        </span>
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <div className="rounded-xl bg-zinc-900 px-3 py-2">
                          <div className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500">Price</div>
                          <div className="mt-1 text-xs font-medium text-white">{item.price}</div>
                        </div>
                        <div className="rounded-xl bg-zinc-900 px-3 py-2">
                          <div className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500">Buyer</div>
                          <div className="mt-1 text-xs font-medium text-white">{item.buyer}</div>
                        </div>
                      </div>
                      <div className="mt-2 text-[11px] leading-relaxed text-zinc-500">{item.note}</div>
                    </div>
                  ))}
                  <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-3">
                    <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-400">Next step</div>
                    <div className="mt-1 text-xs leading-relaxed text-zinc-300">{group.action}</div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Three paths */}
      <div id="paths" className="mx-auto max-w-[1280px] px-6 py-8">
        <h2 className="text-[13px] font-semibold uppercase tracking-widest text-zinc-500">Three paths — pick one, don&apos;t merge</h2>
        <p className="mt-2 max-w-[720px] text-sm leading-relaxed text-zinc-400">
          All three keep codebases separate. Difference is how customers experience them: 4 logins (A), 1 login via gateway (B), or 1 codebase eventually (C). Start with A, graduate to B, harvest to C.
        </p>

        <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
          {PATHS.map((p) => (
            <button
              key={p.id}
              onClick={() => setActivePath(p.id)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
                activePath === p.id ? "bg-white text-zinc-900" : "border border-zinc-800 bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
              }`}
            >
              {p.title}
            </button>
          ))}
        </div>

        {PATHS.filter(p => p.id === activePath).map((path) => (
          <div key={path.id} className="mt-4 grid grid-cols-12 gap-4">
            <div className="col-span-12 lg:col-span-7 rounded-[20px] border border-zinc-800 bg-zinc-900 p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500">{path.subtitle}</div>
                  <div className="mt-1 text-[20px] font-semibold tracking-tight text-white">{path.title}</div>
                  <div className="mt-1 text-xs text-zinc-500">Best for: {path.bestFor}</div>
                </div>
                <div className="flex gap-2">
                  <span className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-zinc-900">{path.time}</span>
                  <span className="rounded-full border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-300">{path.cost}</span>
                </div>
              </div>

              <ol className="mt-6 space-y-3">
                {path.steps.map((step, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-xs font-bold text-zinc-900">{i + 1}</span>
                    <span className="pt-0.5 text-sm leading-relaxed text-zinc-300">{step}</span>
                  </li>
                ))}
              </ol>

              <div className="mt-6 rounded-2xl border border-amber-500/20 bg-amber-500/[0.07] p-4">
                <div className="text-xs font-semibold text-amber-300">Verdict</div>
                <div className="mt-1 text-sm leading-relaxed text-zinc-300">{path.verdict}</div>
              </div>
            </div>

            <div className="col-span-12 lg:col-span-5 space-y-4">
              <div className="rounded-[20px] border border-zinc-800 bg-zinc-900/50 p-5">
                <div className="text-xs font-semibold uppercase tracking-widest text-emerald-400">Pros</div>
                <ul className="mt-3 space-y-2">
                  {path.pros.map((pro) => (
                    <li key={pro} className="flex gap-2 text-sm text-zinc-300">
                      <span className="text-emerald-500">✓</span> {pro}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-[20px] border border-zinc-800 bg-zinc-900/50 p-5">
                <div className="text-xs font-semibold uppercase tracking-widest text-zinc-500">Cons</div>
                <ul className="mt-3 space-y-2">
                  {path.cons.map((con) => (
                    <li key={con} className="flex gap-2 text-sm text-zinc-400">
                      <span className="text-zinc-600">—</span> {con}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-[20px] border border-zinc-800 bg-[#111113] p-5">
                <div className="text-xs font-semibold uppercase tracking-widest text-zinc-500">What you need to build</div>
                <div className="mt-3 space-y-2 text-xs leading-relaxed text-zinc-400">
                  {path.id === "standalone" && (
                    <>
                      <div>• Stripe products (4) + Descope project (1) — no code</div>
                      <div>• Add 2 env vars to each origin: <code className="rounded bg-zinc-800 px-1 py-0.5 text-zinc-300">DESCOPE_PROJECT_ID</code> + <code className="rounded bg-zinc-800 px-1 py-0.5 text-zinc-300">STRIPE_PRICE_ID</code></div>
                      <div>• Gate routes with middleware — 20 lines per app</div>
                    </>
                  )}
                  {path.id === "gateway" && (
                    <>
                      <div>• One Cloudflare Worker: <code className="rounded bg-zinc-800 px-1 py-0.5 text-zinc-300">gateway.spineworkspace.com</code></div>
                      <div>• Descope SSO + entitlement table (D1 or Neon) + Stripe billing</div>
                      <div>• Proxy table: path → origin (Lovable, Vercel, Workers)</div>
                      <div>• Customer sees one nav, one bill — origins stay separate</div>
                    </>
                  )}
                  {path.id === "harvest" && (
                    <>
                      <div>• Gateway already live (Path B) — customers unaffected</div>
                      <div>• Each sprint: pick one Lovable view → rebuild in <code className="rounded bg-zinc-800 px-1 py-0.5 text-zinc-300">packages/workbenches</code></div>
                      <div>• Ship to Cloudflare, flip gateway route — zero downtime</div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}

        <div className="mt-4 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-400">
            <span className="h-2 w-2 rounded-full bg-emerald-500" /> Recommended: A → B → C
          </span>
          <span className="inline-flex items-center rounded-full border border-zinc-800 px-3 py-1.5 text-xs text-zinc-500">Start with A this week, B next sprint, C over quarters</span>
        </div>
      </div>

      {/* Minimal checklist to charge */}
      <div className="mx-auto max-w-[1280px] px-6 py-8">
        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-12 lg:col-span-7 rounded-[20px] border border-zinc-800 bg-zinc-900 p-6">
            <h3 className="text-sm font-semibold text-white">Minimal checklist to start charging — without merging</h3>
            <p className="mt-1 text-xs leading-relaxed text-zinc-500">You don&apos;t need multi-tenancy, RBAC, or a unified DB to charge. You need 4 things per workbench.</p>

            <div className="mt-5 space-y-3">
              {[
                { title: "1. Auth gate", desc: "Descope (you already have DESCOPE_PROJECT_ID) in front of each origin. One project, all workbenches. 1 env var.", done: true },
                { title: "2. Stripe product", desc: "Create 4 Stripe products: CS Workbench $99, Cockpit $149, TwinSpace $49, Ops $199. No code — dashboard only.", done: true },
                { title: "3. Entitlement check", desc: "Middleware: if user has Stripe subscription → allow, else → /pricing. 20 lines. Copy-paste per origin.", done: false },
                { title: "4. Tenant header", desc: "Pass TENANT_HEADER (you already have it) from gateway/auth to origin. Origin scopes queries by tenant. No DB merge.", done: true },
              ].map((item) => (
                <div key={item.title} className="flex gap-3 rounded-2xl border border-zinc-800 bg-[#111113] p-4">
                  <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs ${item.done ? "bg-emerald-500 text-white" : "bg-zinc-800 text-zinc-500 border border-zinc-700"}`}>
                    {item.done ? "✓" : "○"}
                  </span>
                  <div>
                    <div className="text-sm font-medium text-white">{item.title}</div>
                    <div className="mt-1 text-xs leading-relaxed text-zinc-400">{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-2xl bg-white p-4 text-zinc-900">
              <div className="text-xs font-semibold uppercase tracking-widest text-zinc-500">What you DON&apos;T need</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {["No DB merge", "No monorepo", "No rewrite", "No unified UI", "No migration"].map((t) => (
                  <span key={t} className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700">{t}</span>
                ))}
              </div>
              <div className="mt-2 text-xs leading-relaxed text-zinc-600">Those are Path C optimizations. They don&apos;t block revenue. Ship Path A/B first, harvest later.</div>
            </div>
          </div>

          <div className="col-span-12 lg:col-span-5 space-y-4">
            <div className="rounded-[20px] border border-zinc-800 bg-zinc-900/50 p-5">
              <h4 className="text-xs font-semibold uppercase tracking-widest text-zinc-500">Pricing architecture</h4>
              <div className="mt-4 space-y-3">
                <div className="rounded-2xl border border-zinc-800 bg-[#111113] p-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-semibold text-white">Starter</span>
                    <span className="text-sm font-semibold text-white">$199<span className="text-xs font-normal text-zinc-500">/mo</span></span>
                  </div>
                  <div className="mt-1 text-xs text-zinc-500">App + 1 workbench · 5 seats · for small CS teams</div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-[11px] text-zinc-300">App</span>
                    <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-[11px] text-zinc-300">CS Workbench</span>
                  </div>
                </div>
                <div className="rounded-2xl border border-violet-500/30 bg-violet-500/[0.08] p-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-semibold text-white">Pro <span className="ml-1 rounded-full bg-violet-500 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-white">Most popular</span></span>
                    <span className="text-sm font-semibold text-white">$499<span className="text-xs font-normal text-zinc-500">/mo</span></span>
                  </div>
                  <div className="mt-1 text-xs text-zinc-400">All workbenches · 20 seats · for RevOps + CS</div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    <span className="rounded-full bg-violet-500/20 px-2 py-0.5 text-[11px] text-violet-200">App</span>
                    <span className="rounded-full bg-violet-500/20 px-2 py-0.5 text-[11px] text-violet-200">CS</span>
                    <span className="rounded-full bg-violet-500/20 px-2 py-0.5 text-[11px] text-violet-200">Cockpit</span>
                    <span className="rounded-full bg-violet-500/20 px-2 py-0.5 text-[11px] text-violet-200">TwinSpace</span>
                    <span className="rounded-full bg-violet-500/20 px-2 py-0.5 text-[11px] text-violet-200">Ops</span>
                  </div>
                </div>
                <div className="rounded-2xl border border-zinc-800 bg-[#111113] p-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-semibold text-white">Enterprise</span>
                    <span className="text-sm font-semibold text-white">Custom</span>
                  </div>
                  <div className="mt-1 text-xs text-zinc-500">All workbenches + SSO + SLA · for 100+ seat orgs</div>
                </div>
              </div>
              <div className="mt-3 text-[11px] leading-relaxed text-zinc-500">Gateway enforces entitlements. Customer pays once, sees only what they bought. No per-workbench billing.</div>
            </div>

            <div className="rounded-[20px] border border-emerald-500/20 bg-emerald-500/[0.06] p-5">
              <div className="text-xs font-semibold uppercase tracking-widest text-emerald-400">This week&apos;s action</div>
              <ol className="mt-3 space-y-2 text-sm leading-relaxed text-zinc-300">
                <li className="flex gap-2"><span className="text-emerald-500">1.</span> Create 4 Stripe products (30 min, no code)</li>
                <li className="flex gap-2"><span className="text-emerald-500">2.</span> Add Descope gate to cs + business-cockpit (1 day)</li>
                <li className="flex gap-2"><span className="text-emerald-500">3.</span> Put pricing on spineworkspace.com (this repo, 1 page)</li>
                <li className="flex gap-2"><span className="text-emerald-500">4.</span> Sell to 3 design partners at $99 — learn, then build gateway</li>
              </ol>
              <div className="mt-4 flex gap-2">
                <Link href="/estate" className="inline-flex items-center rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-900">View Estate Hub →</Link>
                <a href="https://app.spineworkspace.com" target="_blank" rel="noreferrer" className="inline-flex items-center rounded-full border border-zinc-700 bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-zinc-300">Open App ↗</a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-zinc-800 py-6">
        <div className="mx-auto max-w-[1280px] px-6">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-600">
            <span>SpineWorkspace Commercial Playbook · No merge required · Gateway architecture · Nov 2026</span>
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> 30 surfaces · 1 gateway · 1 bill
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
