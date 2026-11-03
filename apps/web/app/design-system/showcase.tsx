"use client";

import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  Bell,
  Boxes,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Database,
  FileText,
  Globe,
  Heart,
  Info,
  KeyRound,
  Layers,
  LayoutDashboard,
  Mail,
  MessageSquare,
  Palette,
  Search,
  Settings,
  Shield,
  Sparkles,
  Star,
  Trash2,
  TrendingUp,
  Users,
  Zap,
  ArrowUpRight,
  Eye,
  GitBranch,
  Hexagon,
  Workflow,
  Fingerprint,
  Layers3,
} from "lucide-react";

// Design System Showcase — SpineWorkspace Design Language v1
// One visual system. Multiple product surfaces. One interaction grammar.
// Contract: docs/web-legacy/designs/SPINE_DESIGN_LANGUAGE_V1.md

export function DesignSystemShowcase() {
  const [activeTab, setActiveTab] = useState("foundation");
  const [darkMode, setDarkMode] = useState(false);

  return (
    <div className={darkMode ? "dark" : ""}>
      <div className="min-h-screen bg-background text-foreground">
        {/* Header */}
        <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-xl">
          <div className="mx-auto flex h-[56px] max-w-[1400px] items-center gap-4 px-6">
            <div className="flex items-center gap-3">
              <img src="/logo-primary.svg" alt="SPINE INNOVTECH" className="h-7 w-auto" />
              <div className="hidden sm:block">
                <h1 className="text-[13px] font-semibold tracking-tight leading-none">SpineWorkspace</h1>
                <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                  Design Language v1
                </p>
              </div>
              <span className="ml-2 hidden rounded-full border border-success/20 bg-success/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-success sm:inline-flex">
                Frozen
              </span>
            </div>

            <nav className="ml-8 hidden items-center gap-1 md:flex">
              {[
                { id: "foundation", label: "Foundation" },
                { id: "core", label: "Core" },
                { id: "spine", label: "Spine" },
                { id: "twin", label: "Twin" },
                { id: "platform", label: "Platform" },
                { id: "patterns", label: "Patterns" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                    activeTab === tab.id
                      ? "bg-foreground text-background shadow-sm"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>

            <div className="ml-auto flex items-center gap-2">
              <span className="hidden text-xs text-muted-foreground lg:inline">
                One visual system. Multiple surfaces.
              </span>
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-medium hover:bg-accent transition-colors"
              >
                <span className="h-2 w-2 rounded-full bg-foreground" />
                {darkMode ? "Light" : "Dark"}
              </button>
              <a
                href="https://github.com/SpineInnovTech/spineworkspace-live"
                className="inline-flex h-8 items-center gap-1.5 rounded-full bg-primary px-3.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                GitHub
                <ArrowUpRight className="h-3 w-3" />
              </a>
            </div>
          </div>
        </header>

        {/* Mobile nav */}
        <div className="border-b border-border bg-muted/30 px-6 py-2.5 md:hidden">
          <div className="flex gap-1.5 overflow-x-auto scrollbar-none">
            {[
              { id: "foundation", label: "Foundation" },
              { id: "core", label: "Core" },
              { id: "spine", label: "Spine" },
              { id: "twin", label: "Twin" },
              { id: "platform", label: "Platform" },
              { id: "patterns", label: "Patterns" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  activeTab === tab.id
                    ? "bg-foreground text-background"
                    : "bg-card border text-muted-foreground"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Hero — only on foundation */}
        {activeTab === "foundation" && (
          <div className="border-b border-border">
            <div className="mx-auto max-w-[1400px] px-6 py-10 lg:py-14">
              <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3 py-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                      Salesforce blue on white • Light-first
                    </span>
                  </div>
                  <h1 className="mt-4 text-balance text-3xl font-semibold tracking-tight lg:text-[40px] lg:leading-[1.05]">
                    One visual system.
                    <br />
                    <span className="text-primary">Multiple product surfaces.</span>
                    <br />
                    One interaction grammar.
                  </h1>
                  <p className="mt-4 max-w-[56ch] text-sm leading-6 text-muted-foreground">
                    SpineWorkspace Design Language v1 — frozen 2026-09-02. Every color, space, radius and type
                    scale is a CSS variable in <span className="font-mono text-xs font-medium text-foreground">--iw-*</span> namespace.
                    No hex literals in components. Tokens only.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-2">
                    <a
                      href="#tokens"
                      onClick={(e) => {
                        e.preventDefault();
                        document.getElementById("tokens")?.scrollIntoView({ behavior: "smooth" });
                      }}
                      className="inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2 text-xs font-medium text-background hover:bg-foreground/90"
                    >
                      Explore tokens
                      <ArrowRight className="h-3.5 w-3.5" />
                    </a>
                    <span className="inline-flex items-center gap-2 rounded-full border bg-card px-4 py-2 text-xs font-medium">
                      <span className="font-mono text-[11px]">packages/design-system</span>
                      <span className="text-muted-foreground">•</span>
                      <span className="text-muted-foreground">@spineworkspace/design-system</span>
                    </span>
                  </div>
                  <div className="mt-6 flex flex-wrap gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1.5">
                      <span className="h-2 w-2 rounded-full bg-success" /> 40+ components
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1.5">
                      <span className="h-2 w-2 rounded-full bg-primary" /> 5 layers
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1.5">
                      <span className="h-2 w-2 rounded-full bg-info" /> Full dark mode
                    </span>
                  </div>
                </div>

                {/* Hero visual — token grid preview */}
                <div className="relative">
                  <div className="rounded-2xl border bg-card p-4 shadow-sm lg:p-5">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Token preview
                      </p>
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary">
                        --iw-*
                      </span>
                    </div>
                    <div className="mt-4 grid grid-cols-3 gap-3">
                      {[
                        { label: "Primary", value: "#0176D3", bg: "#0176D3" },
                        { label: "Success", value: "#0D9488", bg: "#0D9488" },
                        { label: "Warning", value: "#F97316", bg: "#F97316" },
                        { label: "Danger", value: "#DC2626", bg: "#DC2626" },
                        { label: "Info", value: "#2563EB", bg: "#2563EB" },
                        { label: "Navy", value: "#032D60", bg: "#032D60" },
                      ].map((c) => (
                        <div key={c.label} className="rounded-xl border bg-background p-3">
                          <div className="h-10 rounded-lg border" style={{ background: c.bg }} />
                          <p className="mt-2 text-xs font-semibold">{c.label}</p>
                          <p className="font-mono text-[11px] text-muted-foreground">{c.value}</p>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 grid grid-cols-3 gap-3">
                      <div className="rounded-xl border bg-muted/50 p-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                          Surfaces
                        </p>
                        <div className="mt-2 flex gap-1.5">
                          <span className="h-6 w-6 rounded-md border bg-white" />
                          <span className="h-6 w-6 rounded-md border bg-[#F3F6F9]" />
                          <span className="h-6 w-6 rounded-md border bg-[#F3F4F6]" />
                        </div>
                      </div>
                      <div className="rounded-xl border bg-muted/50 p-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                          Radius
                        </p>
                        <div className="mt-2 flex gap-1.5">
                          <span className="h-6 w-8 rounded-[6px] border bg-card" />
                          <span className="h-6 w-8 rounded-[8px] border bg-card" />
                          <span className="h-6 w-8 rounded-[12px] border bg-card" />
                        </div>
                      </div>
                      <div className="rounded-xl border bg-muted/50 p-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                          Type
                        </p>
                        <p className="mt-2 font-mono text-[11px]">Aa • Inter</p>
                        <p className="font-serif text-xs font-semibold">Aa • Fraunces</p>
                      </div>
                    </div>
                  </div>
                  {/* subtle glow */}
                  <div className="pointer-events-none absolute -inset-3 -z-10 rounded-[24px] bg-gradient-to-br from-primary/10 via-transparent to-info/10 blur-2xl" />
                </div>
              </div>
            </div>
          </div>
        )}

        <main className="mx-auto max-w-[1400px] px-6 py-8">
          {activeTab === "foundation" && <FoundationSection />}
          {activeTab === "core" && <CoreSection />}
          {activeTab === "spine" && <SpineSection />}
          {activeTab === "twin" && <TwinSection />}
          {activeTab === "platform" && <PlatformSection />}
          {activeTab === "patterns" && <PatternsSection />}
        </main>

        <footer className="border-t border-border bg-muted/20 px-6 py-6">
          <div className="mx-auto max-w-[1400px] flex flex-wrap items-center justify-between gap-4 text-xs text-muted-foreground">
            <p>
              SpineWorkspace Design Language v1 — Frozen 2026-09-02 • Salesforce blue on white •
              Light-first with full dark mode
            </p>
            <p className="font-mono">packages/design-system • @spineworkspace/design-system</p>
          </div>
        </footer>
      </div>
    </div>
  );
}

function SectionHeader({
  title,
  description,
  badge,
  icon: Icon,
}: {
  title: string;
  description: string;
  badge?: string;
  icon?: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="mb-8">
      <div className="flex items-center gap-3">
        {Icon && (
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border bg-card shadow-sm">
            <Icon className="h-4 w-4 text-primary" />
          </span>
        )}
        <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
        {badge && (
          <span className="rounded-full border border-primary/20 bg-primary/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary">
            {badge}
          </span>
        )}
      </div>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>
    </div>
  );
}

function Card({
  title,
  description,
  children,
  className,
  action,
}: {
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className={`rounded-xl border bg-card shadow-sm ${className || ""}`}>
      {(title || description) && (
        <div className="flex items-start justify-between gap-4 border-b border-border px-4 py-3">
          <div>
            {title && <h3 className="text-sm font-semibold tracking-tight">{title}</h3>}
            {description && <p className="mt-1 text-xs leading-5 text-muted-foreground">{description}</p>}
          </div>
          {action}
        </div>
      )}
      <div className="p-4">{children}</div>
    </div>
  );
}

// ─── Foundation ──────────────────────────────────────────────────────────────

function FoundationSection() {
  return (
    <div className="space-y-8" id="tokens">
      <SectionHeader
        icon={Palette}
        title="Foundation"
        description="Tokens are the single source of truth. Every color, space, radius, and type scale is a CSS variable in --iw-* namespace. No hex literals in components — tokens only."
        badge="tokens.css"
      />

      {/* Brand — Primary Logo */}
      <Card
        title="Brand — Primary Logo"
        description="SPINE INNOVTECH primary lockup. Horizontal icon + wordmark. Use on light backgrounds by default; on-dark and mono variants for dark surfaces and single-color contexts."
      >
        <div className="space-y-6">
          <div className="rounded-xl border bg-white p-6 flex items-center justify-center">
            <img src="/logo-primary.svg" alt="SPINE INNOVTECH" className="h-16 w-auto" />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border bg-white p-4 flex flex-col items-center gap-3">
              <img src="/logo-primary.svg" alt="SPINE INNOVTECH" className="h-8 w-auto" />
              <p className="text-xs font-medium">Default — on light</p>
              <p className="font-mono text-[11px] text-muted-foreground">/logo-primary.svg</p>
            </div>
            <div className="rounded-xl border bg-[#0F172A] p-4 flex flex-col items-center gap-3">
              <img src="/logo-primary.svg" alt="SPINE INNOVTECH" className="h-8 w-auto brightness-0 invert" />
              <p className="text-xs font-medium text-white">On dark</p>
              <p className="font-mono text-[11px] text-white/60">variant=&quot;on-dark&quot;</p>
            </div>
            <div className="rounded-xl border bg-muted p-4 flex flex-col items-center gap-3">
              <img src="/logo-primary.svg" alt="SPINE INNOVTECH" className="h-8 w-auto brightness-0" />
              <p className="text-xs font-medium">Mono</p>
              <p className="font-mono text-[11px] text-muted-foreground">variant=&quot;mono&quot;</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="rounded-full border bg-card px-3 py-1.5 font-mono">LogoPrimary</span>
            <span className="rounded-full border bg-card px-3 py-1.5 font-mono">LogoMark</span>
            <span className="rounded-full border bg-card px-3 py-1.5">Sizes: sm / md / lg / xl / 2xl</span>
            <a href="/spine-innovtech-logo.pdf" target="_blank" className="rounded-full border bg-card px-3 py-1.5 hover:bg-accent">
              PDF source →
            </a>
          </div>
          <div className="rounded-lg bg-muted/50 p-3">
            <p className="font-mono text-xs">import {"{ LogoPrimary, LogoMark }"} from &quot;@spineworkspace/design-system&quot;</p>
            <p className="mt-1 font-mono text-xs text-muted-foreground">&lt;LogoPrimary size=&quot;lg&quot; /&gt; &lt;LogoPrimary variant=&quot;on-dark&quot; /&gt;</p>
          </div>
        </div>
      </Card>

      {/* Color palette */}
      <Card
        title="Color — Salesforce blue on white"
        description="Light-first, full dark mode. Semantic colors carry meaning everywhere — verified receipt = healthy connector = same green."
      >
        <div className="space-y-6">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Surfaces
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {[
                { name: "--iw-bg-primary", value: "#F3F6F9", desc: "Canvas" },
                { name: "--iw-bg-secondary", value: "#F8F8FA", desc: "Secondary" },
                { name: "--iw-bg-card", value: "#FFFFFF", desc: "Cards" },
                { name: "--iw-bg-elevated", value: "#FFFFFF", desc: "Popovers" },
                { name: "--iw-bg-sunken", value: "#F3F4F6", desc: "Muted" },
                { name: "--iw-border", value: "#E8E8E9", desc: "Borders" },
              ].map((c) => (
                <div key={c.name} className="space-y-2">
                  <div className="h-16 rounded-xl border shadow-sm" style={{ background: c.value }} />
                  <div>
                    <p className="font-mono text-[11px] font-medium">{c.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {c.desc} • {c.value}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Brand & Semantic
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
              {[
                { name: "Primary", value: "#0176D3", var: "--iw-primary", desc: "Salesforce blue" },
                { name: "Success", value: "#0D9488", var: "--iw-success", desc: "Verified / healthy" },
                { name: "Warning", value: "#F97316", var: "--iw-warning", desc: "Degraded / pending" },
                { name: "Danger", value: "#DC2626", var: "--iw-danger", desc: "Blocked / denied" },
                { name: "Info", value: "#2563EB", var: "--iw-info", desc: "Informational" },
                { name: "Navy", value: "#032D60", var: "--iw-navy", desc: "Headings" },
              ].map((c) => (
                <div key={c.name} className="space-y-2">
                  <div className="h-16 rounded-xl shadow-sm" style={{ background: c.value }} />
                  <div>
                    <p className="text-xs font-semibold">{c.name}</p>
                    <p className="font-mono text-[11px] text-muted-foreground">{c.var}</p>
                    <p className="text-[11px] text-muted-foreground">{c.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Text</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                { name: "Primary", value: "#032D60", var: "--iw-text-primary", sample: "Headings, primary content" },
                { name: "Secondary", value: "#425466", var: "--iw-text-secondary", sample: "Body text, descriptions" },
                { name: "Muted", value: "#53657C", var: "--iw-text-muted", sample: "Metadata, timestamps" },
              ].map((c) => (
                <div key={c.name} className="flex items-center gap-3 rounded-xl border bg-card p-3 shadow-sm">
                  <div className="h-10 w-10 shrink-0 rounded-lg border shadow-sm" style={{ background: c.value }} />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold">{c.name}</p>
                    <p className="font-mono text-[11px] text-muted-foreground">{c.var}</p>
                    <p className="truncate text-[11px] text-muted-foreground">{c.sample}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Typography" description="Inter for UI, Fraunces for display, IBM Plex Mono for data.">
          <div className="space-y-5">
            <div className="rounded-xl border bg-muted/30 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Sans — Inter</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight">The quick brown fox jumps</p>
              <p className="mt-1 text-xs text-muted-foreground">12 / 13 / 14 (body) / 16 / 20 / 24 px • Body, UI, navigation</p>
            </div>
            <div className="rounded-xl border bg-muted/30 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Display — Fraunces</p>
              <p className="mt-2 font-serif text-2xl font-semibold">The quick brown fox jumps</p>
              <p className="mt-1 text-xs text-muted-foreground">View titles, projection headers, headline numerals</p>
            </div>
            <div className="rounded-xl border bg-muted/30 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Mono — IBM Plex Mono</p>
              <p className="mt-2 font-mono text-sm">acc_8f3k2m9p • rcp_2026_09_26_001</p>
              <p className="mt-1 text-xs text-muted-foreground">IDs, receipts, hashes, timestamps — always mono</p>
            </div>
          </div>
        </Card>

        <Card title="Spacing, Radius & Elevation" description="4px base grid. Layered surfaces, not glass.">
          <div className="space-y-5">
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Spacing — 4px grid</p>
              <div className="flex items-end gap-3 rounded-xl border bg-muted/30 p-4">
                {[4, 8, 12, 16, 24, 32].map((s) => (
                  <div key={s} className="text-center">
                    <div className="mx-auto rounded-sm bg-primary" style={{ width: s, height: s }} />
                    <p className="mt-2 font-mono text-[10px] font-medium">{s}px</p>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Radius</p>
              <div className="flex gap-3">
                {[
                  { r: 6, label: "sm" },
                  { r: 8, label: "md" },
                  { r: 12, label: "lg" },
                  { r: 9999, label: "full" },
                ].map((x) => (
                  <div key={x.label} className="flex-1 text-center">
                    <div className="mx-auto h-12 w-full border bg-card shadow-sm" style={{ borderRadius: x.r === 9999 ? 9999 : x.r }} />
                    <p className="mt-2 font-mono text-[10px] font-medium">{x.label} • {x.r === 9999 ? "9999" : x.r}px</p>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Elevation</p>
              <div className="flex gap-3">
                <div className="flex h-12 flex-1 items-center justify-center rounded-xl border bg-card text-xs font-medium shadow-sm">sm — cards</div>
                <div className="flex h-12 flex-1 items-center justify-center rounded-xl border bg-card text-xs font-medium shadow-md">md — popovers</div>
                <div className="flex h-12 flex-1 items-center justify-center rounded-xl border bg-card text-xs font-medium shadow-lg">lg — dialogs</div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <Card
        title="CSS Variables — Complete Token Reference"
        description="All tokens in --iw-* namespace. shadcn aliases (--background, --primary, etc.) map to these."
        action={
          <span className="rounded-full border bg-muted px-2.5 py-1 text-[11px] font-medium">13 tokens</span>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b text-left text-muted-foreground">
                <th className="pb-2.5 font-medium">Token</th>
                <th className="pb-2.5 font-medium">Light</th>
                <th className="pb-2.5 font-medium">Dark</th>
                <th className="pb-2.5 font-medium">Role</th>
              </tr>
            </thead>
            <tbody className="font-mono text-[11px]">
              {[
                ["--iw-bg-primary", "#F3F6F9", "#0F1115", "App background"],
                ["--iw-bg-card", "#FFFFFF", "#161A22", "Cards, panels"],
                ["--iw-border", "#E8E8E9", "#262B35", "Default border"],
                ["--iw-text-primary", "#032D60", "#E6E8EC", "Primary text"],
                ["--iw-primary", "#0176D3", "#3B82F6", "Primary action"],
                ["--iw-success", "#0D9488", "#2DD4BF", "Success / healthy"],
                ["--iw-warning", "#F97316", "#FB923C", "Warning / pending"],
                ["--iw-danger", "#DC2626", "#F87171", "Danger / denied"],
                ["--iw-info", "#2563EB", "#60A5FA", "Informational"],
                ["--iw-ring", "#1E7CE8", "#3B82F6", "Focus ring"],
                ["--iw-radius", "8px", "8px", "Default radius"],
                ["--iw-font-sans", "Atkinson Hyperlegible", "—", "Body font"],
                ["--iw-font-mono", "IBM Plex Mono", "—", "Data font"],
              ].map(([token, light, dark, role]) => (
                <tr key={token} className="border-b border-border/50 last:border-0">
                  <td className="py-2 font-semibold">{token}</td>
                  <td className="py-2">{light}</td>
                  <td className="py-2">{dark}</td>
                  <td className="py-2 font-sans text-muted-foreground">{role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ─── Core ───────────────────────────────────────────────────────────────────

function CoreSection() {
  return (
    <div className="space-y-8">
      <SectionHeader
        icon={Layers3}
        title="Core"
        description="Ordinary interactive primitives. No domain semantics. Every app composes from the same buttons, inputs, and dialogs — never its own."
        badge="40+ primitives"
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Button" description="Variants: default, destructive, outline, secondary, ghost, link. Sizes: default, sm, lg, icon.">
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <button className="inline-flex h-9 items-center justify-center rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors">Default</button>
              <button className="inline-flex h-9 items-center justify-center rounded-full bg-destructive px-4 text-sm font-medium text-white shadow-sm hover:bg-destructive/90 transition-colors">Destructive</button>
              <button className="inline-flex h-9 items-center justify-center rounded-full border bg-background px-4 text-sm font-medium shadow-sm hover:bg-accent transition-colors">Outline</button>
              <button className="inline-flex h-9 items-center justify-center rounded-full bg-secondary px-4 text-sm font-medium text-secondary-foreground hover:bg-secondary/80 transition-colors">Secondary</button>
              <button className="inline-flex h-9 items-center justify-center rounded-full px-4 text-sm font-medium hover:bg-accent transition-colors">Ghost</button>
              <button className="inline-flex h-9 items-center justify-center rounded-full px-4 text-sm font-medium text-primary underline-offset-4 hover:underline">Link</button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button className="inline-flex h-8 items-center gap-1.5 rounded-full bg-primary px-3 text-xs font-medium text-primary-foreground shadow-sm"><Star className="h-3.5 w-3.5" /> Small</button>
              <button className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground shadow-sm">Large <ArrowRight className="h-4 w-4" /></button>
              <button className="inline-flex h-9 w-9 items-center justify-center rounded-full border bg-background shadow-sm"><Settings className="h-4 w-4" /></button>
              <button className="inline-flex h-9 items-center gap-2 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground opacity-50" disabled>Disabled</button>
            </div>
          </div>
        </Card>

        <Card title="Badge & Status" description="Tone-based badges. Semantic states: success / warning / danger / info / neutral / primary.">
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-success/20 bg-success/10 px-2.5 py-1 text-xs font-medium text-success"><span className="h-2 w-2 rounded-full bg-success" /> Healthy</span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-warning/20 bg-warning/10 px-2.5 py-1 text-xs font-medium text-warning"><span className="h-2 w-2 rounded-full bg-warning" /> Degraded</span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-destructive/20 bg-destructive/10 px-2.5 py-1 text-xs font-medium text-destructive"><span className="h-2 w-2 rounded-full bg-destructive" /> Blocked</span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-info/20 bg-info/10 px-2.5 py-1 text-xs font-medium text-info"><span className="h-2 w-2 rounded-full bg-info" /> In review</span>
              <span className="inline-flex items-center gap-1.5 rounded-full border bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground"><span className="h-2 w-2 rounded-full bg-muted-foreground" /> Draft</span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary"><span className="h-2 w-2 rounded-full bg-primary" /> Approved</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center rounded-full border border-transparent bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground">Default</span>
              <span className="inline-flex items-center rounded-full border border-transparent bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground">Secondary</span>
              <span className="inline-flex items-center rounded-full border bg-background px-2.5 py-1 text-xs font-medium shadow-sm">Outline</span>
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 border border-emerald-200">Success</span>
              <span className="inline-flex items-center rounded-full bg-orange-50 px-2.5 py-1 text-xs font-medium text-orange-700 border border-orange-200">Warning</span>
              <span className="inline-flex items-center rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 border border-red-200">Error</span>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Input & Form" description="Text inputs, textarea, select, checkbox, switch, tabs.">
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-medium">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input placeholder="you@company.com" className="flex h-9 w-full rounded-full border border-input bg-transparent pl-9 pr-3 text-sm placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20 focus-visible:outline-none" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium">Message</label>
              <textarea placeholder="Describe the issue..." rows={3} className="flex w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20 focus-visible:outline-none" />
            </div>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" defaultChecked className="h-4 w-4 rounded border-input accent-primary" /> Remember me</label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 rounded border-input" /> Subscribe</label>
            </div>
            <div className="flex items-center justify-between rounded-xl border bg-muted/30 p-3">
              <div>
                <p className="text-sm font-medium">Notifications</p>
                <p className="text-xs text-muted-foreground">Receive email updates</p>
              </div>
              <div className="h-5 w-9 rounded-full bg-primary p-0.5"><div className="h-4 w-4 rounded-full bg-white translate-x-4 shadow-sm" /></div>
            </div>
          </div>
        </Card>

        <Card title="Card, Dialog & Sheet" description="Layered surfaces with consistent elevation.">
          <div className="space-y-4">
            <div className="rounded-xl border bg-card p-4 shadow-sm">
              <h4 className="text-sm font-semibold">Card Title</h4>
              <p className="mt-1 text-xs text-muted-foreground">Card description with supporting text.</p>
              <div className="mt-3 flex gap-2">
                <button className="rounded-full bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground shadow-sm">Action</button>
                <button className="rounded-full border px-3 py-1.5 text-xs font-medium">Cancel</button>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="flex-1 rounded-xl border bg-card px-3 py-2.5 text-xs font-medium shadow-sm hover:bg-accent/50 transition-colors">Dialog trigger</button>
              <button className="flex-1 rounded-xl border bg-card px-3 py-2.5 text-xs font-medium shadow-sm hover:bg-accent/50 transition-colors">Sheet trigger</button>
              <button className="flex-1 rounded-xl border bg-card px-3 py-2.5 text-xs font-medium shadow-sm hover:bg-accent/50 transition-colors">Popover</button>
            </div>
            <div className="flex items-center gap-2 rounded-full border bg-muted/50 px-3 py-2">
              <div className="h-2 flex-1 rounded-full bg-muted"><div className="h-2 w-2/3 rounded-full bg-primary" /></div>
              <span className="font-mono text-xs font-medium text-muted-foreground">67%</span>
            </div>
          </div>
        </Card>
      </div>

      <Card title="Table & Command Bar" description="Data tables with consistent row height (48px) and command palette.">
        <div className="space-y-4">
          <div className="overflow-hidden rounded-xl border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50 text-left text-xs text-muted-foreground">
                  <th className="px-3 py-2.5 font-medium">Name</th>
                  <th className="px-3 py-2.5 font-medium">Status</th>
                  <th className="px-3 py-2.5 font-medium">Owner</th>
                  <th className="px-3 py-2.5 font-medium">Updated</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { name: "Acme Corp", status: "Healthy", tone: "success", owner: "Sarah Chen", updated: "2h ago" },
                  { name: "Globex Inc", status: "Degraded", tone: "warning", owner: "Alex Kim", updated: "5h ago" },
                  { name: "Initech LLC", status: "Blocked", tone: "danger", owner: "Jordan Lee", updated: "1d ago" },
                ].map((row) => (
                  <tr key={row.name} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="px-3 py-3 font-medium">{row.name}</td>
                    <td className="px-3 py-3"><span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${row.tone === "success" ? "border-success/20 bg-success/10 text-success" : row.tone === "warning" ? "border-warning/20 bg-warning/10 text-warning" : "border-destructive/20 bg-destructive/10 text-destructive"}`}>{row.status}</span></td>
                    <td className="px-3 py-3 text-muted-foreground">{row.owner}</td>
                    <td className="px-3 py-3 font-mono text-xs text-muted-foreground">{row.updated}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center gap-2 rounded-full border bg-card px-4 py-2.5 shadow-sm">
            <Search className="h-4 w-4 text-muted-foreground" />
            <span className="flex-1 text-sm text-muted-foreground">Search commands, entities, work...</span>
            <span className="rounded-full border bg-muted px-2 py-0.5 font-mono text-[10px] font-medium">⌘K</span>
          </div>
        </div>
      </Card>

      <Card title="Tabs, Select & More" description="Navigation and selection primitives.">
        <div className="space-y-4">
          <div className="flex gap-1 rounded-full bg-muted p-1">
            {["Overview", "Activity", "Settings"].map((t, i) => (
              <button key={t} className={`flex-1 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${i === 0 ? "bg-card shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>{t}</button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center justify-between rounded-full border bg-card px-3 py-2 text-sm shadow-sm">
              <span>Select option</span>
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="flex items-center gap-2 rounded-full border bg-card px-3 py-2 shadow-sm">
              <div className="h-6 w-6 rounded-full bg-muted" />
              <span className="text-sm font-medium">Alex Morgan</span>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

// ─── Spine ──────────────────────────────────────────────────────────────────

function SpineSection() {
  return (
    <div className="space-y-8">
      <SectionHeader
        icon={Database}
        title="Spine"
        description="Business Context as UI primitives. Fields, relationships, events, work and evidence — so any surface renders the same context the same way. Entity → Context → Work."
        badge="business context"
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="EntityCard & EntityHeader" description="A business entity with identity, type, health and owner.">
          <div className="space-y-3">
            <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
              <div className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold">Acme Corporation</h3>
                      <span className="rounded-full border bg-muted px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Account</span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-success/20 bg-success/10 px-2 py-0.5 text-xs font-medium text-success"><span className="h-1.5 w-1.5 rounded-full bg-success" /> Healthy</span>
                    </div>
                    <p className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                      <span>ARR $1.2M</span>
                      <span>•</span>
                      <span>Owner: Sarah Chen</span>
                    </p>
                  </div>
                  <button className="rounded-full bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground shadow-sm">View</button>
                </div>
              </div>
              <div className="border-t bg-muted/20 px-4 py-3">
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Context</p>
                <div className="space-y-2">
                  <div className="flex items-baseline justify-between gap-4"><span className="text-xs text-muted-foreground">Stage</span><span className="text-sm font-medium">Negotiation</span></div>
                  <div className="flex items-baseline justify-between gap-4"><span className="text-xs text-muted-foreground">Close date</span><span className="font-mono text-xs font-medium">2026-03-15</span></div>
                </div>
              </div>
              <div className="border-t px-4 py-3">
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Work</p>
                <div className="flex items-center justify-between rounded-full border bg-card px-3 py-2 shadow-sm">
                  <span className="text-sm font-medium">Prepare renewal proposal</span>
                  <span className="rounded-full border border-info/20 bg-info/10 px-2 py-0.5 text-xs font-medium text-info">In progress</span>
                </div>
              </div>
            </div>
          </div>
        </Card>

        <Card title="Field & FieldGroup" description="Labeled factual fields. Mono for data, regular for labels.">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl border bg-muted/20 p-3">
                <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">ARR</p>
                <p className="mt-1 text-sm font-semibold">$1.2M</p>
              </div>
              <div className="rounded-xl border bg-muted/20 p-3">
                <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Employees</p>
                <p className="mt-1 text-sm font-semibold">342</p>
              </div>
              <div className="rounded-xl border bg-muted/20 p-3">
                <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Account ID</p>
                <p className="mt-1 font-mono text-xs font-medium">acc_8f3k2m9p</p>
              </div>
              <div className="rounded-xl border bg-muted/20 p-3">
                <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Health</p>
                <p className="mt-1"><span className="inline-flex items-center gap-1 rounded-full border border-success/20 bg-success/10 px-2 py-0.5 text-xs font-medium text-success">Excellent</span></p>
              </div>
            </div>
            <div className="rounded-full border bg-muted/30 px-3 py-2 text-center">
              <p className="font-mono text-xs text-muted-foreground">FieldGroup columns={1|2|3} — responsive grid</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="KPI & KPIGrid" description="Named measurements with value, delta, target. Tone indicates health.">
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "NRR", value: "112%", delta: "+3.2%", tone: "success", target: "110%" },
              { label: "Churn", value: "4.2%", delta: "+0.8%", tone: "danger", target: "<5%" },
              { label: "CSAT", value: "4.6", delta: "+0.2", tone: "success", target: "4.5" },
              { label: "TTR", value: "18h", delta: "-2h", tone: "success", target: "<24h" },
            ].map((kpi) => (
              <div key={kpi.label} className="rounded-xl border bg-card px-4 py-3 shadow-sm">
                <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"><span className={`h-2 w-2 rounded-full ${kpi.tone === "success" ? "bg-success" : "bg-destructive"}`} /> {kpi.label}</p>
                <div className="mt-1.5 flex items-baseline gap-2">
                  <span className="text-xl font-semibold tracking-tight">{kpi.value}</span>
                  <span className={`rounded-full px-1.5 py-0.5 font-mono text-xs font-medium ${kpi.tone === "success" ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"}`}>{kpi.delta}</span>
                </div>
                <p className="mt-1 font-mono text-[11px] text-muted-foreground">target {kpi.target}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Evidence & Event" description="Provenance pointers and dated business events.">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 rounded-full bg-muted px-3 py-2 text-xs text-muted-foreground">
              <BadgeCheck className="h-3.5 w-3.5 text-info" />
              <span className="font-medium text-foreground">Salesforce</span>
              <span className="font-mono text-[11px]">2026-09-26 14:32 UTC</span>
              <span className="rounded-full bg-success/10 px-1.5 py-0.5 font-mono text-[11px] font-medium text-success">94%</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 rounded-full bg-muted px-3 py-2 text-xs text-muted-foreground">
              <BadgeCheck className="h-3.5 w-3.5 text-info" />
              <span className="font-medium text-foreground">HubSpot</span>
              <span className="font-mono text-[11px]">2026-09-25 09:15 UTC</span>
              <span className="rounded-full bg-success/10 px-1.5 py-0.5 font-mono text-[11px] font-medium text-success">88%</span>
            </div>
            <div className="space-y-2 border-t pt-3">
              <div className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className="h-2.5 w-2.5 rounded-full bg-primary shadow-sm" />
                  <div className="w-px flex-1 bg-border" />
                </div>
                <div className="pb-3">
                  <p className="text-sm font-medium">Contract signed</p>
                  <p className="text-xs text-muted-foreground">Acme Corp • $240k ARR • by Sarah Chen</p>
                  <p className="font-mono text-[11px] text-muted-foreground">2026-09-26</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className="h-2.5 w-2.5 rounded-full bg-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm font-medium">Renewal discussion</p>
                  <p className="text-xs text-muted-foreground">QBR scheduled for next week</p>
                  <p className="font-mono text-[11px] text-muted-foreground">2026-09-20</p>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <Card title="Work — Coordination Unit" description="Work is the primary coordination primitive. Allocation (human/twin/agent/system) is explicit.">
        <div className="space-y-2">
          {[
            { title: "Prepare QBR deck for Acme", state: "In progress", allocation: "Human", due: "Due Mar 15", tone: "info" },
            { title: "Draft renewal proposal", state: "In review", allocation: "Twin", due: "Due Mar 12", tone: "warning" },
            { title: "Sync usage data from Snowflake", state: "Blocked", allocation: "System", due: "Overdue", tone: "danger" },
            { title: "Send follow-up to champion", state: "Done", allocation: "Human + AI", due: "Completed", tone: "success" },
          ].map((w) => (
            <div key={w.title} className="flex flex-wrap items-center justify-between gap-2 rounded-full border bg-card px-4 py-2.5 shadow-sm">
              <span className="text-sm font-medium">{w.title}</span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] text-muted-foreground">{w.due}</span>
                <span className="rounded-full border bg-muted px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">{w.allocation}</span>
                <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${w.tone === "info" ? "border-info/20 bg-info/10 text-info" : w.tone === "warning" ? "border-warning/20 bg-warning/10 text-warning" : w.tone === "danger" ? "border-destructive/20 bg-destructive/10 text-destructive" : "border-success/20 bg-success/10 text-success"}`}>{w.state}</span>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ─── Twin ───────────────────────────────────────────────────────────────────

function TwinSection() {
  return (
    <div className="space-y-8">
      <SectionHeader
        icon={Sparkles}
        title="Twin"
        description="Contextual cognitive grammar — never a panel, sidebar, or column. Twin appears in context through exactly five grammar elements. No floating chatbot. No persistent assistant column."
        badge="cognitive grammar"
      />

      <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">Twin Law</p>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          Twin output is always <span className="font-medium text-foreground">attributed</span> (Twin mark) and{" "}
          <span className="font-medium text-foreground">bounded</span> (visible context assembly). Proposal is not authority — acceptance routes through Governance. Every executed action traces to a receipt.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="TwinInvocation & TwinMark" description="The only entry points — 'Ask your Twin' / 'Assign your Twin' controls.">
          <div className="space-y-3">
            <button className="flex w-full items-center gap-3 rounded-xl border bg-card px-4 py-3 text-left shadow-sm hover:bg-accent/50 transition-colors">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm">
                <Sparkles className="h-4 w-4" />
              </span>
              <div className="flex-1">
                <p className="text-sm font-medium">Ask your Twin</p>
                <p className="text-xs text-muted-foreground">Get a recommendation for this account</p>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
            </button>
            <button className="flex w-full items-center gap-3 rounded-xl border bg-card px-4 py-3 text-left shadow-sm hover:bg-accent/50 transition-colors">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-info text-white shadow-sm">
                <Zap className="h-4 w-4" />
              </span>
              <div className="flex-1">
                <p className="text-sm font-medium">Assign to Twin</p>
                <p className="text-xs text-muted-foreground">Let Twin draft the renewal proposal</p>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
            </button>
            <div className="flex items-center gap-2 rounded-full border bg-muted/50 px-3 py-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">T</span>
              <span className="text-xs font-medium">Twin</span>
              <span className="text-xs text-muted-foreground">— attribution mark, always visible</span>
            </div>
          </div>
        </Card>

        <Card title="TwinContextAssembly" description="What the Twin looked at — bounded, inspectable. 'Based on…' with sources.">
          <div className="rounded-xl border bg-muted/20 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Based on</p>
            <div className="mt-3 space-y-2">
              <div className="flex items-center gap-2 rounded-full border bg-card px-3 py-2 text-xs shadow-sm">
                <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="font-medium">Acme Corp — Account record</span>
                <span className="ml-auto font-mono text-[11px] text-muted-foreground">Salesforce • 94%</span>
              </div>
              <div className="flex items-center gap-2 rounded-full border bg-card px-3 py-2 text-xs shadow-sm">
                <TrendingUp className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="font-medium">NRR 112% • Churn 4.2%</span>
                <span className="ml-auto font-mono text-[11px] text-muted-foreground">Spine • live</span>
              </div>
              <div className="flex items-center gap-2 rounded-full border bg-card px-3 py-2 text-xs shadow-sm">
                <MessageSquare className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="font-medium">Last QBR notes — 2026-09-20</span>
                <span className="ml-auto font-mono text-[11px] text-muted-foreground">Notion • 88%</span>
              </div>
            </div>
            <p className="mt-3 text-center font-mono text-[11px] text-muted-foreground">3 sources • Expand to inspect</p>
          </div>
        </Card>
      </div>

      <Card title="TwinProposalCard" description="Recommendation with rationale and proposed work. States: proposed / accepted / dismissed.">
        <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
          <div className="flex items-center gap-2 border-b bg-muted/20 px-4 py-2.5">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">T</span>
            <span className="text-xs font-semibold">Twin proposes</span>
            <span className="ml-auto rounded-full border border-warning/20 bg-warning/10 px-2 py-0.5 text-xs font-medium text-warning">Proposed</span>
          </div>
          <div className="p-4">
            <h4 className="text-sm font-semibold">Schedule QBR for Acme Corp — risk of churn</h4>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              NRR dropped 3.2% this quarter. Last engagement was 18 days ago. Champion has not responded to last 2 emails. Proposing QBR to re-engage and surface expansion opportunity.
            </p>
            <div className="mt-3 rounded-xl border bg-muted/30 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Proposed work</p>
              <p className="mt-1 text-sm font-medium">Prepare QBR deck — Acme Corp</p>
              <p className="text-xs text-muted-foreground">Due Mar 15 • Allocated to Human (Sarah Chen)</p>
            </div>
            <div className="mt-3 flex gap-2">
              <button className="flex-1 rounded-full bg-primary px-3 py-2 text-xs font-medium text-primary-foreground shadow-sm">Accept</button>
              <button className="flex-1 rounded-full border bg-card px-3 py-2 text-xs font-medium">Dismiss</button>
              <button className="rounded-full border bg-card px-3 py-2 text-xs font-medium">Modify</button>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="TwinApprovalCard" description="Consequential action awaiting governed approval. States: awaiting / approved / rejected.">
          <div className="rounded-xl border border-warning/20 bg-warning/5 p-4">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-warning" />
              <span className="text-xs font-semibold uppercase tracking-wider text-warning">Approval required</span>
              <span className="ml-auto rounded-full bg-warning/10 px-2 py-0.5 text-xs font-medium text-warning">Awaiting</span>
            </div>
            <p className="mt-2 text-sm font-medium">Send renewal proposal to Acme Corp</p>
            <p className="mt-1 text-xs text-muted-foreground">Value: $240k ARR • Requires: Account Owner approval</p>
            <div className="mt-3 flex gap-2">
              <button className="flex-1 rounded-full bg-success px-3 py-1.5 text-xs font-medium text-white shadow-sm">Approve</button>
              <button className="flex-1 rounded-full border bg-card px-3 py-1.5 text-xs font-medium">Deny</button>
            </div>
          </div>
        </Card>

        <Card title="TwinVerificationReceipt" description="Execution result with verification + reconciliation. States: executed / verified / reconciled / failed.">
          <div className="rounded-xl border border-success/20 bg-success/5 p-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-success" />
              <span className="text-xs font-semibold uppercase tracking-wider text-success">Verified</span>
              <span className="ml-auto font-mono text-[11px] text-muted-foreground">rcp_2026_09_26_001</span>
            </div>
            <p className="mt-2 text-sm font-medium">Proposal sent to Acme Corp</p>
            <p className="mt-1 font-mono text-xs text-muted-foreground">Executed 2026-09-26 14:32 UTC • Verified via Salesforce</p>
            <div className="mt-3 flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-success" />
              <span className="text-xs font-medium text-success">Reconciled</span>
              <span className="text-xs text-muted-foreground">— Salesforce opportunity updated</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

// ─── Platform ───────────────────────────────────────────────────────────────

function PlatformSection() {
  return (
    <div className="space-y-8">
      <SectionHeader
        icon={Shield}
        title="Platform"
        description="Governance surfaces — connector, capability, grant, lifecycle and matrix states; banners; empty states; page headers; One Access shell."
        badge="governance"
      />

      <Card title="Badges — Semantic State System" description="Every badge tone maps to a governance meaning. Never decorative.">
        <div className="space-y-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">PlatformBadge tones</p>
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full border border-success/20 bg-success/10 px-3 py-1 text-xs font-medium text-success">Healthy</span>
              <span className="rounded-full border border-warning/20 bg-warning/10 px-3 py-1 text-xs font-medium text-warning">Degraded</span>
              <span className="rounded-full border border-destructive/20 bg-destructive/10 px-3 py-1 text-xs font-medium text-destructive">Blocked</span>
              <span className="rounded-full border border-info/20 bg-info/10 px-3 py-1 text-xs font-medium text-info">In review</span>
              <span className="rounded-full border bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">Draft</span>
              <span className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">Approved</span>
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Lifecycle</p>
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium">Not started</span>
              <span className="rounded-full bg-info/10 px-3 py-1 text-xs font-medium text-info border border-info/20">In progress</span>
              <span className="rounded-full bg-warning/10 px-3 py-1 text-xs font-medium text-warning border border-warning/20">Needs review</span>
              <span className="rounded-full bg-success/10 px-3 py-1 text-xs font-medium text-success border border-success/20">Verified</span>
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Grant & Matrix</p>
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full border border-success/20 bg-success/10 px-3 py-1 text-xs font-medium text-success">Granted</span>
              <span className="rounded-full border border-warning/20 bg-warning/10 px-3 py-1 text-xs font-medium text-warning">Pending</span>
              <span className="rounded-full border border-destructive/20 bg-destructive/10 px-3 py-1 text-xs font-medium text-destructive">Denied</span>
              <span className="rounded-full bg-success px-3 py-1 text-xs font-medium text-white">● Active</span>
              <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">○ Inactive</span>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Banner" description="Feedback banners — info / success / warning / destructive / policy.">
          <div className="space-y-2">
            <div className="flex items-center gap-2 rounded-xl border border-info/20 bg-info/10 px-3 py-2.5 text-xs">
              <Info className="h-4 w-4 text-info" />
              <span className="font-medium text-info">Info:</span>
              <span className="text-muted-foreground">Connector sync completed successfully.</span>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-success/20 bg-success/10 px-3 py-2.5 text-xs">
              <CheckCircle2 className="h-4 w-4 text-success" />
              <span className="font-medium text-success">Success:</span>
              <span className="text-muted-foreground">All verifications passed.</span>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-warning/20 bg-warning/10 px-3 py-2.5 text-xs">
              <AlertTriangle className="h-4 w-4 text-warning" />
              <span className="font-medium text-warning">Warning:</span>
              <span className="text-muted-foreground">3 connectors need attention.</span>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-destructive/20 bg-destructive/10 px-3 py-2.5 text-xs">
              <Shield className="h-4 w-4 text-destructive" />
              <span className="font-medium text-destructive">Policy:</span>
              <span className="text-muted-foreground">Action requires approval.</span>
            </div>
          </div>
        </Card>

        <Card title="Panel & EmptyState" description="Section panels and empty states with actions.">
          <div className="space-y-3">
            <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
              <div className="flex items-center justify-between border-b bg-muted/20 px-4 py-2.5">
                <span className="text-xs font-semibold">Connected Sources</span>
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">3 active</span>
              </div>
              <div className="p-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 rounded-full border bg-card px-3 py-2 text-xs shadow-sm">
                    <Boxes className="h-3.5 w-3.5 text-muted-foreground" /> Salesforce <span className="ml-auto h-2 w-2 rounded-full bg-success" />
                  </div>
                  <div className="flex items-center gap-2 rounded-full border bg-card px-3 py-2 text-xs shadow-sm">
                    <Database className="h-3.5 w-3.5 text-muted-foreground" /> Snowflake <span className="ml-auto h-2 w-2 rounded-full bg-success" />
                  </div>
                </div>
              </div>
            </div>
            <div className="rounded-xl border border-dashed bg-muted/20 p-6 text-center">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                <Search className="h-5 w-5 text-muted-foreground" />
              </div>
              <p className="mt-3 text-sm font-medium">No results found</p>
              <p className="text-xs text-muted-foreground">Try adjusting your filters or search.</p>
              <button className="mt-3 rounded-full border bg-card px-3 py-1.5 text-xs font-medium shadow-sm">Clear filters</button>
            </div>
          </div>
        </Card>
      </div>

      <Card title="One Access Shell" description="Cross-app header with tenant, environment, and grant status.">
        <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
          <div className="flex items-center gap-3 border-b bg-muted/20 px-4 py-3">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
              <Hexagon className="h-3.5 w-3.5" />
            </div>
            <span className="text-sm font-semibold">SpineWorkspace</span>
            <span className="rounded-full border bg-card px-2 py-0.5 text-[11px] font-medium">Acme Corp</span>
            <span className="rounded-full bg-success/10 px-2 py-0.5 text-[11px] font-medium text-success border border-success/20">Granted</span>
            <span className="ml-auto flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-success" /> Production
            </span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2.5 text-xs">
            <span className="font-medium">Workbench</span>
            <span className="text-muted-foreground">/</span>
            <span className="text-muted-foreground">Accounts</span>
            <span className="text-muted-foreground">/</span>
            <span className="font-medium">Acme Corporation</span>
          </div>
        </div>
      </Card>
    </div>
  );
}

// ─── Patterns ───────────────────────────────────────────────────────────────

function PatternsSection() {
  return (
    <div className="space-y-8">
      <SectionHeader
        icon={Workflow}
        title="Patterns"
        description="How the layers compose into product surfaces. Surfaces select density and compose from the same layers — never their own tokens or buttons."
        badge="composition"
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Surfaces & Density" description="Each surface picks a density and composes from shared layers.">
          <div className="space-y-3">
            {[
              { name: "Workbench", app: "apps/web", density: "Comfortable", desc: "Primary workspace — accounts, work, KPIs" },
              { name: "Marketing", app: "apps/marketing", density: "Comfortable", desc: "Public site — 13 solution doors" },
              { name: "Platform Console", app: "apps/platform-console", density: "Compact", desc: "Admin — connectors, grants, matrix" },
              { name: "One Access", app: "apps/auth", density: "Compact", desc: "Auth — tenant, environment, grants" },
            ].map((s) => (
              <div key={s.name} className="flex items-center justify-between rounded-xl border bg-card px-4 py-3 shadow-sm">
                <div>
                  <p className="text-sm font-medium">{s.name}</p>
                  <p className="font-mono text-[11px] text-muted-foreground">{s.app} • {s.desc}</p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${s.density === "Comfortable" ? "bg-primary/10 text-primary border border-primary/20" : "bg-muted text-muted-foreground border"}`}>{s.density}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card title="App Shell" description="Workbench shell — sidebar + header + main. Consistent across all authenticated surfaces.">
          <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
            <div className="flex h-8 items-center gap-2 border-b bg-muted/30 px-3">
              <div className="h-3 w-3 rounded-full bg-destructive/60" />
              <div className="h-3 w-3 rounded-full bg-warning/60" />
              <div className="h-3 w-3 rounded-full bg-success/60" />
              <span className="ml-2 font-mono text-[11px] text-muted-foreground">spineworkspace.com/workbench</span>
            </div>
            <div className="flex">
              <div className="w-28 border-r bg-muted/20 p-2">
                <div className="space-y-1">
                  <div className="rounded-full bg-primary px-2 py-1 text-[11px] font-medium text-primary-foreground">Accounts</div>
                  <div className="rounded-full px-2 py-1 text-[11px] text-muted-foreground">Work</div>
                  <div className="rounded-full px-2 py-1 text-[11px] text-muted-foreground">KPIs</div>
                  <div className="rounded-full px-2 py-1 text-[11px] text-muted-foreground">Settings</div>
                </div>
              </div>
              <div className="flex-1 p-3">
                <div className="rounded-xl border bg-card p-3 shadow-sm">
                  <p className="text-xs font-semibold">Acme Corporation</p>
                  <p className="text-[11px] text-muted-foreground">Account • Healthy • $1.2M ARR</p>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  <div className="rounded-xl border bg-muted/30 p-2 text-center"><p className="text-[10px] text-muted-foreground">NRR</p><p className="text-xs font-semibold">112%</p></div>
                  <div className="rounded-xl border bg-muted/30 p-2 text-center"><p className="text-[10px] text-muted-foreground">CSAT</p><p className="text-xs font-semibold">4.6</p></div>
                  <div className="rounded-xl border bg-muted/30 p-2 text-center"><p className="text-[10px] text-muted-foreground">Churn</p><p className="text-xs font-semibold">4.2%</p></div>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <Card title="Acceptance Rules" description="Enforced in review. Violations block merge.">
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            { rule: "No hex literals in app components", detail: "Tokens only — --iw-* variables" },
            { rule: "No new UI package", detail: "Extensions go into @spineworkspace/design-system" },
            { rule: "Twin Law — no persistent panel", detail: "Twin appears only in context via 5 grammar elements" },
            { rule: "No layer names in UI copy", detail: "No L1/L2/… in routes or component names" },
            { rule: "Governance via approval grammar", detail: "Never plain buttons for consequential actions" },
            { rule: "Every Twin action has a receipt", detail: "executed → verified → reconciled" },
          ].map((r) => (
            <div key={r.rule} className="flex gap-3 rounded-xl border bg-card px-4 py-3 shadow-sm">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
              <div>
                <p className="text-xs font-semibold">{r.rule}</p>
                <p className="text-xs text-muted-foreground">{r.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card title="Package Topology" description="Single package. Two deprecated packages merged here.">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b text-left text-muted-foreground">
                <th className="pb-2.5 font-medium">Package</th>
                <th className="pb-2.5 font-medium">Status</th>
                <th className="pb-2.5 font-medium">Import</th>
              </tr>
            </thead>
            <tbody className="font-mono text-[11px]">
              <tr className="border-b border-border/50">
                <td className="py-2.5 font-semibold">@spineworkspace/design-system</td>
                <td className="py-2.5"><span className="rounded-full bg-success/10 px-2 py-0.5 text-success border border-success/20">Active</span></td>
                <td className="py-2.5">packages/design-system</td>
              </tr>
              <tr className="border-b border-border/50">
                <td className="py-2.5">@spineworkspace/ui</td>
                <td className="py-2.5"><span className="rounded-full bg-muted px-2 py-0.5 text-muted-foreground border">Deprecated</span></td>
                <td className="py-2.5 text-muted-foreground">Merged here</td>
              </tr>
              <tr>
                <td className="py-2.5">@spineworkspace/one-access-ui</td>
                <td className="py-2.5"><span className="rounded-full bg-muted px-2 py-0.5 text-muted-foreground border">Deprecated</span></td>
                <td className="py-2.5 text-muted-foreground">Platform moved here</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="mt-4 rounded-xl bg-muted/30 p-4">
          <p className="font-mono text-xs font-medium">Usage</p>
          <pre className="mt-2 overflow-x-auto rounded-xl bg-card border p-3 font-mono text-xs leading-5">
{`// 1. Import tokens (once, in globals.css)
@import "@spineworkspace/design-system/styles.css";

// 2. Import components
import { Button, Card, KPI, TwinProposalCard } from "@spineworkspace/design-system";

// 3. Use tokens — never hard-code hex
<div className="bg-card text-card-foreground border border-border">
  <Button variant="default">Save</Button>
</div>`}
          </pre>
        </div>
      </Card>
    </div>
  );
}
