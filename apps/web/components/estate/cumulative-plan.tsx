"use client";

import Link from "next/link";

// ── Verified 2026-11-04 via gh + vercel CLI (team spineinnovtech-4270) ──
const ORG_STATS = {
  githubRepos: 59,
  vercelProjects: 71,
  totalDisk: "~1.4 GB",
  mainRepo: { name: "spineworkspace-live", size: "355 MB", commits: 5390, prs: 680, activeDays: 229, streak: 52 },
  window: "Dec 2025 → Nov 2026",
};

const MONTHS = [
  { m: "Dec", c: 63 }, { m: "Jan", c: 8 }, { m: "Feb", c: 45 }, { m: "Mar", c: 313 },
  { m: "Apr", c: 637 }, { m: "May", c: 124 }, { m: "Jun", c: 588 }, { m: "Jul", c: 526 },
  { m: "Aug", c: 416 }, { m: "Sep", c: 755 }, { m: "Oct", c: 1786 }, { m: "Nov", c: 200 },
];

// ── All 59 GitHub repos, categorized ──
const GITHUB_ESTATE = [
  {
    cat: "The monorepo — where we build now",
    color: "bg-zinc-900 text-white",
    repos: [
      { name: "spineworkspace-live", size: "355 MB", lang: "TypeScript", note: "The product. 13 apps, 50+ packages, 9 planes. 5,390 commits. This is where every new workbench ships.", action: "BUILD HERE" },
    ],
  },
  {
    cat: "Published design system",
    color: "bg-emerald-600 text-white",
    repos: [
      { name: "design-system", size: "136 KB", lang: "TypeScript", note: "Public. @spineworkspace/design-system v1.0.0 — --iw-* tokens, 47 primitives, Twin grammar. One visual system, multiple surfaces.", action: "PUBLISHED" },
    ],
  },
  {
    cat: "Large repos with harvestable work (80+ MB each)",
    color: "bg-amber-500 text-white",
    repos: [
      { name: "org-mem.bookofprojects-integratewise", size: "314 MB", lang: "—", note: "Org memory corpus — 00-09 continuity. The 10-month narrative lives here. Harvest into docs/canon.", action: "HARVEST" },
      { name: "packs-sdk", size: "267 MB", lang: "TypeScript", note: "Packs SDK — capability packs. Predecessor to packages/capability. Check for pack definitions not yet migrated.", action: "HARVEST" },
      { name: "spinemarketing", size: "189 MB", lang: "TypeScript", note: "Marketing site (spinemarketing). Lovable-era marketing. Compare with apps/marketing in monorepo.", action: "COMPARE" },
      { name: "v0-integratewise-core-engine", size: "151 MB", lang: "TypeScript", note: "Core engine — early v0 experiments. May contain projection/workbench prototypes.", action: "HARVEST" },
      { name: "integratewise-march", size: "88 MB", lang: "TypeScript", note: "March Consolidation — the first monorepo attempt. Direct ancestor of spineworkspace-live.", action: "ARCHIVE" },
      { name: "integratewise-ai-workspace", size: "82 MB", lang: "TypeScript", note: "AI Workspace — platform-agnostic advisory + automation. Twin Chat origins.", action: "HARVEST" },
    ],
  },
  {
    cat: "Workbench & product surfaces (harvest UX, not code)",
    color: "bg-sky-600 text-white",
    repos: [
      { name: "Workspacelive", size: "36 MB", lang: "TypeScript", note: "Workspace Live — early workbench shell. Check for domain views not in packages/workbenches.", action: "HARVEST UX" },
      { name: "Integratewise-docs-wiki", size: "26 MB", lang: "—", note: "Docs wiki — pre-canon documentation. Migrate any surviving decisions to docs/canon.", action: "MIGRATE" },
      { name: "iw-one-auth-ecosystem", size: "21 MB", lang: "TypeScript", note: "One Auth ecosystem — auth experiments. Predecessor to apps/one-access. Check for grant patterns.", action: "COMPARE" },
      { name: "Integratewisebusinessoperationsdesign", size: "12 MB", lang: "—", note: "Business operations design — domain modeling. May have entity definitions for spine-schema.", action: "HARVEST" },
      { name: "customer-zero", size: "7.8 MB", lang: "TypeScript", note: "Customer Zero — controlled beta tenant. The first tenant. Keep as reference tenant.", action: "KEEP" },
      { name: "integratewise-loveable-marketing", size: "8.9 MB", lang: "—", note: "Lovable marketing — Lovable-built surfaces. Best UX is here. Harvest views into workbenches.", action: "HARVEST UX" },
      { name: "integratewise-views", size: "—", lang: "TypeScript", note: "Views — domain-specific views. Check against packages/workbenches coverage.", action: "HARVEST UX" },
      { name: "integratewise-insights", size: "717 KB", lang: "—", note: "Insights — analytics/insights views. May have KPI patterns for workbench.", action: "HARVEST UX" },
    ],
  },
  {
    cat: "Auth, MCP & platform primitives",
    color: "bg-violet-600 text-white",
    repos: [
      { name: "iw-spine-network-mcp", size: "3.5 MB", lang: "TypeScript", note: "Spine Network MCP — MCP server for spine. Now packages/spine-network.", action: "MIGRATED" },
      { name: "iw-mcppool-mcp-server", size: "—", lang: "TypeScript", note: "MCP Pool server — now services/mcp-pool. Check for pool logic not yet migrated.", action: "COMPARE" },
      { name: "hub-controller", size: "—", lang: "TypeScript", note: "Hub controller — original hub. Now apps/web + gateway. Historical.", action: "ARCHIVE" },
      { name: "hub-platform", size: "—", lang: "TypeScript", note: "Hub platform — platform layer. Now services/platform.", action: "ARCHIVE" },
      { name: "integratewise-webhooks", size: "—", lang: "TypeScript", note: "Webhooks — early webhook handling. Now services/gateway.", action: "ARCHIVE" },
      { name: "integratewise-digmemory", size: "1.3 MB", lang: "TypeScript", note: "Digmemory — early memory layer. Now packages/memory + hermes-spine-memory.", action: "ARCHIVE" },
    ],
  },
  {
    cat: "Marketing & brand",
    color: "bg-zinc-700 text-white",
    repos: [
      { name: "IntegrateWise-marketing-site", size: "4.8 MB", lang: "TypeScript", note: "Marketing site — another marketing iteration. Consolidate into apps/marketing.", action: "CONSOLIDATE" },
      { name: "Integratewisestorymarketing", size: "3.8 MB", lang: "—", note: "Story marketing — narrative marketing. Check for brand voice.", action: "REVIEW" },
      { name: "Website / Website_new", size: "—", lang: "TypeScript", note: "Website iterations — early marketing sites. Historical.", action: "ARCHIVE" },
      { name: "product-marketing", size: "—", lang: "—", note: "Product marketing — product positioning. Check for pricing/packaging.", action: "REVIEW" },
      { name: "org-memory", size: "—", lang: "—", note: "Org memory (private) — 00-09 corpus mirror. Keep as backup.", action: "KEEP" },
    ],
  },
  {
    cat: "Experiments, forks & archive",
    color: "bg-zinc-500 text-white",
    repos: [
      { name: "integratewise-os", size: "1.4 MB", lang: "TypeScript", note: "IntegrateWise OS — 4 Hats Architecture. Early OS concept. Historical.", action: "ARCHIVE" },
      { name: "Ainativeintegration", size: "1.1 MB", lang: "TypeScript", note: "AI Native Integration — AI integration experiments.", action: "ARCHIVE" },
      { name: "AccountSuccess / account-success", size: "—", lang: "TypeScript", note: "Account Success — CS domain. Now packages/workbenches (CS workbench).", action: "MIGRATED" },
      { name: "Explore-Wise", size: "—", lang: "—", note: "Explore Wise — discovery experiments. Predecessor to activation.", action: "ARCHIVE" },
      { name: "chat", size: "1.8 MB", lang: "TypeScript", note: "Chat — early Twin Chat. Now apps/web Twin Chat.", action: "ARCHIVE" },
      { name: "docs / documentations", size: "3.2 MB", lang: "—", note: "Docs — early docs. Now docs/canon.", action: "ARCHIVE" },
      { name: "packs-examples", size: "1 KB", lang: "—", note: "Packs examples — example packs. Check for examples not in capability.", action: "REVIEW" },
      { name: "pixel-perfect-clone-71863 / pixel-perfect-ui", size: "—", lang: "—", note: "Pixel perfect — UI experiments. Harvest any unique components.", action: "REVIEW" },
      { name: "kindred-connection (+ fork)", size: "—", lang: "—", note: "Kindred — unrelated experiment. Archive.", action: "ARCHIVE" },
      { name: "agents-starter-archive", size: "—", lang: "—", note: "Agents starter — early agent experiments. Now agent-registry.", action: "ARCHIVE" },
      { name: "workflows-starter-template", size: "503 KB", lang: "—", note: "Workflows starter — workflow experiments. Now services/pipeline.", action: "ARCHIVE" },
      { name: ".github", size: "—", lang: "—", note: "Org .github — org-level GitHub config. Keep.", action: "KEEP" },
    ],
  },
];

const VERCEL_PROJECTS = [
  { name: "spineworkspace-live", url: "https://dev.spineworkspace.com", status: "PRIMARY", note: "The monorepo — where we build. All new workbenches ship here." },
  { name: "project-memory-summary", url: "https://org-memory.spineworkspace.com", status: "LIVE", note: "Org memory — 00-09 corpus. Keep as reference." },
  { name: "integratewise-ai-workspace", url: "https://ai-workspace.spineworkspace.com", status: "LIVE", note: "AI Workspace — Twin Chat origins. Harvest UX." },
  { name: "integratewise-live-desktop", url: "https://platform.integratewise.ai", status: "LIVE", note: "Desktop — platform.integratewise.ai. Check vs apps/desktop." },
  { name: "integratewise-web / integratewise-platform", url: "https://app.iw-torso.ai / https://platform.iw-torso.ai", status: "LIVE", note: "Torso — legacy platform. Route via Estate Hub, don't rebuild." },
  { name: "integratewise-one-access", url: "https://auth.iw-torso.ai", status: "LIVE", note: "One Access — auth.iw-torso.ai. Now apps/one-access. Migrate." },
  { name: "twinchat", url: "https://twinchat-ten.vercel.app", status: "LIVE", note: "TwinChat — standalone Twin. Now in apps/web. Archive after harvest." },
  { name: "integratewise-os", url: "https://integratewise-os-alpha.vercel.app", status: "LIVE", note: "IntegrateWise OS — alpha. Historical." },
  { name: "customer-zero", url: "https://zerocustomer.vercel.app", status: "LIVE", note: "Customer Zero — beta tenant. Keep as reference." },
  { name: "integratewise-march", url: "https://integratewise-march-spineinnovtech-4270.vercel.app", status: "LIVE", note: "March — first monorepo. Historical." },
  { name: "integratewise-spine", url: "https://integratewise-spine.vercel.app", status: "LIVE", note: "Spine — spine experiments. Now packages/spine-schema." },
  { name: "business-intelligence", url: "https://business-intelligence-spineinnovtech-4270.vercel.app", status: "LIVE", note: "BI — business intelligence views. Harvest KPIs." },
  { name: "accountsuccess", url: "https://accountsuccess.vercel.app", status: "LIVE", note: "Account Success — CS views. Harvest into CS workbench." },
  { name: "spinemarketing", url: "https://spinemarketing-omega.vercel.app", status: "LIVE", note: "Spine marketing — marketing site. Consolidate into apps/marketing." },
  { name: "marketing-website", url: "—", status: "NO URL", note: "Marketing website — no deployment. Check if needed." },
  { name: "+ 56 more Vercel projects", url: "—", status: "MIXED", note: "Consolidated, deprecated, and experiment projects. Most are DEPLOYMENT_NOT_FOUND or consolidated. See full list in Estate Hub." },
];

const PHASES = [
  { name: "Groundwork", when: "Dec 25–Jan 26", note: "Hub controller, webhooks, first marketing surface.", commits: 71 },
  { name: "Unified shell", when: "Feb 26", note: "150+ roles, 50+ industries → one shell. “Role determines view.”", commits: 45 },
  { name: "Signal & governance", when: "Mar 26", note: "Canonical ID extraction, KT Note data-flow, Flows A/B/C.", commits: 313 },
  { name: "Connectors & Twin Chat", when: "Apr 26", note: "11 connector gaps closed. Twin Chat entity-scoped.", commits: 637 },
  { name: "Memory & resilience", when: "May 26", note: "Memory layer, gateway resilience, “ZERO PYTHON”.", commits: 124 },
  { name: "Constitution frozen", when: "Jun 26", note: "Platform Constitution v1.0, Three Pillars, 4 tags in 6 days.", commits: 588 },
  { name: "Spine Network", when: "Jul 26", note: "spine-mcp → spine-network, 64-row connector catalog.", commits: 526 },
  { name: "Rebrand", when: "Aug 26", note: "IntegrateWise → SpineWorkspace. Business-context-first.", commits: 416 },
  { name: "Canon freeze", when: "Sep 26", note: "Identity, first-release vertical, fabric state model frozen.", commits: 755 },
  { name: "Go-live gate", when: "Oct 26", note: "Heaviest month ×2.4. Release engineering replaces feature work.", commits: 1786 },
  { name: "Onboarding & workbench", when: "Nov 26", note: "Registry-backed host picker, single auth, workbench language.", commits: 200 },
];

const GAPS = [
  { id: "G-02", title: "Personal Contextual Spine does not exist", status: "open", sev: "CRITICAL", note: "Zero code matches. First-class personal plane missing." },
  { id: "G-05", title: "Spine Agents not first-class", status: "open", sev: "HIGH", note: "agent-registry is one file. No per-agent identity/authority/memory." },
  { id: "G-07", title: "Activation Bridge / Discovery Engine unfindable", status: "open", sev: "HIGH", note: "PR #778 adds workspace_activations. Still no canonical mapping." },
  { id: "G-10", title: "AI continuity has no persistent home", status: "open", sev: "HIGH", note: "hermes-spine-memory has zero consumers. Twin memory is in-memory Map." },
  { id: "G-14", title: "Secret rotation & history purge", status: "open", sev: "HIGH", note: "DESCOPE_HOST_KEY_* need re-mint with host_adapter claim." },
  { id: "G-28", title: "Three identity providers in Gateway", status: "open", sev: "HIGH", note: "Clerk + Descope + Neon principal paths. Needs single-auth decision." },
  { id: "G-25", title: "Goals-based operating profiles", status: "open", sev: "—", note: "Schema + routes landed. Live-proven AS/TAS + second-tenant denial pending." },
  { id: "G-24", title: "Relational store portability", status: "partly", sev: "—", note: "RelationalStoreAdapter + parity tests. Needs non-Neon live proof." },
  { id: "G-23", title: "Contributor entry-point surface", status: "open", sev: "—", note: "Phase 1 done. Phases 2–5 open: metrics, facades, blast-radius proof." },
  { id: "G-29", title: "Host estate self-reporting", status: "open", sev: "MEDIUM", note: "Hosts must self-report via re-minted DESCOPE_HOST_KEY_*." },
  { id: "G-27", title: "Dead unit-test step in CI", status: "open", sev: "MEDIUM", note: "Hard gates pass, but one job runs no tests." },
  { id: "G-08", title: "No single canonical doc root", status: "partly", sev: "MEDIUM", note: "Canon + gap register disciplined. Docs still sprawl (20+ top-level folders)." },
];

const CUMULATIVE_PLAN = [
  {
    lane: "A — Close the workbench loop",
    why: "The Human Workbench exists as code (packages/workbenches, 18 domains) but is not the default product surface. The AI Workbench has no persistent continuity. Without closing the loop, the canon invariant is prose, not product.",
    steps: [
      { what: "Make dev.spineworkspace.com the workbench", owner: "apps/web + gateway", doneWhen: "Authenticated principal → tenant → workspace → projection → workbench. No fixture fallback.", gap: "G-07, G-22" },
      { what: "Wire AI continuity to a real store", owner: "hermes-spine-memory + continuity", doneWhen: "Twin writes land in ai:{agentId} namespace, survive restart, never auto-promote to org.", gap: "G-10" },
      { what: "Personal Contextual Spine — thin slice", owner: "spine + projection-engine", doneWhen: "One personal plane (e.g. personal notes) with privacy boundary + governed promotion.", gap: "G-02" },
      { what: "Spine Agents — one governed agent", owner: "agent-registry + govern + hermes", doneWhen: "One agent with identity, authority record, memory namespace, capability grant, shared Work state.", gap: "G-05" },
    ],
  },
  {
    lane: "B — Make the estate one product",
    why: "59 GitHub repos, 71 Vercel projects, 30+ Cloudflare Workers. Customers see fragments. The monorepo (spineworkspace-live) is the only place to build. Without a routing layer, every new workbench is a new deployment to explain.",
    steps: [
      { what: "Estate Hub as the front door", owner: "apps/web/app/estate", doneWhen: "Every surface catalogued with hosting, source, health, visitors. Users discover workbenches here, deep-link out. Zero migration.", gap: "—" },
      { what: "Harvest Lovable + Workspacelive UX", owner: "packages/workbenches", doneWhen: "Best views from cs / business-cockpit / TwinSpace rebuilt as projection-driven workbenches. Lovable stays up, not maintained.", gap: "—" },
      { what: "Single auth across the estate", owner: "one-access + gateway", doneWhen: "One principal, one session, every surface. Clerk/Descope/Neon → one. Gateway strips caller identity.", gap: "G-28" },
      { what: "Host estate self-reporting", owner: "mcp-pool + gateway", doneWhen: "Every host reports discovered sources via re-minted DESCOPE_HOST_KEY_* with host_adapter claim.", gap: "G-29, G-14" },
    ],
  },
  {
    lane: "C — Prove it’s real (not described)",
    why: "The through-line of 10 months: the project mistakes describing the system for building it. Jun/Aug (most docs) have fewest commits; Sep/Oct (most commits) have least new doctrine. Healthiest stretch is Sep–Oct where verify gates forced docs and code to agree.",
    steps: [
      { what: "Keep the three verify gates green", owner: "CI + gateway + spine", doneWhen: "verify:gateway-bindings, verify:spine-schema, verify:intelligence-govern pass on every PR.", gap: "G-13 → G-27" },
      { what: "Goals-based operating profiles — live-proven", owner: "spine + pipeline + web", doneWhen: "OrganizationOperatingProfile → Goal → MetricSourceBinding → MetricObservation → GoalEvaluation → AS/TAS block. Second-tenant denial receipt.", gap: "G-25" },
      { what: "Relational store portability — live proof", owner: "adapters + spine", doneWhen: "Same canonical read over Neon HTTP and pg wire. One non-Neon Postgres host in CI.", gap: "G-24" },
      { what: "Contributor entry points — measure, don’t just document", owner: "docs/canon + CI", doneWhen: "check:developer-entry-points-alignment + deep-import analysis. Facades only where evidence shows repeated traversal.", gap: "G-23" },
    ],
  },
  {
    lane: "D — Harvest 10 months of scattered work",
    why: "59 repos hold real work — not just history. org-mem (314 MB), packs-sdk (267 MB), spinemarketing (189 MB), integratewise-march (88 MB) each contain decisions, UX, or pack definitions not yet in the monorepo. Ignoring them repeats work; migrating them blindly creates sprawl.",
    steps: [
      { what: "Triage the 6 large repos (80+ MB)", owner: "docs/canon + spine", doneWhen: "Each large repo has a one-page harvest note: what to keep, what to archive, what to migrate. No code moved without a note.", gap: "—" },
      { what: "Extract Lovable UX patterns", owner: "packages/workbenches + design-system", doneWhen: "Top 5 Lovable views rebuilt as workbenches using --iw-* tokens. Lovable projects stay up, not maintained.", gap: "—" },
      { what: "Migrate pack definitions", owner: "packages/capability", doneWhen: "Any pack in packs-sdk not yet in capability is evaluated. Keep the best, archive the rest.", gap: "—" },
      { what: "Archive with provenance", owner: "org-memory + .github", doneWhen: "Every archived repo gets a redirect note in its README pointing to where its work lives now. No dead links.", gap: "G-21" },
    ],
  },
];

function StatusDot({ status }: { status: string }) {
  const map: Record<string, string> = {
    closed: "bg-emerald-500", verified: "bg-emerald-500",
    open: "bg-amber-500", partly: "bg-sky-500", superseded: "bg-zinc-400",
    live: "bg-emerald-500", build: "bg-zinc-400",
  };
  return <span className={`inline-block h-2 w-2 rounded-full ${map[status] || "bg-zinc-300"}`} />;
}

function SevBadge({ sev }: { sev: string }) {
  if (sev === "—") return <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold text-zinc-500">—</span>;
  const c = sev === "CRITICAL" ? "bg-red-50 text-red-700 ring-red-200" : sev === "HIGH" ? "bg-amber-50 text-amber-700 ring-amber-200" : "bg-zinc-50 text-zinc-600 ring-zinc-200";
  return <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide ring-1 ${c}`}>{sev}</span>;
}

function ActionBadge({ action }: { action: string }) {
  const map: Record<string, string> = {
    "BUILD HERE": "bg-zinc-900 text-white",
    "PUBLISHED": "bg-emerald-600 text-white",
    "HARVEST": "bg-amber-500 text-white",
    "HARVEST UX": "bg-sky-600 text-white",
    "MIGRATE": "bg-violet-600 text-white",
    "MIGRATED": "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
    "COMPARE": "bg-sky-50 text-sky-700 ring-1 ring-sky-200",
    "KEEP": "bg-zinc-900 text-white",
    "REVIEW": "bg-zinc-100 text-zinc-600 ring-1 ring-zinc-200",
    "ARCHIVE": "bg-zinc-100 text-zinc-500 ring-1 ring-zinc-200",
    "CONSOLIDATE": "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
  };
  return <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide ${map[action] || "bg-zinc-100 text-zinc-600"}`}>{action}</span>;
}

export function CumulativePlan() {
  const maxC = Math.max(...MONTHS.map(m => m.c));
  return (
    <div className="min-h-screen bg-[#fafaf9]">
      {/* ── Hero — full org ── */}
      <div className="border-b bg-white">
        <div className="mx-auto max-w-[1440px] px-6 py-8">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="max-w-[760px]">
              <div className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-3 py-1 text-[11px] font-semibold tracking-wide text-white">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                CUMULATIVE PLAN — FULL ESTATE · 59 REPOS · 71 VERCEL PROJECTS · 10 MONTHS
              </div>
              <h1 className="mt-3 text-[28px] font-semibold tracking-tight text-zinc-900 md:text-[34px]">
                We didn&apos;t start last week.
                <span className="block text-zinc-500">59 repos. 71 Vercel projects. One monorepo to finish.</span>
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-zinc-600">
                This page consolidates <span className="font-semibold text-zinc-900">every GitHub repo and every Vercel project</span> in{" "}
                <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs font-medium">SpineInnovTech</code> (team <code className="rounded bg-zinc-100 px-1 py-0.5 text-xs">spineinnovtech-4270</code>) —
                not just the connected monorepo. Verified 2026-11-04 via <code className="rounded bg-zinc-100 px-1 py-0.5 text-xs">gh repo list</code> + <code className="rounded bg-zinc-100 px-1 py-0.5 text-xs">vercel projects ls</code>.
                It is the answer to “what do we have across 10 months, what&apos;s published, what&apos;s missing, and what do we do next?”
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href="/estate" className="rounded-full bg-zinc-900 px-4 py-1.5 text-xs font-medium text-white hover:bg-zinc-800">← Estate Hub</Link>
                <a href="https://dev.spineworkspace.com" target="_blank" rel="noreferrer" className="rounded-full border bg-white px-4 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50">dev.spineworkspace.com ↗</a>
                <a href="https://github.com/SpineInnovTech" target="_blank" rel="noreferrer" className="rounded-full border bg-white px-4 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50">59 repos on GitHub ↗</a>
              </div>
            </div>
            <div className="shrink-0 rounded-2xl border bg-[#fafaf9] p-4">
              <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500">Verified 2026-11-04 · Full org</div>
              <div className="mt-2 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-white px-3 py-3 ring-1 ring-zinc-200">
                  <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-400">GitHub repos</div>
                  <div className="text-xl font-semibold tracking-tight text-zinc-900">59</div>
                  <div className="text-[11px] text-zinc-500">~1.4 GB total</div>
                </div>
                <div className="rounded-xl bg-white px-3 py-3 ring-1 ring-zinc-200">
                  <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-400">Vercel projects</div>
                  <div className="text-xl font-semibold tracking-tight text-zinc-900">71</div>
                  <div className="text-[11px] text-zinc-500">~15 live URLs</div>
                </div>
                <div className="rounded-xl bg-zinc-900 px-3 py-3 text-white">
                  <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-400">Main repo</div>
                  <div className="text-xl font-semibold tracking-tight">5,390</div>
                  <div className="text-[11px] text-zinc-400">commits · 355 MB</div>
                </div>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-white px-3 py-2 ring-1 ring-zinc-200">
                  <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-400">PRs merged</div>
                  <div className="text-sm font-semibold text-zinc-900">680</div>
                </div>
                <div className="rounded-xl bg-white px-3 py-2 ring-1 ring-zinc-200">
                  <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-400">Active days</div>
                  <div className="text-sm font-semibold text-zinc-900">229</div>
                </div>
                <div className="rounded-xl bg-white px-3 py-2 ring-1 ring-zinc-200">
                  <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-400">Peak month</div>
                  <div className="text-sm font-semibold text-zinc-900">Oct 1,786</div>
                </div>
              </div>
              <div className="mt-3 text-center text-[11px] text-zinc-500">Peak day 2026-10-03 — 261 commits · 52-day streak</div>
            </div>
          </div>

          <div className="mt-6 rounded-2xl border bg-[#fafaf9] p-4">
            <div className="flex items-center justify-between">
              <div className="text-xs font-semibold uppercase tracking-widest text-zinc-700">Commits per month — spineworkspace-live (the monorepo)</div>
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
        {/* ── Full GitHub estate — 59 repos ── */}
        <div className="rounded-2xl border bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold tracking-tight text-zinc-900">Full GitHub estate — 59 repos</h2>
              <p className="mt-1 max-w-[760px] text-xs leading-relaxed text-zinc-600">
                <span className="font-semibold text-zinc-900">Every repo in SpineInnovTech, categorized by what to do with it.</span> Not just the monorepo. The 10 months of work is scattered across 59 repos — this is the first time it&apos;s been mapped in one place.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <span className="rounded-full bg-zinc-900 px-2.5 py-1 text-[11px] font-semibold text-white">59 repos</span>
              <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-700 ring-1 ring-zinc-200">~1.4 GB</span>
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">1 published</span>
              <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-200">6 large (80+ MB)</span>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            {GITHUB_ESTATE.map(group => (
              <div key={group.cat} className="rounded-2xl border bg-[#fafaf9] p-4">
                <div className={`inline-flex rounded-full px-3 py-1 text-[11px] font-bold tracking-wide ${group.color}`}>{group.cat} · {group.repos.length}</div>
                <div className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-2">
                  {group.repos.map(r => (
                    <div key={r.name} className="flex gap-3 rounded-xl border bg-white p-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-xs font-semibold text-zinc-900">{r.name}</span>
                          <span className="shrink-0 rounded-full bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600">{r.size}</span>
                          <span className="shrink-0 rounded-full bg-white px-1.5 py-0.5 text-[10px] font-medium text-zinc-500 ring-1 ring-zinc-200">{r.lang}</span>
                        </div>
                        <div className="mt-1 text-xs leading-relaxed text-zinc-600">{r.note}</div>
                      </div>
                      <div className="shrink-0 self-start"><ActionBadge action={r.action} /></div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 rounded-xl bg-zinc-900 p-4 text-white">
            <div className="text-xs font-semibold">The rule: build in one place, harvest from the rest</div>
            <div className="mt-1 text-xs leading-relaxed text-zinc-400">
              <span className="font-medium text-white">spineworkspace-live</span> is the only repo where new code ships. Everything else is either <span className="text-white">published</span> (design-system), <span className="text-white">harvested</span> (UX, pack definitions, entity models), or <span className="text-white">archived with provenance</span> (README redirect to where its work lives now). No second monorepo. No silent duplication.
            </div>
          </div>
        </div>

        {/* ── Vercel estate — 71 projects ── */}
        <div className="mt-6 rounded-2xl border bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold tracking-tight text-zinc-900">Vercel estate — 71 projects</h2>
              <p className="mt-1 max-w-[760px] text-xs leading-relaxed text-zinc-600">
                <span className="font-semibold text-zinc-900">Every Vercel project in spineinnovtech-4270.</span> ~15 have live production URLs; the rest are consolidated, deprecated, or experiments. The Estate Hub is the front door — not a migration.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <span className="rounded-full bg-zinc-900 px-2.5 py-1 text-[11px] font-semibold text-white">71 projects</span>
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">~15 live</span>
              <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-[11px] font-semibold text-zinc-600 ring-1 ring-zinc-200">~56 consolidated</span>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-2 md:grid-cols-2">
            {VERCEL_PROJECTS.map(p => (
              <div key={p.name} className={`flex gap-3 rounded-xl border p-3 ${p.status === "PRIMARY" ? "bg-zinc-900 text-white border-zinc-900" : p.status === "LIVE" ? "bg-white" : "bg-[#fafaf9]"}`}>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className={`truncate text-xs font-semibold ${p.status === "PRIMARY" ? "text-white" : "text-zinc-900"}`}>{p.name}</span>
                    <span className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${p.status === "PRIMARY" ? "bg-white text-zinc-900" : p.status === "LIVE" ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200" : "bg-zinc-100 text-zinc-500 ring-1 ring-zinc-200"}`}>{p.status}</span>
                  </div>
                  <div className={`mt-0.5 truncate text-[11px] ${p.status === "PRIMARY" ? "text-zinc-400" : "text-zinc-500"}`}>{p.url}</div>
                  <div className={`mt-1 text-xs leading-relaxed ${p.status === "PRIMARY" ? "text-zinc-300" : "text-zinc-600"}`}>{p.note}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3 text-[11px] text-zinc-500">Full list: <Link href="/estate" className="font-medium text-zinc-700 underline">Estate Hub</Link> catalogues all 71 with hosting, source, health, and deep links. No migration — just routing.</div>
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
              <div className="mt-3 text-[11px] text-zinc-500">Package: <code className="rounded bg-zinc-100 px-1 py-0.5">SpineInnovTech/design-system</code> · Public · Updated 2026-11-03</div>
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
              <div className="mt-3 text-[11px] text-zinc-500">Full register: <code className="rounded bg-zinc-100 px-1 py-0.5">docs/canonical/17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md</code> (1,459 lines)</div>
            </div>
          </div>
        </div>

        {/* ── 11 phases ── */}
        <div className="mt-6 rounded-2xl border bg-white p-6">
          <h2 className="text-sm font-semibold tracking-tight text-zinc-900">11 phases — what each month actually built (spineworkspace-live)</h2>
          <div className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-3">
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

        {/* ── Cumulative plan — 4 lanes ── */}
        <div className="mt-6 rounded-2xl border bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold tracking-tight text-zinc-900">Cumulative plan — 4 lanes to workbench complete</h2>
              <p className="mt-1 max-w-[760px] text-xs leading-relaxed text-zinc-600">
                Not a wishlist. Each step has an owner, a done-when, and a gap it closes. Build in <code className="rounded bg-zinc-100 px-1 py-0.5 text-[11px]">spineworkspace-live</code> (the only repo matching the current architecture). Ship to Cloudflare. Verify with gates.
              </p>
            </div>
            <div className="rounded-full bg-zinc-900 px-3 py-1 text-[11px] font-semibold text-white">Target: Human + AI Workbench over the same Business Context Spine</div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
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

        {/* ── What 10 months can do ── */}
        <div className="mt-6 rounded-2xl border bg-white p-6">
          <h2 className="text-sm font-semibold tracking-tight text-zinc-900">What 10 months of scattered work can do — if we harvest it</h2>
          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="rounded-xl border bg-[#fafaf9] p-4">
              <div className="text-xs font-semibold text-zinc-900">Don&apos;t rebuild — route</div>
              <div className="mt-1 text-xs leading-relaxed text-zinc-600">Estate Hub makes 71 Vercel projects feel like one product. Every surface stays where it is; users discover workbenches in one place and deep-link out. Zero migration.</div>
            </div>
            <div className="rounded-xl border bg-[#fafaf9] p-4">
              <div className="text-xs font-semibold text-zinc-900">Harvest, don&apos;t maintain</div>
              <div className="mt-1 text-xs leading-relaxed text-zinc-600">Lovable workbenches have real UX. Extract the best views into <code className="rounded bg-zinc-100 px-1 py-0.5 text-[11px]">packages/workbenches</code> using --iw-* tokens. Lovable stays up, not maintained.</div>
            </div>
            <div className="rounded-xl border bg-[#fafaf9] p-4">
              <div className="text-xs font-semibold text-zinc-900">Design system is the moat</div>
              <div className="mt-1 text-xs leading-relaxed text-zinc-600">v1.0 published. Every new workbench uses --iw-* tokens, not new colors. The 59 repos had 59 palettes; now there&apos;s one.</div>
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
          SpineWorkspace — Human Workbench + AI Workbench + Shared Business Context + Separate Continuity + Governed Execution · 59 repos · 71 Vercel projects · Canon 2026-08-31 · Re-survey 2026-11-03 · Full org verified 2026-11-04
        </div>
      </div>
    </div>
  );
}
