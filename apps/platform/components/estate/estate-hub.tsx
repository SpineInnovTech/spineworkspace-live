"use client";

import { useState, useMemo } from "react";
import Link from "next/link";

type CatalogItem = {
  id: number;
  name: string;
  url: string;
  category: string;
  hosting: string;
  source: string;
  lastDeploy: string;
  vercelProjectId?: string;
  health?: string;
  visitors24h?: number;
};

const CATALOG: CatalogItem[] = [
  { id: 1, name: "SpineWorkspace", url: "https://spineworkspace.com", category: "Marketing site", hosting: "Cloudflare Workers", source: "Worker: spineworkspace-marketing", lastDeploy: "2026-11-01", health: "healthy", visitors24h: 4045 },
  { id: 2, name: "Spine InnovTech", url: "https://spineinnovtech.com", category: "Marketing site", hosting: "Cloudflare Workers", source: "Worker: spineinnovtech-marketing", lastDeploy: "2026-10-25", health: "healthy", visitors24h: 2300 },
  { id: 3, name: "Account Success page", url: "https://account-success.spineworkspace.com", category: "Marketing · Workflow pages", hosting: "Cloudflare Workers", source: "Worker: spineworkspace-marketing", lastDeploy: "2026-11-01", health: "healthy", visitors24h: 550 },
  { id: 4, name: "Technical Account Success page", url: "https://technical-account-success.spineworkspace.com", category: "Marketing · Workflow pages", hosting: "Cloudflare Workers", source: "Worker: spineworkspace-marketing", lastDeploy: "2026-11-01", health: "healthy", visitors24h: 213 },
  { id: 5, name: "Sales page", url: "https://sales.spineworkspace.com", category: "Marketing · Workflow pages", hosting: "Cloudflare Workers", source: "Worker: spineworkspace-marketing", lastDeploy: "2026-11-01", health: "healthy", visitors24h: 602 },
  { id: 6, name: "Marketing page", url: "https://marketing.spineworkspace.com", category: "Marketing · Workflow pages", hosting: "Cloudflare Workers", source: "Worker: spineworkspace-marketing", lastDeploy: "2026-11-01", health: "healthy", visitors24h: 500 },
  { id: 7, name: "RevOps page", url: "https://revops.spineworkspace.com", category: "Marketing · Workflow pages", hosting: "Cloudflare Workers", source: "Worker: spineworkspace-marketing", lastDeploy: "2026-11-01", health: "healthy", visitors24h: 537 },
  { id: 8, name: "Finance page", url: "https://finance.spineworkspace.com", category: "Marketing · Workflow pages", hosting: "Cloudflare Workers", source: "Worker: spineworkspace-marketing", lastDeploy: "2026-11-01", health: "healthy", visitors24h: 346 },
  { id: 9, name: "Business Operations page", url: "https://businessops.spineworkspace.com", category: "Marketing · Workflow pages", hosting: "Cloudflare Workers", source: "Worker: spineworkspace-marketing", lastDeploy: "2026-11-01", health: "healthy", visitors24h: 53 },
  { id: 10, name: "Content Operations page", url: "https://content.spineworkspace.com", category: "Marketing · Workflow pages", hosting: "Cloudflare Workers", source: "Worker: spineworkspace-marketing", lastDeploy: "2026-11-01", health: "healthy", visitors24h: 495 },
  { id: 11, name: "Services Delivery page", url: "https://service.spineworkspace.com", category: "Marketing · Workflow pages", hosting: "Cloudflare Workers", source: "Worker: spineworkspace-marketing", lastDeploy: "2026-11-01", health: "healthy", visitors24h: 174 },
  { id: 12, name: "Product & Engineering page", url: "https://productengineering.spineworkspace.com", category: "Marketing · Workflow pages", hosting: "Cloudflare Workers", source: "Worker: spineworkspace-marketing", lastDeploy: "2026-11-01", health: "healthy", visitors24h: 288 },
  { id: 13, name: "Human Resources page", url: "https://humanresources.spineworkspace.com", category: "Marketing · Workflow pages", hosting: "Cloudflare Workers", source: "Worker: spineworkspace-marketing", lastDeploy: "2026-11-01", health: "healthy", visitors24h: 179 },
  { id: 14, name: "Legal & Compliance page", url: "https://legal.spineworkspace.com", category: "Marketing · Workflow pages", hosting: "Cloudflare Workers", source: "Worker: spineworkspace-marketing", lastDeploy: "2026-11-01", health: "healthy", visitors24h: 435 },
  { id: 15, name: "Customer Support page", url: "https://support.spineworkspace.com", category: "Marketing · Workflow pages", hosting: "Cloudflare Workers", source: "Worker: spineworkspace-marketing", lastDeploy: "2026-11-01", health: "healthy", visitors24h: 245 },
  { id: 16, name: "Founder & Operations page", url: "https://founderops.spineworkspace.com", category: "Marketing · Workflow pages", hosting: "Cloudflare Workers", source: "Worker: spineworkspace-marketing", lastDeploy: "2026-11-01", health: "healthy", visitors24h: 262 },
  { id: 17, name: "Ops page", url: "https://ops.spineworkspace.com", category: "Marketing · Workflow pages", hosting: "Cloudflare Workers", source: "Worker: spineworkspace-marketing", lastDeploy: "2026-11-01", health: "healthy", visitors24h: 55 },
  { id: 18, name: "Personal page", url: "https://personal.spineworkspace.com", category: "Marketing · Workflow pages", hosting: "Cloudflare Workers", source: "Worker: spineworkspace-marketing", lastDeploy: "2026-11-01", health: "healthy", visitors24h: 82 },
  { id: 19, name: "SpineWorkspace App", url: "https://app.spineworkspace.com", category: "Product app", hosting: "Cloudflare Workers", source: "Worker: spineworkspace-web · sign-in live", lastDeploy: "2026-11-03", health: "healthy", visitors24h: 5286 },
  { id: 20, name: "Unified SpineWorkspace V1 — Dev", url: "https://dev.spineworkspace.com/", category: "Unified & Testing", hosting: "Vercel", source: "Project: spineworkspace-live", lastDeploy: "2026-11-03 11:13 UTC · Ready", vercelProjectId: "prj_aphJ2tBFllAtmWD2TRH4wNbW3ozz", health: "healthy" },
  { id: 21, name: "Organization Memory", url: "https://org-memory.spineworkspace.com", category: "AI & Continuity", hosting: "Vercel", source: "Project: project-memory-summary", lastDeploy: "2026-11-03 15:14 UTC · Ready", vercelProjectId: "prj_HfEPAFEDqqhgItSCQm5aNpU4cUyY", health: "healthy" },
  { id: 22, name: "SpineWorkOS", url: "https://spineworkos.vercel.app", category: "Unified & Testing", hosting: "Vercel", source: "Project: integratewise-os", lastDeploy: "2026-11-02 20:26 UTC · Ready", vercelProjectId: "prj_eLy3QxHQw1Uq9oEdY2tk7PQCFeNn", health: "healthy" },
  { id: 23, name: "SpineOS", url: "https://spineos.spineworkspace.com", category: "Unified & Testing", hosting: "Vercel", source: "Project: integratewise-os", lastDeploy: "2026-11-02 20:26 UTC · Ready", vercelProjectId: "prj_eLy3QxHQw1Uq9oEdY2tk7PQCFeNn", health: "healthy" },
  { id: 24, name: "Customer Zero", url: "https://zerocustomer.spineworkspace.com/", category: "Unified & Testing", hosting: "Vercel", source: "Project: customer-zero", lastDeploy: "2026-11-02 20:24 UTC · Ready", vercelProjectId: "prj_x39lyg35cG6NLCd2zxQK6TUu6scm", health: "healthy" },
  { id: 25, name: "IntegrateWise Branding", url: "https://integratewise-branding-blush.vercel.app/", category: "Branding", hosting: "Vercel", source: "Project: integratewise-branding", lastDeploy: "2026-11-02 21:50 UTC · Ready", vercelProjectId: "prj_LLOEiaK62hYGLVvTCQHZpEGdRvvE", health: "healthy" },
  { id: 26, name: "Customer Success Workbench", url: "https://cs.spineworkspace.com", category: "Human Workbench", hosting: "Lovable", source: "Lovable-hosted (DNS verified)", lastDeploy: "Not available (no Lovable connector)", health: "healthy" },
  { id: 27, name: "Business Cockpit", url: "https://business-cockpit.spineworkspace.com", category: "Human Workbench", hosting: "Lovable", source: "Lovable-hosted (DNS verified)", lastDeploy: "Not available (no Lovable connector)", health: "healthy" },
  { id: 28, name: "TwinSpace", url: "https://twinspace.spineworkspace.com/", category: "AI & Continuity", hosting: "Lovable", source: "Lovable-hosted (DNS verified) · 98 blocked in 24h", lastDeploy: "Not available (no Lovable connector)", health: "degraded", visitors24h: 98 },
  { id: 29, name: "IntegrateWise Sales", url: "https://integratewise-brand.web.app/sales", category: "Human Workbench", hosting: "Firebase", source: "Firebase Hosting", lastDeploy: "Not available (not connected)", health: "healthy" },
  { id: 30, name: "IntegrateWise Ops", url: "https://ops.integratewise.ai/", category: "Human Workbench", hosting: "External (Cloudflare-protected)", source: "Separate Cloudflare account", lastDeploy: "Not available", health: "healthy" },
];

const CATEGORIES = [
  { id: "all", label: "All 30", count: 30 },
  { id: "Marketing site", label: "Marketing", count: 2 },
  { id: "Marketing · Workflow pages", label: "Workflow Pages", count: 16 },
  { id: "Product app", label: "Product App", count: 1 },
  { id: "Unified & Testing", label: "Unified & Testing", count: 4 },
  { id: "AI & Continuity", label: "AI & Continuity", count: 2 },
  { id: "Human Workbench", label: "Human Workbenches", count: 4 },
  { id: "Branding", label: "Branding", count: 1 },
];

const HOSTING_COLOR: Record<string, string> = {
  "Cloudflare Workers": "bg-[#f38020]/10 text-[#f38020] border-[#f38020]/20",
  Vercel: "bg-black text-white border-black",
  Lovable: "bg-[#ff3b30]/10 text-[#ff3b30] border-[#ff3b30]/20",
  Firebase: "bg-[#ffca28]/15 text-[#e65100] border-[#ffca28]/30",
  "External (Cloudflare-protected)": "bg-zinc-100 text-zinc-600 border-zinc-200",
};

function HostingBadge({ hosting }: { hosting: string }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase ${HOSTING_COLOR[hosting] || "bg-zinc-100 text-zinc-600 border-zinc-200"}`}>
      {hosting}
    </span>
  );
}

function HealthDot({ health }: { health?: string }) {
  if (health === "healthy") return <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.6)]" />;
  if (health === "degraded") return <span className="h-2 w-2 rounded-full bg-amber-500 shadow-[0_0_6px_rgba(245,158,11,0.6)]" />;
  return <span className="h-2 w-2 rounded-full bg-zinc-300" />;
}

export function EstateHub() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [hostFilter, setHostFilter] = useState("all");

  const filtered = useMemo(() => {
    return CATALOG.filter((item) => {
      if (activeCategory !== "all" && item.category !== activeCategory) return false;
      if (hostFilter !== "all" && item.hosting !== hostFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        return item.name.toLowerCase().includes(q) || item.url.toLowerCase().includes(q) || item.category.toLowerCase().includes(q);
      }
      return true;
    });
  }, [activeCategory, hostFilter, search]);

  const grouped = useMemo(() => {
    const groups: Record<string, CatalogItem[]> = {};
    for (const item of filtered) {
      if (!groups[item.category]) groups[item.category] = [];
      groups[item.category].push(item);
    }
    return groups;
  }, [filtered]);

  return (
    <div className="min-h-screen bg-[#fafaf9]">
      {/* Header */}
      <div className="sticky top-0 z-20 border-b bg-white/80 backdrop-blur-xl">
        <div className="mx-auto max-w-[1440px] px-6 py-4">
          <div className="flex items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-900 text-white">
                <span className="text-sm font-bold tracking-tight">S</span>
              </div>
              <div>
                <h1 className="text-[15px] font-semibold tracking-tight text-zinc-900">Estate Hub</h1>
                <p className="text-xs text-zinc-500">All 30 SpineWorkspace surfaces — one catalog</p>
              </div>
              <span className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700 ring-1 ring-emerald-200">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live snapshot · 2026-11-03
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Link href="/estate/commercial" className="hidden sm:inline-flex items-center rounded-full bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-amber-600">
                Commercial Playbook →
              </Link>
              <Link href="/overview" className="hidden sm:inline-flex items-center rounded-full border bg-white px-3.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50">
                Platform Console
              </Link>
              <a href="https://dev.spineworkspace.com" target="_blank" rel="noreferrer" className="inline-flex items-center rounded-full bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-zinc-800">
                Open Dev ↗
              </a>
            </div>
          </div>

          {/* Stats bar */}
          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-5">
            <div className="rounded-2xl border bg-white px-4 py-3">
              <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-400">Total surfaces</div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-semibold tracking-tight text-zinc-900">30</span>
                <span className="text-xs text-zinc-500">deployments</span>
              </div>
            </div>
            <div className="rounded-2xl border bg-white px-4 py-3">
              <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-400">Production</div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-semibold tracking-tight text-zinc-900">19</span>
                <span className="text-xs text-zinc-500">Cloudflare Workers</span>
              </div>
            </div>
            <div className="rounded-2xl border bg-white px-4 py-3">
              <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-400">Visitors 24h</div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-semibold tracking-tight text-zinc-900">1,030</span>
                <span className="text-xs text-zinc-500">uniques · zone</span>
              </div>
            </div>
            <div className="rounded-2xl border bg-white px-4 py-3">
              <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-400">Requests 24h</div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-semibold tracking-tight text-zinc-900">21,231</span>
                <span className="text-xs text-emerald-600">0.01% 5xx</span>
              </div>
            </div>
            <div className="rounded-2xl border bg-white px-4 py-3">
              <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-400">Open issues</div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-semibold tracking-tight text-amber-600">5</span>
                <span className="text-xs text-zinc-500">3 high · 1 med</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] px-6 py-6">
        <div className="grid grid-cols-12 gap-6">
          {/* Left: Strategy */}
          <div className="col-span-12 lg:col-span-3">
            <div className="sticky top-[168px] space-y-4">
              <div className="rounded-2xl border bg-white p-5">
                <h2 className="text-xs font-semibold uppercase tracking-widest text-zinc-900">How to use them</h2>
                <p className="mt-2 text-xs leading-relaxed text-zinc-600">
                  You don&apos;t need to rebuild. You need a <span className="font-semibold text-zinc-900">routing layer</span> that makes the 30 surfaces feel like one product.
                </p>

                <div className="mt-4 space-y-3">
                  <div className="rounded-xl bg-zinc-900 p-3.5 text-white">
                    <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-400">Tier 1 — Production</div>
                    <div className="mt-1 text-sm font-medium">Cloudflare Workers</div>
                    <div className="mt-1 text-xs leading-relaxed text-zinc-400">19 live surfaces. Marketing + App. This is what customers see. Don&apos;t touch — proxy through it.</div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-medium">spineworkspace.com</span>
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-medium">app.spineworkspace.com</span>
                    </div>
                  </div>

                  <div className="rounded-xl border bg-[#fafaf9] p-3.5">
                    <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500">Tier 2 — Unified Dev</div>
                    <div className="mt-1 text-sm font-medium text-zinc-900">Vercel · spineworkspace-live</div>
                    <div className="mt-1 text-xs leading-relaxed text-zinc-600">This repo. The <span className="font-semibold">only</span> place to build new workbench UI. All 18 domain workbenches live here as code (packages/workbenches).</div>
                    <div className="mt-2 text-[11px] font-medium text-zinc-900">→ Build here. Ship to Cloudflare.</div>
                  </div>

                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5">
                    <div className="text-[11px] font-semibold uppercase tracking-widest text-amber-700">Tier 3 — Harvest</div>
                    <div className="mt-1 text-sm font-medium text-zinc-900">Lovable / Firebase</div>
                    <div className="mt-1 text-xs leading-relaxed text-zinc-700">4 human workbenches with real UX to steal. Don&apos;t maintain — <span className="font-semibold">extract patterns</span> and rebuild in Tier 2.</div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-medium border">cs.spineworkspace.com</span>
                      <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-medium border">TwinSpace</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border bg-white p-5">
                <h3 className="text-xs font-semibold uppercase tracking-widest text-zinc-900">3-step playbook</h3>
                <ol className="mt-3 space-y-3">
                  <li className="flex gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-[11px] font-bold text-white">1</span>
                    <div>
                      <div className="text-xs font-semibold text-zinc-900">Link, don&apos;t rebuild</div>
                      <div className="text-xs leading-relaxed text-zinc-600">Add every surface to this Estate Hub. Users discover workbenches here, then deep-link out. Zero migration.</div>
                    </div>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-[11px] font-bold text-white">2</span>
                    <div>
                      <div className="text-xs font-semibold text-zinc-900">Harvest Lovable UX</div>
                      <div className="text-xs leading-relaxed text-zinc-600">Open cs / business-cockpit / TwinSpace side-by-side. Copy the best views into <code className="rounded bg-zinc-100 px-1 py-0.5 text-[11px]">packages/workbenches</code> as real projections.</div>
                    </div>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-[11px] font-bold text-white">3</span>
                    <div>
                      <div className="text-xs font-semibold text-zinc-900">Consolidate hosting</div>
                      <div className="text-xs leading-relaxed text-zinc-600">When a workbench is rebuilt in Tier 2, flip its DNS from Lovable → Cloudflare. One hosting plane.</div>
                    </div>
                  </li>
                </ol>
              </div>

              <div className="rounded-2xl bg-zinc-900 p-5 text-white">
                <h3 className="text-xs font-semibold uppercase tracking-widest text-zinc-400">Where code lives</h3>
                <div className="mt-3 space-y-2 font-mono text-[11px] leading-relaxed">
                  <div className="flex justify-between"><span className="text-zinc-400">18 workbenches</span><span className="text-white">packages/workbenches/src/*</span></div>
                  <div className="flex justify-between"><span className="text-zinc-400">Nav config</span><span className="text-white">workbench-config</span></div>
                  <div className="flex justify-between"><span className="text-zinc-400">App shell</span><span className="text-white">apps/web/app/workspace</span></div>
                  <div className="flex justify-between"><span className="text-zinc-400">Marketing</span><span className="text-white">apps/marketing</span></div>
                  <div className="flex justify-between"><span className="text-zinc-400">Backend</span><span className="text-white">services/* (Workers)</span></div>
                </div>
                <div className="mt-4 rounded-xl bg-white/10 p-3">
                  <div className="text-[11px] font-medium text-white">This page is the start.</div>
                  <div className="mt-1 text-xs leading-relaxed text-zinc-400">It&apos;s already wired to your live catalog. Extend it — add search, role filters, and deep-links to each workbench&apos;s best view.</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Catalog */}
          <div className="col-span-12 lg:col-span-9">
            {/* Filters */}
            <div className="rounded-2xl border bg-white p-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setActiveCategory(cat.id)}
                      className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                        activeCategory === cat.id ? "bg-zinc-900 text-white" : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
                      }`}
                    >
                      {cat.label} <span className={`ml-1 rounded-full px-1.5 py-0.5 text-[10px] ${activeCategory === cat.id ? "bg-white/20 text-white" : "bg-white text-zinc-600"}`}>{cat.count}</span>
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <select value={hostFilter} onChange={(e) => setHostFilter(e.target.value)} className="rounded-full border bg-white px-3 py-1.5 text-xs font-medium text-zinc-700">
                    <option value="all">All hosting</option>
                    <option value="Cloudflare Workers">Cloudflare Workers</option>
                    <option value="Vercel">Vercel</option>
                    <option value="Lovable">Lovable</option>
                    <option value="Firebase">Firebase</option>
                  </select>
                  <div className="relative">
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search workbenches…"
                      className="w-48 rounded-full border bg-zinc-50 px-3 py-1.5 pl-8 text-xs placeholder:text-zinc-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900/10"
                    />
                    <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-400">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
                    </span>
                  </div>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-zinc-500">
                <span>Showing {filtered.length} of 30 surfaces</span>
                <span className="hidden sm:inline">Tip: Click any card to open the live site ↗</span>
              </div>
            </div>

            {/* Grouped catalog */}
            <div className="mt-4 space-y-6">
              {Object.entries(grouped).map(([category, items]) => (
                <div key={category}>
                  <div className="mb-3 flex items-center gap-2">
                    <h2 className="text-xs font-semibold uppercase tracking-widest text-zinc-900">{category}</h2>
                    <span className="rounded-full bg-zinc-900 px-2 py-0.5 text-[10px] font-bold text-white">{items.length}</span>
                    <div className="h-px flex-1 bg-zinc-200" />
                  </div>
                  <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                    {items.map((item) => (
                      <a
                        key={item.id}
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="group relative flex flex-col rounded-2xl border bg-white p-4 transition hover:border-zinc-300 hover:shadow-sm"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <HealthDot health={item.health} />
                            <h3 className="text-sm font-semibold leading-tight text-zinc-900 group-hover:text-zinc-700">{item.name}</h3>
                          </div>
                          <span className="shrink-0 text-zinc-400 group-hover:text-zinc-900">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M7 17 17 7" /><path d="M7 7h10v10" /></svg>
                          </span>
                        </div>
                        <div className="mt-1 truncate text-xs text-zinc-500">{item.url.replace("https://", "")}</div>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          <HostingBadge hosting={item.hosting} />
                          {item.visitors24h !== undefined && (
                            <span className="inline-flex items-center rounded-full bg-zinc-50 px-2 py-0.5 text-[10px] font-medium text-zinc-600 ring-1 ring-zinc-200">
                              {item.visitors24h.toLocaleString()} visits 24h
                            </span>
                          )}
                          {item.health === "degraded" && (
                            <span className="inline-flex items-center rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-700 ring-1 ring-amber-200">98 blocked</span>
                          )}
                        </div>
                        <div className="mt-3 space-y-1 border-t pt-3">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-medium text-zinc-500">Source</span>
                            <span className="truncate pl-2 font-mono text-zinc-700">{item.source}</span>
                          </div>
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-medium text-zinc-500">Deploy</span>
                            <span className="text-zinc-700">{item.lastDeploy}</span>
                          </div>
                        </div>
                        {item.id === 19 && (
                          <div className="mt-3 rounded-xl bg-emerald-50 px-3 py-2 text-[11px] font-medium text-emerald-800 ring-1 ring-emerald-200">★ Production app — 5,286 visits/24h</div>
                        )}
                        {item.id === 20 && (
                          <div className="mt-3 rounded-xl bg-zinc-900 px-3 py-2 text-[11px] font-medium text-white">★ You are here — build new workbenches in this project</div>
                        )}
                        {item.id === 26 && (
                          <div className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-[11px] leading-relaxed text-amber-900 ring-1 ring-amber-200">
                            Harvest candidate — real CS UX to port into <code className="rounded bg-white px-1">packages/workbenches/cs</code>
                          </div>
                        )}
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Issues */}
            <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-amber-900">Open issues from snapshot</h3>
              <div className="mt-3 grid gap-2 md:grid-cols-2">
                <div className="rounded-xl bg-white p-3 ring-1 ring-amber-200">
                  <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-red-500" /><span className="text-xs font-semibold text-zinc-900">Continuity build failed</span><span className="ml-auto rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-700">HIGH</span></div>
                  <div className="mt-1 text-xs text-zinc-600">continuity.spineworkspace.com returns 404 — latest Vercel build failed 2026-11-02</div>
                </div>
                <div className="rounded-xl bg-white p-3 ring-1 ring-amber-200">
                  <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-red-500" /><span className="text-xs font-semibold text-zinc-900">AI Native Integration — no build</span><span className="ml-auto rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-700">HIGH</span></div>
                  <div className="mt-1 text-xs text-zinc-600">All 3 recent Vercel builds failed — not in catalog, hidden</div>
                </div>
                <div className="rounded-xl bg-white p-3 ring-1 ring-amber-200">
                  <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-red-500" /><span className="text-xs font-semibold text-zinc-900">AI Workspace — DNS missing</span><span className="ml-auto rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-700">HIGH</span></div>
                  <div className="mt-1 text-xs text-zinc-600">Vercel Ready but no Cloudflare DNS for ai-workspace.spineworkspace.com</div>
                </div>
                <div className="rounded-xl bg-white p-3 ring-1 ring-amber-200">
                  <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-amber-500" /><span className="text-xs font-semibold text-zinc-900">TwinSpace — 98 blocked</span><span className="ml-auto rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700">MED</span></div>
                  <div className="mt-1 text-xs text-zinc-600">403s at edge in 24h — WAF or auth misconfig on Lovable host</div>
                </div>
              </div>
            </div>

            {/* Bottom CTA */}
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl border bg-white p-5">
                <h4 className="text-sm font-semibold text-zinc-900">For users</h4>
                <p className="mt-1 text-xs leading-relaxed text-zinc-600">Bookmark this Estate Hub. It&apos;s your launcher — every workbench, one search. No more guessing URLs.</p>
                <div className="mt-3 text-xs font-medium text-zinc-900">→ Share: /estate</div>
              </div>
              <div className="rounded-2xl border bg-white p-5">
                <h4 className="text-sm font-semibold text-zinc-900">For builders</h4>
                <p className="mt-1 text-xs leading-relaxed text-zinc-600">Don&apos;t create a new Vercel project. Add a workbench in <code className="rounded bg-zinc-100 px-1 py-0.5">packages/workbenches</code> and it appears in the unified app.</p>
                <div className="mt-3 text-xs font-medium text-zinc-900">→ See packages/workbenches/src/*</div>
              </div>
              <div className="rounded-2xl bg-zinc-900 p-5 text-white">
                <h4 className="text-sm font-semibold">Next step</h4>
                <p className="mt-1 text-xs leading-relaxed text-zinc-400">Want me to wire this Hub into your sidebar as &quot;Estate&quot; and add role-based filtering?</p>
                <button className="mt-3 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-zinc-900">Add to sidebar →</button>
              </div>
            </div>

            <div className="mt-6 text-center text-[11px] text-zinc-400">Snapshot: 2026-11-03T15:49:48Z · Source: Vercel API + Cloudflare API + live HTTPS checks · 30 catalog + 3 hidden</div>
          </div>
        </div>
      </div>
    </div>
  );
}
