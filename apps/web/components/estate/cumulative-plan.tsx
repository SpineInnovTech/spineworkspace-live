"use client";

import Link from "next/link";

// ── 10-month build record (verified 2026-11-03, spineworkspace-live) ──
const BUILD_RECORD = {
  commits: 5390,
  prs: { opened: 773, merged: 680 },
  repoSize: "355 MB",
  activeDays: 229,
  streak: 52,
  peakMonth: { name: "Oct 2026", commits: 1786 },
  peakDay: { date: "2026-10-03", commits: 261 },
  window: "Feb 2026 → Nov 2026",
  created: "2026-02-12",
};

const MONTHS = [
  { m: "Dec", c: 63 }, { m: "Jan", c: 8 }, { m: "Feb", c: 45 }, { m: "Mar", c: 313 },
  { m: "Apr", c: 637 }, { m: "May", c: 124 }, { m: "Jun", c: 588 }, { m: "Jul", c: 526 },
  { m: "Aug", c: 416 }, { m: "Sep", c: 755 }, { m: "Oct", c: 1786 }, { m: "Nov", c: 200 },
];

const PHASES = [
  { name: "Groundwork", when: "Dec 25–Jan 26", note: "Hub controller, webhooks, first marketing surface. The “hub” concept appears and never leaves.", commits: 71 },
  { name: "Unified shell", when: "Feb 26", note: "150+ roles, 50+ industries, 12 departments → one shell. “Role determines view, not multiple shells.”", commits: 45 },
  { name: "Signal & governance", when: "Mar 26", note: "Canonical ID extraction, KT Note data-flow, Flows A/B/C, MCP config, .ai migration.", commits: 313 },
  { name: "Connectors & Twin Chat", when: "Apr 26", note: "11 connector gaps closed. Twin Chat becomes entity-scoped with write-back. CODEOWNERS after key leak.", commits: 637 },
  { name: "Memory & resilience", when: "May 26", note: "Memory layer schema, gateway resilience, “ZERO PYTHON” — TS replaces Python analyzer.", commits: 124 },
  { name: "Constitution frozen", when: "Jun 26", note: "Platform Constitution v1.0, Three Pillars, 4 version tags in 6 days — “production ready.”", commits: 588 },
  { name: "Spine Network", when: "Jul 26", note: "spine-mcp → spine-network, 64-row connector catalog in Neon, marketplace contract. 29 Vercel projects.", commits: 526 },
  { name: "Rebrand", when: "Aug 26", note: "IntegrateWise → SpineWorkspace. Business-context-first (18 docs), gap ledger, verify gates.", commits: 416 },
  { name: "Canon freeze", when: "Sep 26", note: "Identity, first-release vertical, fabric state model frozen. Provider adapter factory. HomeView → authorized projections.", commits: 755 },
  { name: "Go-live gate", when: "Oct 26", note: "Heaviest month ×2.4. Release engineering replaces feature work. Staging→dev→main promotion.", commits: 1786 },
  { name: "Onboarding & workbench", when: "Nov 26", note: "Registry-backed host picker, single auth, workbench visual language, server-resolved navigation, Vercel Git deploys.", commits: 200 },
];

const APPS = [
  { name: "web", desc: "Human Workbench shell + projections", status: "live" },
  { name: "activation", desc: "Activation Manager + readiness", status: "live" },
  { name: "auth", desc: "One Access — auth console", status: "live" },
  { name: "connector", desc: "Connector catalog & grants", status: "live" },
  { name: "desktop", desc: "Desktop shell (Tauri)", status: "build" },
  { name: "docs", desc: "Canon & architecture docs", status: "live" },
  { name: "marketing", desc: "SpineWorkspace marketing", status: "live" },
  { name: "mcp-servers", desc: "MCP pool & registry", status: "live" },
  { name: "mobile", desc: "Mobile shell", status: "build" },
  { name: "one-access", desc: "One Access — sign-in", status: "live" },
  { name: "one-access-console", desc: "Tenant & membership console", status: "live" },
  { name: "platform", desc: "Platform console", status: "live" },
  { name: "platform-console", desc: "Platform ops console", status: "live" },
];

const PACKAGES = [
  "design-system", "workbenches", "workbench-config", "projection-engine", "projection-contracts",
  "spine-schema", "spine-entities", "spine-network", "auth", "rbac", "tenancy", "connectors",
  "connector-contracts", "adapters", "capability", "intelligence", "memory", "context", "kernel",
  "gateway-sdk", "model-gateway", "hermes-spine-memory", "discovery-fabric", "domain-shells",
];

const PLANES = [
  { n: 1, name: "Identity & Authority", status: "question", owner: "auth, rbac, tenancy, one-access" },
  { n: 2, name: "Ecosystem & Integration", status: "aligned", owner: "connector, mcp-connector, marketplace" },
  { n: 3, name: "Discovery & Activation", status: "gap", owner: "activation, platform-discovery" },
  { n: 4, name: "Ingestion & Normalization", status: "aligned", owner: "gateway, loader, normalizer, pipeline" },
  { n: 5, name: "Spine & Continuity", status: "gap", owner: "spine, knowledge, continuity, signals" },
  { n: 6, name: "Projection & Experience", status: "naming", owner: "projection-engine, workbenches, web" },
  { n: 7, name: "Cognitive & Agent Runtime", status: "partial", owner: "twin-orchestrator, adk, intelligence" },
  { n: 8, name: "Capability & Governance", status: "strongest", owner: "capability, govern, mcp-pool" },
  { n: 9, name: "Execution & Closure", status: "aligned", owner: "hermes, pipeline, workflow" },
];

const GAPS = [
  { id: "G-01", title: "Three continuity domains → two", status: "closed", sev: "—", note: "Fixed 2026-08-31: org / personal / ai scopes. 27 tests. No CouchDB provisioned — no migration needed." },
  { id: "G-02", title: "Personal Contextual Spine does not exist", status: "open", sev: "CRITICAL", note: "Zero code matches across apps/packages/services. First-class personal plane missing." },
  { id: "G-03", title: "Twin Workbench vs AI Workbench", status: "closed", sev: "—", note: "ADR-2026-08-31-01. Twin is actor inside AI Workbench, not the environment." },
  { id: "G-04", title: "“Workbench” means 3 things", status: "partly", sev: "—", note: "Dead WorkbenchType deleted. Live DepartmentWorkbench keeps name (hostname/CORS). Convention, not refactor." },
  { id: "G-05", title: "Spine Agents not first-class", status: "open", sev: "HIGH", note: "agent-registry is one file. No per-agent identity/authority/memory. Blocked on G-01." },
  { id: "G-06", title: "Orphaned governance-bypass middleware", status: "closed", sev: "—", note: "Deleted 2026-08-31. 362 lines, requiresApproval:false, zero importers." },
  { id: "G-07", title: "Activation Bridge / Discovery Engine unfindable", status: "open", sev: "HIGH", note: "PR #778 adds workspace_activations + agent-activation-policy. Still no canonical mapping." },
  { id: "G-08", title: "No single canonical doc root", status: "partly", sev: "MEDIUM", note: "Canon + gap register + ADRs now disciplined. Docs still sprawl (docs/ has 20+ top-level folders)." },
  { id: "G-10", title: "AI continuity has no persistent home", status: "open", sev: "HIGH", note: "hermes-spine-memory has zero consumers. Twin memory is in-memory Map (dev-only). Docs fixed, code not." },
  { id: "G-13", title: "CI hard gates", status: "superseded", sev: "—", note: "→ G-27. GitHub Actions hard gates pass on main + PR #779. Dead unit-test step remains." },
  { id: "G-14", title: "Secret rotation & history purge", status: "open", sev: "HIGH", note: "DEFAULT_HS256_KEY burned. DESCOPE_HOST_KEY_* need re-mint with host_adapter claim. Pasted Neon password 2026-11-02." },
  { id: "G-21", title: "Repo namespace cutover", status: "partly", sev: "—", note: "integratewise-live → SpineInnovTech/spineworkspace-live done. 33 source files still say integratewise. Vercel links via repo ID." },
  { id: "G-22", title: "EffectiveConfig not loaded at boot", status: "verified", sev: "—", note: "Verified 2026-10-08. Gateway fail-closed gate + workbench read-only contracts. EFFECTIVE_CONFIG_AUTHORITY=compiled." },
  { id: "G-23", title: "Contributor entry-point surface", status: "open", sev: "—", note: "Phase 1 done (DEVELOPER-ENTRY-POINTS.md). Phases 2–5 open: metrics, facades, blast-radius proof." },
  { id: "G-24", title: "Relational store portability", status: "partly", sev: "—", note: "RelationalStoreAdapter + Neon/pg parity tests. Needs non-Neon live proof + Hyperdrive per deployment." },
  { id: "G-25", title: "Goals-based operating profiles", status: "open", sev: "—", note: "Schema + routes + derivation landed. Live-proven AS/TAS certification + second-tenant denial pending." },
  { id: "G-26", title: "Release lanes inverted", status: "closed", sev: "—", note: "PRs target main directly (ADR-2026-11-03-02). dev is preview, not gate." },
  { id: "G-27", title: "Dead unit-test step in CI", status: "open", sev: "MEDIUM", note: "Hard gates pass, but one job runs no tests. Remove or wire." },
  { id: "G-28", title: "Three identity providers in Gateway", status: "open", sev: "HIGH", note: "Clerk + Descope + Neon principal paths. Needs single-auth decision (Q-1 widened)." },
  { id: "G-29", title: "Host estate self-reporting", status: "open", sev: "MEDIUM", note: "G-19 closed as G-29. Hosts must self-report via re-minted DESCOPE_HOST_KEY_*." },
];

const CUMULATIVE_PLAN = [
  {
    lane: "A — Close the workbench loop",
    why: "The Human Workbench exists as code (packages/workbenches, 18 domains) but is not the default product surface. The AI Workbench has no persistent continuity. Without closing the loop, the canon invariant — shared business reality, separate continuity, governed promotion — is prose, not product.",
    steps: [
      { what: "Make dev.spineworkspace.com the workbench", owner: "apps/web + gateway", doneWhen: "Authenticated principal → tenant → workspace → projection → workbench. No fixture fallback. Verify: gateway-bindings, spine-schema, intelligence-govern.", gap: "G-07, G-22" },
      { what: "Wire AI continuity to a real store", owner: "hermes-spine-memory + continuity", doneWhen: "Twin writes land in ai:{agentId} namespace, survive restart, and never auto-promote to org (memory-promoter.ts already enforces).", gap: "G-10" },
      { what: "Personal Contextual Spine — thin slice", owner: "spine + projection-engine", doneWhen: "One personal plane (e.g. personal notes) with privacy boundary + governed promotion. Not the full canon — one vertical to prove the pattern.", gap: "G-02" },
      { what: "Spine Agents — one governed agent", owner: "agent-registry + govern + hermes", doneWhen: "One agent with identity, authority record, memory namespace, capability grant, and shared Work state. Not a fleet.", gap: "G-05" },
    ],
  },
  {
    lane: "B — Make the estate one product",
    why: "30 surfaces across Cloudflare, Vercel, Lovable, Firebase. Customers see 19 Cloudflare Workers as production. The repo (spineworkspace-live) is the only place to build. Without a routing layer, every new workbench is a new deployment to explain.",
    steps: [
      { what: "Estate Hub as the front door", owner: "apps/web/app/estate", doneWhen: "Every surface catalogued with hosting, source, health, visitors. Users discover workbenches here, deep-link out. Zero migration.", gap: "—" },
      { what: "Harvest Lovable UX into packages/workbenches", owner: "packages/workbenches", doneWhen: "Best views from cs / business-cockpit / TwinSpace rebuilt as projection-driven workbenches. Lovable stays up, not maintained.", gap: "—" },
      { what: "Single auth across the estate", owner: "one-access + gateway", doneWhen: "One principal, one session, every surface. Clerk/Descope/Neon → one. No header forgery (gateway strips caller identity).", gap: "G-28" },
      { what: "Host estate self-reporting", owner: "mcp-pool + gateway", doneWhen: "Every host reports discovered sources via re-minted DESCOPE_HOST_KEY_* with host_adapter claim. Activation readiness derives from evidence, not fixtures.", gap: "G-29, G-14" },
    ],
  },
  {
    lane: "C — Prove it’s real (not described)",
    why: "The through-line of 10 months: the project mistakes describing the system for building it. Jun/Aug (most docs) have fewest commits; Sep/Oct (most commits) have least new doctrine. Healthiest stretch is Sep–Oct where verify gates forced docs and code to agree.",
    steps: [
      { what: "Keep the three verify gates green", owner: "CI + gateway + spine", doneWhen: "verify:gateway-bindings, verify:spine-schema, verify:intelligence-govern pass on every PR. Presence of code ≠ proof.", gap: "G-13 → G-27" },
      { what: "Goals-based operating profiles — live-proven", owner: "spine + pipeline + web", doneWhen: "OrganizationOperatingProfile → Goal → MetricSourceBinding → MetricObservation → GoalEvaluation → AS/TAS block. Second-tenant denial receipt.", gap: "G-25" },
      { what: "Relational store portability — live proof", owner: "adapters + spine", doneWhen: "Same canonical read (kpi_records / work_records) over Neon HTTP and pg wire. One non-Neon Postgres host in CI.", gap: "G-24" },
      { what: "Contributor entry points — measure, don’t just document", owner: "docs/canon + CI", doneWhen: "check:developer-entry-points-alignment + deep-import analysis. Facades only where evidence shows repeated traversal.", gap: "G-23" },
    ],
  },
];

function StatusDot({ status }: { status: string }) {
  const map: Record<string, string> = {
    closed: "bg-emerald-500", verified: "bg-emerald-500",
    open: "bg-amber-500", partly: "bg-sky-500", superseded: "bg-zinc-400",
    aligned: "bg-emerald-500", strongest: "bg-emerald-600", gap: "bg-amber-500",
    partial: "bg-sky-500", naming: "bg-violet-500", question: "bg-amber-500",
    live: "bg-emerald-500", build: "bg-zinc-400",
  };
  return <span className={`inline-block h-2 w-2 rounded-full ${map[status] || "bg-zinc-300"}`} />;
}

function SevBadge({ sev }: { sev: string }) {
  if (sev === "—") return <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold text-zinc-500">—</span>;
  const c = sev === "CRITICAL" ? "bg-red-50 text-red-700 ring-red-200" : sev === "HIGH" ? "bg-amber-50 text-amber-700 ring-amber-200" : "bg-zinc-50 text-zinc-600 ring-zinc-200";
  return <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide ring-1 ${c}`}>{sev}</span>;
}

export function CumulativePlan() {
  const maxC = Math.max(...MONTHS.map(m => m.c));
  return (
    <div className="min-h-screen bg-[#fafaf9]">
      {/* ── Hero ── */}
      <div className="border-b bg-white">
        <div className="mx-auto max-w-[1440px] px-6 py-8">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-3 py-1 text-[11px] font-semibold tracking-wide text-white">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                CUMULATIVE PLAN — 10 MONTHS TO WORKBENCH COMPLETE
              </div>
              <h1 className="mt-3 text-[28px] font-semibold tracking-tight text-zinc-900 md:text-[34px]">
                We didn&apos;t start last week.
                <span className="block text-zinc-500">5,390 commits. One repo. One canon. Now finish the workbench.</span>
              </h1>
              <p className="mt-3 max-w-[720px] text-sm leading-relaxed text-zinc-600">
                This page consolidates <span className="font-semibold text-zinc-900">every imported project, every chat, and the full 10-month build record</span> of{" "}
                <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs font-medium">SpineInnovTech/spineworkspace-live</code> (created 2026-02-12, 355 MB, 229 active days) into a single plan.
                It is the answer to “what do we have, what&apos;s published, what&apos;s missing, and what do we do next?”
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href="/estate" className="rounded-full bg-zinc-900 px-4 py-1.5 text-xs font-medium text-white hover:bg-zinc-800">← Estate Hub (30 surfaces)</Link>
                <a href="https://dev.spineworkspace.com" target="_blank" rel="noreferrer" className="rounded-full border bg-white px-4 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50">Open dev.spineworkspace.com ↗</a>
                <Link href="/docs" className="rounded-full border bg-white px-4 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50">Canon docs</Link>
              </div>
            </div>
            <div className="shrink-0 rounded-2xl border bg-[#fafaf9] p-4">
              <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500">Verified 2026-11-03</div>
              <div className="mt-2 grid grid-cols-2 gap-3 text-center">
                <div className="rounded-xl bg-white px-4 py-3 ring-1 ring-zinc-200">
                  <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-400">Commits</div>
                  <div className="text-xl font-semibold tracking-tight text-zinc-900">{BUILD_RECORD.commits.toLocaleString()}</div>
                  <div className="text-[11px] text-zinc-500">98.6% of org total</div>
                </div>
                <div className="rounded-xl bg-white px-4 py-3 ring-1 ring-zinc-200">
                  <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-400">PRs merged</div>
                  <div className="text-xl font-semibold tracking-tight text-zinc-900">{BUILD_RECORD.prs.merged}</div>
                  <div className="text-[11px] text-zinc-500">of {BUILD_RECORD.prs.opened} opened</div>
                </div>
                <div className="rounded-xl bg-white px-4 py-3 ring-1 ring-zinc-200">
                  <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-400">Active days</div>
                  <div className="text-xl font-semibold tracking-tight text-zinc-900">{BUILD_RECORD.activeDays}</div>
                  <div className="text-[11px] text-zinc-500">52-day streak</div>
                </div>
                <div className="rounded-xl bg-white px-4 py-3 ring-1 ring-zinc-200">
                  <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-400">Peak month</div>
                  <div className="text-xl font-semibold tracking-tight text-zinc-900">1,786</div>
                  <div className="text-[11px] text-zinc-500">Oct 2026</div>
                </div>
              </div>
              <div className="mt-3 text-center text-[11px] text-zinc-500">Peak day 2026-10-03 — 261 commits · Repo 355 MB</div>
            </div>
          </div>

          {/* Month bars */}
          <div className="mt-6 rounded-2xl border bg-[#fafaf9] p-4">
            <div className="flex items-center justify-between">
              <div className="text-xs font-semibold uppercase tracking-widest text-zinc-700">Commits per month</div>
              <div className="text-[11px] text-zinc-500">Dec 63 · Jan 8 · Feb 45 · Mar 313 · Apr 637 · May 124 · Jun 588 · Jul 526 · Aug 416 · Sep 755 · Oct 1,786 · Nov 200</div>
            </div>
            <div className="mt-3 flex items-end gap-1.5">
              {MONTHS.map(m => (
                <div key={m.m} className="flex flex-1 flex-col items-center gap-1.5">
                  <div className="w-full rounded-t-lg bg-zinc-900 transition-all" style={{ height: `${Math.max(6, (m.c / maxC) * 72)}px`, opacity: m.m === "Oct" ? 1 : 0.85 }} title={`${m.m}: ${m.c}`} />
                  <span className={`text-[10px] font-medium ${m.m === "Oct" ? "text-zinc-900 font-bold" : "text-zinc-500"}`}>{m.m}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] px-6 py-6">
        {/* ── What we have: repo depth ── */}
        <div className="rounded-2xl border bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold tracking-tight text-zinc-900">What we have — repo depth</h2>
              <p className="mt-1 max-w-[720px] text-xs leading-relaxed text-zinc-600">
                <span className="font-semibold text-zinc-900">13 apps, 50+ packages, 9 planes, 30 deployed surfaces.</span> The monorepo is the product. Everything below is real code, not slides.
              </p>
            </div>
            <div className="flex gap-2">
              <span className="rounded-full bg-zinc-900 px-3 py-1 text-[11px] font-semibold text-white">13 apps</span>
              <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-zinc-700 ring-1 ring-zinc-200">50+ packages</span>
              <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-zinc-700 ring-1 ring-zinc-200">9 planes</span>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-12 gap-4">
            <div className="col-span-12 lg:col-span-5">
              <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500">13 apps (monorepo)</div>
              <div className="mt-2 grid grid-cols-1 gap-1.5">
                {APPS.map(a => (
                  <div key={a.name} className="flex items-center justify-between rounded-xl border bg-[#fafaf9] px-3 py-2">
                    <div className="flex items-center gap-2">
                      <StatusDot status={a.status} />
                      <span className="text-xs font-medium text-zinc-900">{a.name}</span>
                      <span className="text-xs text-zinc-500">— {a.desc}</span>
                    </div>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${a.status === "live" ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200" : "bg-zinc-100 text-zinc-500 ring-1 ring-zinc-200"}`}>{a.status}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="col-span-12 lg:col-span-4">
              <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500">Core packages (sample of 50+)</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {PACKAGES.map(p => (
                  <span key={p} className="rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-zinc-700 ring-1 ring-zinc-200">{p}</span>
                ))}
              </div>
              <div className="mt-3 rounded-xl bg-zinc-900 p-3 text-white">
                <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-400">Design system — published</div>
                <div className="mt-1 text-sm font-medium">@spineworkspace/design-system v1.0.0</div>
                <div className="mt-1 text-xs leading-relaxed text-zinc-400">Foundation tokens (--iw-*), 47 shadcn-based primitives, business-context components (EntityCard, Field, KPI, WorkItem, EvidenceRef, EventTimeline), Twin grammar, governance badges. Light-first, full dark mode.</div>
                <div className="mt-2 flex gap-1.5">
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-medium">tokens.css</span>
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-medium">--iw-* namespace</span>
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-medium">shadcn aliases</span>
                </div>
              </div>
            </div>

            <div className="col-span-12 lg:col-span-3">
              <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500">9 planes → code</div>
              <div className="mt-2 space-y-1.5">
                {PLANES.map(p => (
                  <div key={p.n} className="flex items-center gap-2 rounded-xl border bg-white px-3 py-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-[10px] font-bold text-white">{p.n}</span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-xs font-medium text-zinc-900">{p.name}</span>
                        <StatusDot status={p.status} />
                      </div>
                      <div className="truncate text-[11px] text-zinc-500">{p.owner}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Phases */}
          <div className="mt-6">
            <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500">11 phases — what each month actually built</div>
            <div className="mt-2 grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-3">
              {PHASES.map(ph => (
                <div key={ph.name} className="rounded-xl border bg-[#fafaf9] p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-zinc-900">{ph.name}</span>
                    <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-zinc-600 ring-1 ring-zinc-200">{ph.when} · {ph.commits}</span>
                  </div>
                  <div className="mt-1 text-xs leading-relaxed text-zinc-600">{ph.note}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── What’s published vs what’s missing ── */}
        <div className="mt-6 grid grid-cols-12 gap-4">
          <div className="col-span-12 lg:col-span-5">
            <div className="h-full rounded-2xl border bg-white p-6">
              <h2 className="text-sm font-semibold tracking-tight text-zinc-900">What&apos;s published — design system v1.0</h2>
              <p className="mt-1 text-xs leading-relaxed text-zinc-600">The workbench visual language is not a Figma file. It&apos;s a shipped package with tokens, components, and governance.</p>
              <div className="mt-4 space-y-3">
                <div className="rounded-xl border bg-[#fafaf9] p-3">
                  <div className="text-xs font-semibold text-zinc-900">Foundation — --iw-* tokens</div>
                  <div className="mt-1 grid grid-cols-3 gap-2 text-[11px]">
                    <div className="rounded-lg bg-white p-2 ring-1 ring-zinc-200"><div className="font-semibold text-zinc-900">Surfaces</div><div className="text-zinc-500">bg-primary #F3F6F9, card #FFF, sunken #F3F4F6</div></div>
                    <div className="rounded-lg bg-white p-2 ring-1 ring-zinc-200"><div className="font-semibold text-zinc-900">Brand</div><div className="text-zinc-500">primary #0176D3, navy #032D60, spine #1BA784</div></div>
                    <div className="rounded-lg bg-white p-2 ring-1 ring-zinc-200"><div className="font-semibold text-zinc-900">Status</div><div className="text-zinc-500">warning/info/success/danger fills + text</div></div>
                  </div>
                </div>
                <div className="rounded-xl border bg-[#fafaf9] p-3">
                  <div className="text-xs font-semibold text-zinc-900">Core primitives (47)</div>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {["Button", "Card", "Dialog", "Tabs", "Select", "Avatar", "Progress", "ScrollArea", "Dropdown", "Switch", "Checkbox", "Separator", "Toast", "Label"].map(c => (
                      <span key={c} className="rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-zinc-700 ring-1 ring-zinc-200">{c}</span>
                    ))}
                    <span className="rounded-full bg-zinc-900 px-2 py-0.5 text-[11px] font-medium text-white">+33 more</span>
                  </div>
                </div>
                <div className="rounded-xl border bg-[#fafaf9] p-3">
                  <div className="text-xs font-semibold text-zinc-900">Business-context components</div>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {["EntityCard", "Field", "KPI", "WorkItem", "EvidenceRef", "EventTimeline", "Twin proposal", "Approval", "Verification receipt"].map(c => (
                      <span key={c} className="rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-zinc-700 ring-1 ring-zinc-200">{c}</span>
                    ))}
                  </div>
                </div>
                <div className="rounded-xl bg-zinc-900 p-3 text-white">
                  <div className="text-xs font-semibold">Twin interaction grammar</div>
                  <div className="mt-1 text-xs leading-relaxed text-zinc-400">Invocation → context assembly → proposal → approval → verification receipt. Platform governance badges/banners. One Access / connector / grant surfaces.</div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-span-12 lg:col-span-7">
            <div className="h-full rounded-2xl border bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold tracking-tight text-zinc-900">What&apos;s missing — gap register (29 gaps)</h2>
                <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-200">5 open critical/high · 6 closed · 3 verified</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-zinc-600">Every gap was checked by reading the file it names. “Presence of code is not proof.” Re-survey 2026-11-03 against <code className="rounded bg-zinc-100 px-1 py-0.5 text-[11px]">696a650a</code>.</p>
              <div className="mt-4 max-h-[520px] space-y-1.5 overflow-auto pr-1">
                {GAPS.map(g => (
                  <div key={g.id} className={`flex gap-3 rounded-xl border p-3 ${g.status === "open" && (g.sev === "CRITICAL" || g.sev === "HIGH") ? "bg-amber-50/50 border-amber-200" : g.status === "closed" || g.status === "verified" ? "bg-emerald-50/40 border-emerald-200" : "bg-[#fafaf9]"}`}>
                    <div className="shrink-0">
                      <div className="flex items-center gap-1.5">
                        <StatusDot status={g.status} />
                        <span className="text-[11px] font-bold tracking-wide text-zinc-900">{g.id}</span>
                      </div>
                      <div className="mt-1"><SevBadge sev={g.sev} /></div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold leading-tight text-zinc-900">{g.title}</div>
                      <div className="mt-1 text-xs leading-relaxed text-zinc-600">{g.note}</div>
                    </div>
                    <div className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold uppercase tracking-wide ring-1 h-fit ${g.status === "closed" ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : g.status === "verified" ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : g.status === "open" ? "bg-amber-50 text-amber-700 ring-amber-200" : g.status === "partly" ? "bg-sky-50 text-sky-700 ring-sky-200" : "bg-zinc-100 text-zinc-600 ring-zinc-200"}`}>{g.status}</div>
                  </div>
                ))}
              </div>
              <div className="mt-3 text-[11px] text-zinc-500">Full register: <code className="rounded bg-zinc-100 px-1 py-0.5">docs/canonical/17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md</code> (1,459 lines) + <code className="rounded bg-zinc-100 px-1 py-0.5">docs/evidence/2026-11-03/gap-analysis.md</code></div>
            </div>
          </div>
        </div>

        {/* ── Cumulative plan — 3 lanes ── */}
        <div className="mt-6 rounded-2xl border bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold tracking-tight text-zinc-900">Cumulative plan — 3 lanes to workbench complete</h2>
              <p className="mt-1 max-w-[760px] text-xs leading-relaxed text-zinc-600">
                Not a wishlist. Each step has an owner, a done-when, and a gap it closes. Build in <code className="rounded bg-zinc-100 px-1 py-0.5 text-[11px]">spineworkspace-live</code> (the only repo matching the current architecture). Ship to Cloudflare. Verify with gates.
              </p>
            </div>
            <div className="rounded-full bg-zinc-900 px-3 py-1 text-[11px] font-semibold text-white">Target: Human + AI Workbench over the same Business Context Spine</div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
            {CUMULATIVE_PLAN.map(lane => (
              <div key={lane.lane} className="rounded-2xl border bg-[#fafaf9] p-4">
                <div className="rounded-xl bg-zinc-900 px-3 py-2 text-white">
                  <div className="text-xs font-semibold tracking-tight">{lane.lane}</div>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-zinc-600">{lane.why}</p>
                <div className="mt-4 space-y-3">
                  {lane.steps.map(s => (
                    <div key={s.what} className="rounded-xl border bg-white p-3">
                      <div className="text-xs font-semibold leading-tight text-zinc-900">{s.what}</div>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        <span className="rounded-full bg-zinc-900 px-2 py-0.5 text-[10px] font-medium text-white">{s.owner}</span>
                        <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-zinc-600 ring-1 ring-zinc-200">{s.gap}</span>
                      </div>
                      <div className="mt-2 rounded-lg bg-[#fafaf9] px-2.5 py-2 text-xs leading-relaxed text-zinc-600">
                        <span className="font-semibold text-zinc-700">Done when:</span> {s.doneWhen}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="rounded-xl border bg-white p-4">
              <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500">How we&apos;ll know it&apos;s real</div>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-zinc-700">
                <li className="flex gap-2"><span className="text-emerald-600">✓</span> <span><code className="rounded bg-zinc-100 px-1 py-0.5 text-[11px]">verify:gateway-bindings</code> green on every PR</span></li>
                <li className="flex gap-2"><span className="text-emerald-600">✓</span> <span><code className="rounded bg-zinc-100 px-1 py-0.5 text-[11px]">verify:spine-schema</code> + <code className="rounded bg-zinc-100 px-1 py-0.5 text-[11px]">verify:intelligence-govern</code> green</span></li>
                <li className="flex gap-2"><span className="text-emerald-600">✓</span> <span>Second-tenant denial receipt (not just first-tenant happy path)</span></li>
                <li className="flex gap-2"><span className="text-emerald-600">✓</span> <span>Public-path 200 on domain-scoped reads with real founder grant</span></li>
              </ul>
            </div>
            <div className="rounded-xl border bg-white p-4">
              <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500">What we will NOT do</div>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-zinc-700">
                <li className="flex gap-2"><span className="text-zinc-400">—</span> <span>Redesign Capability → Governance → Hermes (strongest part, per canon §5)</span></li>
                <li className="flex gap-2"><span className="text-zinc-400">—</span> <span>Rename DepartmentWorkbench (hostname/CORS, 315 files — bad trade)</span></li>
                <li className="flex gap-2"><span className="text-zinc-400">—</span> <span>Build facades for elegance — only where evidence shows repeated traversal</span></li>
                <li className="flex gap-2"><span className="text-zinc-400">—</span> <span>Mistake describing the system for building it (Jun/Aug lesson)</span></li>
              </ul>
            </div>
            <div className="rounded-xl bg-zinc-900 p-4 text-white">
              <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-400">The invariant</div>
              <div className="mt-2 text-sm font-medium leading-relaxed">Shared business reality; separate participant continuity; governed promotion between scopes.</div>
              <div className="mt-2 text-xs leading-relaxed text-zinc-400">Humans and AI operate over the same Business Context Spine. They receive different projections. They retain separate continuity. Nothing crosses except by governed promotion.</div>
              <div className="mt-3 text-[11px] font-medium text-zinc-300">Humans govern. AI helps. Spine preserves continuity.</div>
            </div>
          </div>
        </div>

        {/* ── All chats/projects consolidated ── */}
        <div className="mt-6 rounded-2xl border bg-white p-6">
          <h2 className="text-sm font-semibold tracking-tight text-zinc-900">All chats &amp; imported projects — consolidated</h2>
          <p className="mt-1 text-xs leading-relaxed text-zinc-600">Every v0 project imported into this team, plus the gap-analysis chat, mapped to where its work lives in the repo. Nothing is “considered but not considered” — it&apos;s all here.</p>
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl border bg-[#fafaf9] p-4">
              <div className="text-xs font-semibold text-zinc-900">This team — Vercel project inventory</div>
              <div className="mt-2 space-y-1.5 text-xs leading-relaxed text-zinc-700">
                <div className="flex justify-between"><span>spineworkspace-live (this repo)</span><span className="font-medium text-zinc-900">prj_aphJ2tBF…</span></div>
                <div className="flex justify-between"><span>project-memory-summary</span><span className="text-zinc-500">org-memory surface</span></div>
                <div className="flex justify-between"><span>integratewise-os / spineworkos</span><span className="text-zinc-500">unified shell experiments</span></div>
                <div className="flex justify-between"><span>customer-zero</span><span className="text-zinc-500">controlled beta tenant</span></div>
                <div className="flex justify-between"><span>integratewise-branding</span><span className="text-zinc-500">brand system</span></div>
                <div className="flex justify-between"><span>+ 27 dead Vercel projects</span><span className="text-zinc-500">DEPLOYMENT_NOT_FOUND</span></div>
              </div>
              <div className="mt-3 text-[11px] text-zinc-500">Team: spineinnovtech-4270 · Hobby · 58 repos (53 original, 5 forks)</div>
            </div>
            <div className="rounded-xl border bg-[#fafaf9] p-4">
              <div className="text-xs font-semibold text-zinc-900">Chats in this workspace</div>
              <div className="mt-2 space-y-1.5 text-xs leading-relaxed text-zinc-700">
                <div className="rounded-lg bg-white p-2 ring-1 ring-zinc-200"><span className="font-medium text-zinc-900">Gap-analysis chat</span> → this page + <code className="rounded bg-zinc-100 px-1 py-0.5 text-[11px]">17-GAP-REGISTER.md</code> (29 gaps, 1,459 lines)</div>
                <div className="rounded-lg bg-white p-2 ring-1 ring-zinc-200"><span className="font-medium text-zinc-900">Workbench integration chat</span> → <code className="rounded bg-zinc-100 px-1 py-0.5 text-[11px]">packages/workbenches</code> + <code className="rounded bg-zinc-100 px-1 py-0.5 text-[11px]">packages/design-system</code></div>
                <div className="rounded-lg bg-white p-2 ring-1 ring-zinc-200"><span className="font-medium text-zinc-900">Estate Hub chat</span> → <code className="rounded bg-zinc-100 px-1 py-0.5 text-[11px]">apps/web/app/estate</code> (30 surfaces)</div>
                <div className="rounded-lg bg-white p-2 ring-1 ring-zinc-200"><span className="font-medium text-zinc-900">This chat</span> → cumulative plan (you are here)</div>
              </div>
            </div>
            <div className="rounded-xl border bg-[#fafaf9] p-4">
              <div className="text-xs font-semibold text-zinc-900">What 10 months of work can do</div>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-zinc-700">
                <li className="flex gap-2"><span className="text-emerald-600">→</span> <span><span className="font-medium">Don&apos;t rebuild</span> — route. Estate Hub makes 30 surfaces feel like one product.</span></li>
                <li className="flex gap-2"><span className="text-emerald-600">→</span> <span><span className="font-medium">Harvest, don&apos;t maintain</span> — Lovable workbenches have real UX. Extract patterns into <code className="rounded bg-zinc-100 px-1 py-0.5 text-[11px]">packages/workbenches</code>.</span></li>
                <li className="flex gap-2"><span className="text-emerald-600">→</span> <span><span className="font-medium">Design system is the moat</span> — v1.0 published. Every new workbench uses --iw-* tokens, not new colors.</span></li>
                <li className="flex gap-2"><span className="text-emerald-600">→</span> <span><span className="font-medium">Verify, don&apos;t describe</span> — Sep–Oct proved gates beat prose. Keep them green.</span></li>
              </ul>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/estate" className="rounded-full bg-zinc-900 px-4 py-1.5 text-xs font-medium text-white hover:bg-zinc-800">Back to Estate Hub</Link>
            <Link href="/estate/intelligence" className="rounded-full border bg-white px-4 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50">Intelligence →</Link>
            <Link href="/estate/capabilities" className="rounded-full border bg-white px-4 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50">Capabilities →</Link>
            <Link href="/estate/pricing" className="rounded-full border bg-white px-4 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50">Pricing →</Link>
          </div>
        </div>

        <div className="mt-6 text-center text-[11px] text-zinc-500">
          SpineWorkspace — Human Workbench + AI Workbench + Shared Business Context + Separate Continuity + Governed Execution · Canon 2026-08-31 · Re-survey 2026-11-03 · This plan describes commit <code className="rounded bg-zinc-100 px-1 py-0.5">696a650a</code> + design-system v1.0.0
        </div>
      </div>
    </div>
  );
}
