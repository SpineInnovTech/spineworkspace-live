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
};

const CATALOG: CatalogItem[] = [
  { id: 1, name: "SpineWorkspace", url: "https://spineworkspace.com", category: "Marketing site", hosting: "Cloudflare Workers", source: "Worker: spineworkspace-marketing", lastDeploy: "2026-11-01" },
  { id: 2, name: "Spine InnovTech", url: "https://spineinnovtech.com", category: "Marketing site", hosting: "Cloudflare Workers", source: "Worker: spineinnovtech-marketing", lastDeploy: "2026-10-25" },
  { id: 3, name: "Account Success page", url: "https://account-success.spineworkspace.com", category: "Marketing · Workflow pages", hosting: "Cloudflare Workers", source: "Worker: spineworkspace-marketing", lastDeploy: "2026-11-01" },
  { id: 4, name: "Technical Account Success page", url: "https://technical-account-success.spineworkspace.com", category: "Marketing · Workflow pages", hosting: "Cloudflare Workers", source: "Worker: spineworkspace-marketing", lastDeploy: "2026-11-01" },
  { id: 5, name: "Sales page", url: "https://sales.spineworkspace.com", category: "Marketing · Workflow pages", hosting: "Cloudflare Workers", source: "Worker: spineworkspace-marketing", lastDeploy: "2026-11-01" },
  { id: 6, name: "Marketing page", url: "https://marketing.spineworkspace.com", category: "Marketing · Workflow pages", hosting: "Cloudflare Workers", source: "Worker: spineworkspace-marketing", lastDeploy: "2026-11-01" },
  { id: 7, name: "RevOps page", url: "https://revops.spineworkspace.com", category: "Marketing · Workflow pages", hosting: "Cloudflare Workers", source: "Worker: spineworkspace-marketing", lastDeploy: "2026-11-01" },
  { id: 8, name: "Finance page", url: "https://finance.spineworkspace.com", category: "Marketing · Workflow pages", hosting: "Cloudflare Workers", source: "Worker: spineworkspace-marketing", lastDeploy: "2026-11-01" },
  { id: 9, name: "Business Operations page", url: "https://businessops.spineworkspace.com", category: "Marketing · Workflow pages", hosting: "Cloudflare Workers", source: "Worker: spineworkspace-marketing", lastDeploy: "2026-11-01" },
  { id: 10, name: "Content Operations page", url: "https://content.spineworkspace.com", category: "Marketing · Workflow pages", hosting: "Cloudflare Workers", source: "Worker: spineworkspace-marketing", lastDeploy: "2026-11-01" },
  { id: 11, name: "Services Delivery page", url: "https://service.spineworkspace.com", category: "Marketing · Workflow pages", hosting: "Cloudflare Workers", source: "Worker: spineworkspace-marketing", lastDeploy: "2026-11-01" },
  { id: 12, name: "Product & Engineering page", url: "https://productengineering.spineworkspace.com", category: "Marketing · Workflow pages", hosting: "Cloudflare Workers", source: "Worker: spineworkspace-marketing", lastDeploy: "2026-11-01" },
  { id: 13, name: "Human Resources page", url: "https://humanresources.spineworkspace.com", category: "Marketing · Workflow pages", hosting: "Cloudflare Workers", source: "Worker: spineworkspace-marketing", lastDeploy: "2026-11-01" },
  { id: 14, name: "Legal & Compliance page", url: "https://legal.spineworkspace.com", category: "Marketing · Workflow pages", hosting: "Cloudflare Workers", source: "Worker: spineworkspace-marketing", lastDeploy: "2026-11-01" },
  { id: 15, name: "Customer Support page", url: "https://support.spineworkspace.com", category: "Marketing · Workflow pages", hosting: "Cloudflare Workers", source: "Worker: spineworkspace-marketing", lastDeploy: "2026-11-01" },
  { id: 16, name: "Founder & Operations page", url: "https://founderops.spineworkspace.com", category: "Marketing · Workflow pages", hosting: "Cloudflare Workers", source: "Worker: spineworkspace-marketing", lastDeploy: "2026-11-01" },
  { id: 17, name: "Ops page", url: "https://ops.spineworkspace.com", category: "Marketing · Workflow pages", hosting: "Cloudflare Workers", source: "Worker: spineworkspace-marketing", lastDeploy: "2026-11-01" },
  { id: 18, name: "Personal page", url: "https://personal.spineworkspace.com", category: "Marketing · Workflow pages", hosting: "Cloudflare Workers", source: "Worker: spineworkspace-marketing", lastDeploy: "2026-11-01" },
  { id: 19, name: "SpineWorkspace App", url: "https://app.spineworkspace.com", category: "Product app", hosting: "Cloudflare Workers", source: "Worker: spineworkspace-web", lastDeploy: "2026-11-03" },
  { id: 20, name: "Unified SpineWorkspace V1 — Dev", url: "https://dev.spineworkspace.com/", category: "Unified & Testing", hosting: "Vercel", source: "Project: spineworkspace-live", lastDeploy: "2026-11-03 11:13 UTC · Ready", vercelProjectId: "prj_aphJ2tBFllAtmWD2TRH4wNbW3ozz" },
  { id: 21, name: "Organization Memory", url: "https://org-memory.spineworkspace.com", category: "AI & Continuity", hosting: "Vercel", source: "Project: project-memory-summary", lastDeploy: "2026-11-03 15:14 UTC · Ready", vercelProjectId: "prj_HfEPAFEDqqhgItSCQm5aNpU4cUyY" },
  { id: 22, name: "SpineWorkOS", url: "https://spineworkos.vercel.app", category: "Unified & Testing", hosting: "Vercel", source: "Project: integratewise-os", lastDeploy: "2026-11-02 20:26 UTC · Ready", vercelProjectId: "prj_eLy3QxHQw1Uq9oEdY2tk7PQCFeNn" },
  { id: 23, name: "SpineOS", url: "https://spineos.spineworkspace.com", category: "Unified & Testing", hosting: "Vercel", source: "Project: integratewise-os", lastDeploy: "2026-11-02 20:26 UTC · Ready", vercelProjectId: "prj_eLy3QxHQw1Uq9oEdY2tk7PQCFeNn" },
  { id: 24, name: "Customer Zero", url: "https://zerocustomer.spineworkspace.com/", category: "Unified & Testing", hosting: "Vercel", source: "Project: customer-zero", lastDeploy: "2026-11-02 20:24 UTC · Ready", vercelProjectId: "prj_x39lyg35cG6NLCd2zxQK6TUu6scm" },
  { id: 25, name: "IntegrateWise Branding", url: "https://integratewise-branding-blush.vercel.app/", category: "Branding", hosting: "Vercel", source: "Project: integratewise-branding", lastDeploy: "2026-11-02 21:50 UTC · Ready", vercelProjectId: "prj_LLOEiaK62hYGLVvTCQHZpEGdRvvE" },
  { id: 26, name: "Customer Success Workbench", url: "https://cs.spineworkspace.com", category: "Human Workbench", hosting: "Lovable", source: "Lovable-hosted (DNS verified)", lastDeploy: "Not available (no Lovable connector)" },
  { id: 27, name: "Business Cockpit", url: "https://business-cockpit.spineworkspace.com", category: "Human Workbench", hosting: "Lovable", source: "Lovable-hosted (DNS verified)", lastDeploy: "Not available (no Lovable connector)" },
  { id: 28, name: "TwinSpace", url: "https://twinspace.spineworkspace.com/", category: "AI & Continuity", hosting: "Lovable", source: "Lovable-hosted (DNS recorded)", lastDeploy: "Not available (no Lovable connector)" },
  { id: 29, name: "IntegrateWise Sales", url: "https://integratewise-brand.web.app/sales", category: "Human Workbench", hosting: "Firebase", source: "Firebase Hosting", lastDeploy: "Not available (not connected)" },
  { id: 30, name: "IntegrateWise Ops", url: "https://ops.integratewise.ai/", category: "Human Workbench", hosting: "External (Cloudflare-protected)", source: "Separate Cloudflare account", lastDeploy: "Not available" },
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
              <span className="hidden md:inline-flex items-center rounded-full bg-zinc-100 px-2.5 py-1 text-[11px] font-medium text-zinc-700 ring-1 ring-zinc-200">
                Planning notes · not a live read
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
                <span className="text-xs text-zinc-500">listed</span>
              </div>
            </div>
            <div className="rounded-2xl border bg-white px-4 py-3">
              <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-400">Production</div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-semibold tracking-tight text-zinc-900">19</span>
                <span className="text-xs text-zinc-500">listed on Cloudflare Workers</span>
              </div>
            </div>
            <div className="rounded-2xl border bg-white px-4 py-3">
              <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-400">Visitors 24h</div>
              <div className="mt-1 text-sm font-medium text-zinc-700">Not read</div>
            </div>
            <div className="rounded-2xl border bg-white px-4 py-3">
              <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-400">Requests 24h</div>
              <div className="mt-1 text-sm font-medium text-zinc-700">Not read</div>
            </div>
            <div className="rounded-2xl border bg-white px-4 py-3">
              <div className="text-[11px] font-semibold uppercase tracking-widest text-zinc-400">Open issues</div>
              <div className="mt-1 text-sm font-medium text-zinc-700">Not read</div>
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
                    <div className="mt-1 text-xs leading-relaxed text-zinc-400">Recorded marketing and app hosts. This page does not measure whether they are serving traffic.</div>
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
                  <div className="text-[11px] font-medium text-white">This page is a static list.</div>
                  <div className="mt-1 text-xs leading-relaxed text-zinc-400">It does not read deploy, analytics, or incident APIs. Verified controls stay on the Control Board.</div>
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
                <span className="hidden sm:inline">Opens the recorded address. Availability is not checked.</span>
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
                          <h3 className="text-sm font-semibold leading-tight text-zinc-900 group-hover:text-zinc-700">{item.name}</h3>
                          <span className="shrink-0 text-zinc-400 group-hover:text-zinc-900">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M7 17 17 7" /><path d="M7 7h10v10" /></svg>
                          </span>
                        </div>
                        <div className="mt-1 truncate text-xs text-zinc-500">{item.url.replace("https://", "")}</div>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          <HostingBadge hosting={item.hosting} />
                        </div>
                        <div className="mt-3 space-y-1 border-t pt-3">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-medium text-zinc-500">Source</span>
                            <span className="truncate pl-2 font-mono text-zinc-700">{item.source}</span>
                          </div>
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-medium text-zinc-500">Note</span>
                            <span className="text-zinc-700">{item.lastDeploy}</span>
                          </div>
                        </div>
                        {item.id === 19 && (
                          <div className="mt-3 rounded-xl bg-zinc-50 px-3 py-2 text-[11px] font-medium text-zinc-800 ring-1 ring-zinc-200">Recorded product app address. Traffic is not measured here.</div>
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
              <h3 className="text-xs font-semibold uppercase tracking-widest text-amber-900">Notes recorded on 2026-11-03</h3>
              <p className="mt-2 text-xs leading-relaxed text-amber-950">These notes are not rechecked. They are not the current incident list.</p>
              <div className="mt-3 grid gap-2 md:grid-cols-2">
                <div className="rounded-xl bg-white p-3 ring-1 ring-amber-200">
                  <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-red-500" /><span className="text-xs font-semibold text-zinc-900">Continuity build failed</span><span className="ml-auto rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-bold text-zinc-700">recorded</span></div>
                  <div className="mt-1 text-xs text-zinc-600">continuity.spineworkspace.com returns 404 — latest Vercel build failed 2026-11-02</div>
                </div>
                <div className="rounded-xl bg-white p-3 ring-1 ring-amber-200">
                  <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-red-500" /><span className="text-xs font-semibold text-zinc-900">AI Native Integration — no build</span><span className="ml-auto rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-bold text-zinc-700">recorded</span></div>
                  <div className="mt-1 text-xs text-zinc-600">All 3 recent Vercel builds failed — not in catalog, hidden</div>
                </div>
                <div className="rounded-xl bg-white p-3 ring-1 ring-amber-200">
                  <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-red-500" /><span className="text-xs font-semibold text-zinc-900">AI Workspace — DNS missing</span><span className="ml-auto rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-bold text-zinc-700">recorded</span></div>
                  <div className="mt-1 text-xs text-zinc-600">Vercel Ready but no Cloudflare DNS for ai-workspace.spineworkspace.com</div>
                </div>
                <div className="rounded-xl bg-white p-3 ring-1 ring-amber-200">
                  <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-amber-500" /><span className="text-xs font-semibold text-zinc-900">TwinSpace — 98 blocked</span><span className="ml-auto rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-bold text-zinc-700">recorded</span></div>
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
                <p className="mt-1 text-xs leading-relaxed text-zinc-400">Verified tenant, release, and incident controls stay on the Control Board.</p>
                <Link href="/control" className="mt-3 inline-flex rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-zinc-900">Open Control Board</Link>
              </div>
            </div>

            <div className="mt-6 text-center text-[11px] text-zinc-400">Static planning notes dated 2026-11-03. This page does not call Vercel, Cloudflare, or HTTPS checks.</div>
          </div>
        </div>
      </div>
    </div>
  );
}
