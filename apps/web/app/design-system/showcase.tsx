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
        <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
          <div className="mx-auto flex h-14 max-w-[1400px] items-center gap-4 px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Palette className="h-4 w-4" />
              </div>
              <div>
                <h1 className="text-sm font-semibold tracking-tight">SpineWorkspace</h1>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  Design Language v1
                </p>
              </div>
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
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    activeTab === tab.id
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>

            <div className="ml-auto flex items-center gap-2">
              <span className="hidden text-xs text-muted-foreground sm:inline">
                One visual system. Multiple surfaces.
              </span>
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium hover:bg-accent"
              >
                {darkMode ? "Light" : "Dark"}
              </button>
              <a
                href="https://github.com/SpineInnovTech/spineworkspace-live"
                className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90"
              >
                GitHub
              </a>
            </div>
          </div>
        </header>

        {/* Mobile nav */}
        <div className="border-b border-border bg-muted/30 px-6 py-2 md:hidden">
          <div className="flex gap-1 overflow-x-auto">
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
                className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-medium ${
                  activeTab === tab.id
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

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
}: {
  title: string;
  description: string;
  badge?: string;
}) {
  return (
    <div className="mb-8">
      <div className="flex items-center gap-3">
        <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
        {badge && (
          <span className="rounded-full border border-primary/20 bg-primary/10 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-primary">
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
}: {
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-lg border bg-card shadow-sm ${className || ""}`}>
      {(title || description) && (
        <div className="border-b border-border px-4 py-3">
          {title && <h3 className="text-sm font-semibold">{title}</h3>}
          {description && <p className="mt-1 text-xs text-muted-foreground">{description}</p>}
        </div>
      )}
      <div className="p-4">{children}</div>
    </div>
  );
}

// ─── Foundation ──────────────────────────────────────────────────────────────

function FoundationSection() {
  return (
    <div className="space-y-8">
      <SectionHeader
        title="Foundation"
        description="Tokens are the single source of truth. Every color, space, radius, and type scale is a CSS variable in --iw-* namespace. No hex literals in components — tokens only."
        badge="tokens.css"
      />

      {/* Color palette */}
      <Card title="Color — Salesforce blue on white" description="Light-first, full dark mode. Semantic colors carry meaning everywhere.">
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
                  <div
                    className="h-16 rounded-lg border"
                    style={{ background: c.value }}
                  />
                  <div>
                    <p className="font-mono text-[11px] font-medium">{c.name}</p>
                    <p className="text-xs text-muted-foreground">{c.desc} • {c.value}</p>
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
                  <div className="h-16 rounded-lg" style={{ background: c.value }} />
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
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Text
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                { name: "Primary", value: "#032D60", var: "--iw-text-primary", sample: "Headings, primary content" },
                { name: "Secondary", value: "#425466", var: "--iw-text-secondary", sample: "Body text, descriptions" },
                { name: "Muted", value: "#53657C", var: "--iw-text-muted", sample: "Metadata, timestamps" },
              ].map((c) => (
                <div key={c.name} className="flex items-center gap-3 rounded-lg border bg-card p-3">
                  <div className="h-10 w-10 shrink-0 rounded-md border" style={{ background: c.value }} />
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
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Sans — Inter</p>
              <p className="mt-1 text-2xl font-semibold tracking-tight">The quick brown fox jumps</p>
              <p className="text-sm text-muted-foreground">12 / 13 / 14 (body) / 16 / 20 / 24 px • Body, UI, navigation</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Display — Fraunces</p>
              <p className="mt-1 font-serif text-2xl font-semibold">The quick brown fox jumps</p>
              <p className="text-sm text-muted-foreground">View titles, projection headers, headline numerals</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Mono — IBM Plex Mono</p>
              <p className="mt-1 font-mono text-sm">acc_8f3k2m9p • rcp_2026_09_26_001</p>
              <p className="text-sm text-muted-foreground">IDs, receipts, hashes, timestamps — always mono</p>
            </div>
          </div>
        </Card>

        <Card title="Spacing, Radius & Elevation" description="4px base grid. Layered surfaces, not glass.">
          <div className="space-y-4">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Spacing — 4px grid</p>
              <div className="flex items-end gap-2">
                {[4, 8, 12, 16, 24, 32].map((s) => (
                  <div key={s} className="text-center">
                    <div className="mx-auto bg-primary" style={{ width: s, height: s }} />
                    <p className="mt-1 font-mono text-[10px]">{s}px</p>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Radius</p>
              <div className="flex gap-3">
                {[
                  { r: 6, label: "sm" },
                  { r: 8, label: "md" },
                  { r: 12, label: "lg" },
                  { r: 9999, label: "full" },
                ].map((x) => (
                  <div key={x.label} className="text-center">
                    <div className="h-10 w-16 border bg-card" style={{ borderRadius: x.r === 9999 ? 9999 : x.r }} />
                    <p className="mt-1 font-mono text-[10px]">{x.label} • {x.r === 9999 ? "9999" : x.r}px</p>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Elevation</p>
              <div className="flex gap-3">
                <div className="flex h-12 flex-1 items-center justify-center rounded-lg border bg-card text-xs shadow-sm">sm — cards</div>
                <div className="flex h-12 flex-1 items-center justify-center rounded-lg border bg-card text-xs shadow-md">md — popovers</div>
                <div className="flex h-12 flex-1 items-center justify-center rounded-lg border bg-card text-xs shadow-lg">lg — dialogs</div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <Card title="CSS Variables — Complete Token Reference" description="All tokens in --iw-* namespace. shadcn aliases (--background, --primary, etc.) map to these.">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b text-left text-muted-foreground">
                <th className="pb-2 font-medium">Token</th>
                <th className="pb-2 font-medium">Light</th>
                <th className="pb-2 font-medium">Dark</th>
                <th className="pb-2 font-medium">Role</th>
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
                <tr key={token} className="border-b border-border/50">
                  <td className="py-1.5 font-semibold">{token}</td>
                  <td className="py-1.5">{light}</td>
                  <td className="py-1.5">{dark}</td>
                  <td className="py-1.5 font-sans text-muted-foreground">{role}</td>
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
        title="Core"
        description="Ordinary interactive primitives. No domain semantics. Every app composes from the same buttons, inputs, and dialogs — never its own."
        badge="primitives"
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Button" description="Variants: default, destructive, outline, secondary, ghost, link. Sizes: default, sm, lg, icon.">
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <button className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90">Default</button>
              <button className="inline-flex h-9 items-center justify-center rounded-md bg-destructive px-4 text-sm font-medium text-white hover:bg-destructive/90">Destructive</button>
              <button className="inline-flex h-9 items-center justify-center rounded-md border bg-background px-4 text-sm font-medium shadow-xs hover:bg-accent">Outline</button>
              <button className="inline-flex h-9 items-center justify-center rounded-md bg-secondary px-4 text-sm font-medium text-secondary-foreground hover:bg-secondary/80">Secondary</button>
              <button className="inline-flex h-9 items-center justify-center rounded-md px-4 text-sm font-medium hover:bg-accent">Ghost</button>
              <button className="inline-flex h-9 items-center justify-center rounded-md px-4 text-sm font-medium text-primary underline-offset-4 hover:underline">Link</button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button className="inline-flex h-8 items-center gap-1.5 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground"><Star className="h-3.5 w-3.5" /> Small</button>
              <button className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground">Large <ArrowRight className="h-4 w-4" /></button>
              <button className="inline-flex h-9 w-9 items-center justify-center rounded-md border bg-background"><Settings className="h-4 w-4" /></button>
              <button className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground opacity-50" disabled>Disabled</button>
            </div>
          </div>
        </Card>

        <Card title="Badge & Status" description="Tone-based badges. Semantic states: success / warning / danger / info / neutral / primary.">
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-success/40 bg-success/10 px-2 py-0.5 text-xs font-medium text-success"><span className="h-2 w-2 rounded-full bg-success" /> Healthy</span>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-warning/40 bg-warning/10 px-2 py-0.5 text-xs font-medium text-warning"><span className="h-2 w-2 rounded-full bg-warning" /> Degraded</span>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-destructive/40 bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive"><span className="h-2 w-2 rounded-full bg-destructive" /> Blocked</span>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-info/40 bg-info/10 px-2 py-0.5 text-xs font-medium text-info"><span className="h-2 w-2 rounded-full bg-info" /> In review</span>
              <span className="inline-flex items-center gap-1.5 rounded-md border bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground"><span className="h-2 w-2 rounded-full bg-muted-foreground" /> Draft</span>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-primary/40 bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary"><span className="h-2 w-2 rounded-full bg-primary" /> Approved</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center rounded-md border border-transparent bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">Default</span>
              <span className="inline-flex items-center rounded-md border border-transparent bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">Secondary</span>
              <span className="inline-flex items-center rounded-md border bg-background px-2 py-0.5 text-xs font-medium">Outline</span>
              <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 border border-emerald-200">Success</span>
              <span className="inline-flex items-center rounded-md bg-orange-50 px-2 py-0.5 text-xs font-medium text-orange-700 border border-orange-200">Warning</span>
              <span className="inline-flex items-center rounded-md bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700 border border-red-200">Error</span>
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
                <input placeholder="you@company.com" className="flex h-9 w-full rounded-md border border-input bg-transparent pl-9 pr-3 text-sm placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium">Message</label>
              <textarea placeholder="Describe the issue..." rows={3} className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20" />
            </div>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" defaultChecked className="h-4 w-4 rounded border-input" /> Remember me</label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 rounded border-input" /> Subscribe</label>
            </div>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <p className="text-sm font-medium">Notifications</p>
                <p className="text-xs text-muted-foreground">Receive email updates</p>
              </div>
              <div className="h-5 w-9 rounded-full bg-primary p-0.5"><div className="h-4 w-4 rounded-full bg-white translate-x-4" /></div>
            </div>
          </div>
        </Card>

        <Card title="Card, Dialog & Sheet" description="Layered surfaces with consistent elevation.">
          <div className="space-y-4">
            <div className="rounded-lg border bg-card p-4 shadow-sm">
              <h4 className="text-sm font-semibold">Card Title</h4>
              <p className="mt-1 text-xs text-muted-foreground">Card description with supporting text.</p>
              <div className="mt-3 flex gap-2">
                <button className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground">Action</button>
                <button className="rounded-md border px-3 py-1.5 text-xs font-medium">Cancel</button>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="flex-1 rounded-md border bg-card px-3 py-2 text-xs font-medium shadow-sm">Dialog trigger</button>
              <button className="flex-1 rounded-md border bg-card px-3 py-2 text-xs font-medium shadow-sm">Sheet trigger</button>
              <button className="flex-1 rounded-md border bg-card px-3 py-2 text-xs font-medium shadow-sm">Popover</button>
            </div>
            <div className="flex items-center gap-2 rounded-md border bg-muted/50 px-3 py-2">
              <div className="h-2 flex-1 rounded-full bg-muted"><div className="h-2 w-2/3 rounded-full bg-primary" /></div>
              <span className="font-mono text-xs text-muted-foreground">67%</span>
            </div>
          </div>
        </Card>
      </div>

      <Card title="Table & Command Bar" description="Data tables with consistent row height (48px) and command palette.">
        <div className="space-y-4">
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50 text-left text-xs text-muted-foreground">
                  <th className="px-3 py-2 font-medium">Name</th>
                  <th className="px-3 py-2 font-medium">Status</th>
                  <th className="px-3 py-2 font-medium">Owner</th>
                  <th className="px-3 py-2 font-medium">Updated</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { name: "Acme Corp", status: "Healthy", tone: "success", owner: "Sarah Chen", updated: "2h ago" },
                  { name: "Globex Inc", status: "Degraded", tone: "warning", owner: "Alex Kim", updated: "5h ago" },
                  { name: "Initech LLC", status: "Blocked", tone: "danger", owner: "Jordan Lee", updated: "1d ago" },
                ].map((row) => (
                  <tr key={row.name} className="border-b last:border-0 hover:bg-muted/30">
                    <td className="px-3 py-2.5 font-medium">{row.name}</td>
                    <td className="px-3 py-2.5"><span className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium ${row.tone === "success" ? "border-success/40 bg-success/10 text-success" : row.tone === "warning" ? "border-warning/40 bg-warning/10 text-warning" : "border-destructive/40 bg-destructive/10 text-destructive"}`}>{row.status}</span></td>
                    <td className="px-3 py-2.5 text-muted-foreground">{row.owner}</td>
                    <td className="px-3 py-2.5 font-mono text-xs text-muted-foreground">{row.updated}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center gap-2 rounded-lg border bg-card px-3 py-2 shadow-sm">
            <Search className="h-4 w-4 text-muted-foreground" />
            <span className="flex-1 text-sm text-muted-foreground">Search commands, entities, work...</span>
            <span className="rounded border bg-muted px-1.5 py-0.5 font-mono text-[10px]">⌘K</span>
          </div>
        </div>
      </Card>

      <Card title="Tabs, Select & More" description="Navigation and selection primitives.">
        <div className="space-y-4">
          <div className="flex gap-1 rounded-lg bg-muted p-1">
            {["Overview", "Activity", "Settings"].map((t, i) => (
              <button key={t} className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium ${i === 0 ? "bg-card shadow-sm" : "text-muted-foreground"}`}>{t}</button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center justify-between rounded-md border px-3 py-2 text-sm">
              <span>Select option</span>
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="flex items-center gap-2 rounded-md border px-3 py-2">
              <div className="h-6 w-6 rounded-full bg-muted" />
              <span className="text-sm">Alex Morgan</span>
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
        title="Spine"
        description="Business Context as UI primitives. Fields, relationships, events, work and evidence — so any surface renders the same context the same way. Entity → Context → Work."
        badge="business context"
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="EntityCard & EntityHeader" description="A business entity with identity, type, health and owner.">
          <div className="space-y-3">
            <div className="rounded-lg border bg-card shadow-sm">
              <div className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold">Acme Corporation</h3>
                      <span className="rounded border bg-muted px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Account</span>
                      <span className="inline-flex items-center gap-1 rounded-md border border-success/40 bg-success/10 px-2 py-0.5 text-xs font-medium text-success"><span className="h-1.5 w-1.5 rounded-full bg-success" /> Healthy</span>
                    </div>
                    <p className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                      <span>ARR $1.2M</span>
                      <span>•</span>
                      <span>Owner: Sarah Chen</span>
                    </p>
                  </div>
                  <button className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground">View</button>
                </div>
              </div>
              <div className="border-t px-4 py-3">
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Context</p>
                <div className="space-y-2">
                  <div className="flex items-baseline justify-between gap-4"><span className="text-xs text-muted-foreground">Stage</span><span className="text-sm font-medium">Negotiation</span></div>
                  <div className="flex items-baseline justify-between gap-4"><span className="text-xs text-muted-foreground">Close date</span><span className="font-mono text-xs">2026-03-15</span></div>
                </div>
              </div>
              <div className="border-t px-4 py-3">
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Work</p>
                <div className="flex items-center justify-between rounded-md border px-3 py-2">
                  <span className="text-sm font-medium">Prepare renewal proposal</span>
                  <span className="rounded-md border border-info/40 bg-info/10 px-2 py-0.5 text-xs font-medium text-info">In progress</span>
                </div>
              </div>
            </div>
          </div>
        </Card>

        <Card title="Field & FieldGroup" description="Labeled factual fields. Mono for data, regular for labels.">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-baseline justify-between gap-4"><span className="text-xs text-muted-foreground">ARR</span><span className="text-sm font-medium">$1.2M</span></div>
              <div className="flex items-baseline justify-between gap-4"><span className="text-xs text-muted-foreground">Employees</span><span className="text-sm font-medium">342</span></div>
              <div className="flex items-baseline justify-between gap-4"><span className="text-xs text-muted-foreground">Account ID</span><span className="font-mono text-xs font-medium">acc_8f3k2m9p</span></div>
              <div className="flex items-baseline justify-between gap-4"><span className="text-xs text-muted-foreground">Health</span><span className="inline-flex items-center gap-1 rounded-md border border-success/40 bg-success/10 px-2 py-0.5 text-xs font-medium text-success">Excellent</span></div>
            </div>
            <div className="rounded-md border bg-muted/30 p-3">
              <p className="font-mono text-xs">FieldGroup columns={1|2|3} — responsive grid</p>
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
              <div key={kpi.label} className="rounded-lg border bg-card px-4 py-3 shadow-sm">
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><span className={`h-2 w-2 rounded-full ${kpi.tone === "success" ? "bg-success" : "bg-destructive"}`} /> {kpi.label}</p>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-xl font-semibold">{kpi.value}</span>
                  <span className={`font-mono text-xs ${kpi.tone === "success" ? "text-success" : "text-destructive"}`}>{kpi.delta}</span>
                </div>
                <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">target {kpi.target}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Evidence & Event" description="Provenance pointers and dated business events.">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 rounded-md bg-muted px-2.5 py-1.5 text-xs text-muted-foreground">
              <BadgeCheck className="h-3.5 w-3.5 text-info" />
              <span className="font-medium text-foreground">Salesforce</span>
              <span className="font-mono text-[11px]">2026-09-26 14:32 UTC</span>
              <span className="font-mono text-[11px] uppercase">94%</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 rounded-md bg-muted px-2.5 py-1.5 text-xs text-muted-foreground">
              <BadgeCheck className="h-3.5 w-3.5 text-info" />
              <span className="font-medium text-foreground">HubSpot</span>
              <span className="font-mono text-[11px]">2026-09-25 09:15 UTC</span>
              <span className="font-mono text-[11px] uppercase">88%</span>
            </div>
            <div className="space-y-2 border-t pt-3">
              <div className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className="h-2 w-2 rounded-full bg-primary" />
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
                  <div className="h-2 w-2 rounded-full bg-muted-foreground" />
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
            <div key={w.title} className="flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2">
              <span className="text-sm font-medium">{w.title}</span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] text-muted-foreground">{w.due}</span>
                <span className="rounded border bg-muted px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">{w.allocation}</span>
                <span className={`rounded-md border px-2 py-0.5 text-xs font-medium ${w.tone === "info" ? "border-info/40 bg-info/10 text-info" : w.tone === "warning" ? "border-warning/40 bg-warning/10 text-warning" : w.tone === "danger" ? "border-destructive/40 bg-destructive/10 text-destructive" : "border-success/40 bg-success/10 text-success"}`}>{w.state}</span>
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
        title="Twin"
        description="Contextual cognitive grammar — never a panel, sidebar, or column. Twin appears in context through exactly five grammar elements. No floating chatbot. No persistent assistant column."
        badge="cognitive grammar"
      />

      <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">Twin Law</p>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          Twin is a capability of the Workbench, not a panel. Twin components are contextual grammar (proposal cards, approvals, verification receipts, invocation controls). No persistent Twin column, sidebar, or pane exists in this system. Twin prefers silence — surfacing is opt-in or result-driven.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="TwinInvocation" description="Ask your Twin / Assign your Twin — placed inside a context.">
          <div className="space-y-3">
            <button className="inline-flex items-center gap-2 rounded-lg border border-primary/20 bg-primary/10 px-4 py-2 text-sm font-medium text-primary hover:bg-primary/15">
              <Sparkles className="h-4 w-4" />
              Ask your Twin
            </button>
            <button className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              <Zap className="h-4 w-4" />
              Assign to Twin
            </button>
            <div className="flex items-center gap-2 rounded-md border bg-card px-3 py-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Sparkles className="h-3 w-3" />
              </div>
              <span className="text-xs font-medium">Twin</span>
              <span className="text-xs text-muted-foreground">— attributed, bounded, inspectable</span>
            </div>
          </div>
        </Card>

        <Card title="TwinContextAssembly" description="What the Twin looked at — bounded, inspectable. Governance requirement.">
          <div className="rounded-md border bg-muted/50">
            <div className="flex items-center gap-2 px-3 py-2">
              <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Sparkles className="h-3 w-3" />
              </div>
              <span className="flex-1 text-xs text-muted-foreground">Based on 3 sources</span>
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
            <ul className="space-y-1 border-t px-3 py-2">
              <li className="flex justify-between text-xs"><span>Account health score</span><span className="font-mono text-[11px] text-muted-foreground">cs.account_health</span></li>
              <li className="flex justify-between text-xs"><span>Recent support tickets</span><span className="font-mono text-[11px] text-muted-foreground">support.ticket × 4</span></li>
              <li className="flex justify-between text-xs"><span>Usage trend (30d)</span><span className="font-mono text-[11px] text-muted-foreground">product.usage_metric</span></li>
            </ul>
          </div>
        </Card>
      </div>

      <Card title="TwinProposalCard" description="A recommendation with rationale and proposed work. Not authority — acceptance routes through Governance.">
        <div className="max-w-lg rounded-lg border bg-card shadow-sm">
          <div className="flex items-start gap-2.5 px-4 pt-3">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Sparkles className="h-3 w-3" />
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-primary">Twin proposal</p>
              <p className="mt-0.5 text-sm font-medium">Schedule executive business review</p>
            </div>
          </div>
          <div className="px-4 py-2.5 pl-[42px] text-sm text-muted-foreground">
            Health score dropped 12% this month. Two P1 tickets remain open. Proactive engagement recommended before renewal window.
          </div>
          <div className="mx-4 mb-2.5 rounded-md border bg-muted/50 px-3 py-2 text-sm">
            Create work: &quot;Prepare EBR deck&quot; → assign to CSM
          </div>
          <div className="flex items-center justify-end gap-2 border-t px-4 py-2.5">
            <button className="inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-medium text-muted-foreground hover:bg-accent">Dismiss</button>
            <button className="inline-flex h-8 items-center gap-1.5 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground">Accept</button>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="TwinApprovalCard" description="Consequential action awaiting governed approval. Visually distinct — cannot be styled as ordinary button.">
          <div className="rounded-lg border border-warning/30 bg-warning/5">
            <div className="flex items-center gap-2 px-4 py-3">
              <Shield className="h-4 w-4 text-warning" />
              <span className="text-xs font-semibold uppercase tracking-wider text-warning">Approval required</span>
              <span className="ml-auto rounded-md border border-warning/30 bg-warning/10 px-2 py-0.5 text-xs font-medium text-warning">Awaiting</span>
            </div>
            <div className="px-4 pb-3">
              <p className="text-sm font-medium">Send renewal proposal to Acme Corp</p>
              <p className="mt-1 text-xs text-muted-foreground">Amount: $240,000 ARR • Requires: Finance approval</p>
              <div className="mt-3 flex gap-2">
                <button className="flex-1 rounded-md border bg-card px-3 py-1.5 text-xs font-medium">Reject</button>
                <button className="flex-1 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground">Approve</button>
              </div>
            </div>
          </div>
        </Card>

        <Card title="TwinVerificationReceipt" description="Execution result: executed → verified → reconciled. Every action traces to a receipt.">
          <div className="space-y-3">
            {[
              { state: "Executed", icon: CheckCircle2, color: "info", action: "Created Salesforce opportunity", id: "rcp_8f3k2m" },
              { state: "Verified", icon: BadgeCheck, color: "primary", action: "Synced to HubSpot", id: "rcp_9a1b4c" },
              { state: "Reconciled", icon: CheckCircle2, color: "success", action: "Revenue recognized", id: "rcp_2d5e8f" },
            ].map((r) => (
              <div key={r.id} className="flex items-center gap-2.5 rounded-lg border bg-card px-3 py-2.5">
                <span className={`flex h-6 w-6 items-center justify-center rounded-full border ${r.color === "info" ? "border-info/40 bg-info/10 text-info" : r.color === "primary" ? "border-primary/40 bg-primary/10 text-primary" : "border-success/40 bg-success/10 text-success"}`}>
                  <r.icon className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className={`text-[10px] font-semibold uppercase tracking-wider ${r.color === "info" ? "text-info" : r.color === "primary" ? "text-primary" : "text-success"}`}>{r.state}</p>
                  <p className="truncate text-sm font-medium">{r.action}</p>
                </div>
                <span className="font-mono text-[10px] text-muted-foreground">{r.id}</span>
              </div>
            ))}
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
        title="Platform"
        description="Integration and governance surfaces. Connector, capability, grant, lifecycle and matrix states. Banners, empty states, page headers, One Access shell."
        badge="governance"
      />

      <Card title="OneAccess Shell" description="Cross-app header with host/client context and environment.">
        <div className="overflow-hidden rounded-lg border">
          <div className="flex h-14 items-center gap-4 border-b bg-background px-4">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <KeyRound className="h-4 w-4" />
              </span>
              <div className="leading-none">
                <p className="text-sm font-semibold">One Access</p>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">SpineWorkspace</p>
              </div>
            </div>
            <nav className="hidden items-center gap-1 md:flex">
              <span className="rounded-md bg-accent px-2.5 py-1.5 text-xs font-medium text-accent-foreground">Auth</span>
              <span className="rounded-md px-2.5 py-1.5 text-xs font-medium text-muted-foreground">Activation</span>
              <span className="rounded-md px-2.5 py-1.5 text-xs font-medium text-muted-foreground">Connector</span>
            </nav>
            <div className="ml-auto flex items-center gap-2">
              <span className="rounded-md border bg-card px-2.5 py-1.5 text-xs">Acme Corp</span>
              <span className="hidden items-center gap-1.5 rounded-md border bg-muted px-2.5 py-1.5 text-xs lg:flex"><span className="h-1.5 w-1.5 rounded-full bg-success" /> Production</span>
            </div>
          </div>
          <div className="bg-muted/30 px-4 py-4">
            <p className="text-sm font-semibold">Connectors</p>
            <p className="text-xs text-muted-foreground">Manage your connected data sources</p>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Connector Badges" description="Health, lifecycle, grant, and matrix states — same semantic colors everywhere.">
          <div className="space-y-4">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Health</p>
              <div className="flex flex-wrap gap-2">
                <span className="rounded-md border border-success/40 bg-success/10 px-2 py-0.5 text-xs font-medium text-success">Healthy</span>
                <span className="rounded-md border border-warning/40 bg-warning/10 px-2 py-0.5 text-xs font-medium text-warning">Degraded</span>
                <span className="rounded-md border border-destructive/40 bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive">Expired</span>
                <span className="rounded-md border border-info/40 bg-info/10 px-2 py-0.5 text-xs font-medium text-info">Config required</span>
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Lifecycle</p>
              <div className="flex flex-wrap gap-2">
                <span className="rounded-md border bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">Available</span>
                <span className="rounded-md border border-success/40 bg-success/10 px-2 py-0.5 text-xs font-medium text-success">Connected</span>
                <span className="rounded-md border border-primary/40 bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">Approved</span>
                <span className="rounded-md border border-warning/40 bg-warning/10 px-2 py-0.5 text-xs font-medium text-warning">Deprecated</span>
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Matrix</p>
              <div className="flex flex-wrap gap-2">
                <span className="rounded-md border border-success/40 bg-success/10 px-2 py-0.5 text-xs font-medium text-success">Connected</span>
                <span className="rounded-md border border-warning/40 bg-warning/10 px-2 py-0.5 text-xs font-medium text-warning">Missing auth</span>
                <span className="rounded-md border border-info/40 bg-info/10 px-2 py-0.5 text-xs font-medium text-info">Approval</span>
                <span className="rounded-md border border-destructive/40 bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive">Denied</span>
              </div>
            </div>
          </div>
        </Card>

        <Card title="Banner, Panel & EmptyState" description="Feedback and container primitives.">
          <div className="space-y-3">
            <div className="flex items-start gap-3 rounded-lg border border-info/40 bg-info/10 px-4 py-3 text-info">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              <div><p className="text-sm font-medium">Heads up</p><p className="text-sm opacity-90">Your trial ends in 3 days.</p></div>
            </div>
            <div className="flex items-start gap-3 rounded-lg border border-success/40 bg-success/10 px-4 py-3 text-success">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <div><p className="text-sm font-medium">Connected</p><p className="text-sm opacity-90">Salesforce sync is active.</p></div>
            </div>
            <div className="flex items-start gap-3 rounded-lg border border-warning/40 bg-warning/10 px-4 py-3 text-warning">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <div><p className="text-sm font-medium">Action required</p><p className="text-sm opacity-90">Please verify your domain.</p></div>
            </div>
            <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-6 py-8 text-center">
              <p className="text-sm font-medium">No connectors yet</p>
              <p className="max-w-sm text-sm text-muted-foreground">Connect your first data source to get started.</p>
              <button className="mt-2 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground">Browse catalog</button>
            </div>
          </div>
        </Card>
      </div>

      <Card title="PageHeader" description="Consistent page titles with breadcrumb, description, and actions.">
        <div className="overflow-hidden rounded-lg border">
          <div className="border-b bg-background px-4 py-5">
            <p className="mb-2 text-xs text-muted-foreground">Home / Accounts / Acme Corp</p>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h3 className="text-xl font-semibold tracking-tight">Acme Corporation</h3>
                <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">Enterprise account • $1.2M ARR • Health: Excellent</p>
              </div>
              <div className="flex items-center gap-2">
                <button className="rounded-md border px-3 py-1.5 text-xs font-medium">Share</button>
                <button className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground">Edit</button>
              </div>
            </div>
          </div>
          <div className="bg-muted/20 px-4 py-3 text-xs text-muted-foreground">Page content goes here...</div>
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
        title="Patterns & Surfaces"
        description="How the design language adapts across surfaces. Same tokens, same components — different density, never different brands."
        badge="surfaces"
      />

      <div className="grid gap-6 lg:grid-cols-3">
        {[
          { name: "Workbench", app: "apps/web", density: "Comfortable", desc: "Human work experience. The only Workspace surface.", icon: LayoutDashboard },
          { name: "Marketing", app: "apps/marketing", density: "Comfortable", desc: "Public communication. Solution doors.", icon: Globe },
          { name: "Platform Console", app: "apps/platform-console", density: "Compact", desc: "Operator. Infrastructure & governance.", icon: Layers },
          { name: "One Access", app: "apps/auth, activation, connector", density: "Compact", desc: "Access & activation journeys.", icon: KeyRound },
          { name: "Docs", app: "apps/docs", density: "Comfortable", desc: "Reference. Canonical contracts.", icon: FileText },
          { name: "Mobile", app: "apps/mobile", density: "Comfortable", desc: "Native work surface.", icon: Heart },
        ].map((s) => (
          <div key={s.name} className="rounded-lg border bg-card p-4 shadow-sm">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary">
                <s.icon className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-semibold">{s.name}</p>
                <p className="font-mono text-[11px] text-muted-foreground">{s.app}</p>
              </div>
            </div>
            <p className="mt-3 text-xs leading-5 text-muted-foreground">{s.desc}</p>
            <span className="mt-3 inline-flex rounded-full border bg-muted px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">{s.density}</span>
          </div>
        ))}
      </div>

      <Card title="App Shell — Workbench Layout" description="Sidebar (240px) + header (56px) + main. Collapsible, responsive.">
        <div className="overflow-hidden rounded-lg border">
          <div className="flex h-[320px]">
            <div className="hidden w-48 shrink-0 border-r bg-sidebar p-3 sm:flex sm:flex-col">
              <div className="flex items-center gap-2">
                <div className="h-6 w-6 rounded bg-primary" />
                <span className="text-xs font-semibold text-sidebar-foreground">SpineWorkspace</span>
              </div>
              <nav className="mt-4 space-y-1">
                {[
                  { icon: LayoutDashboard, label: "Dashboard", active: true },
                  { icon: Users, label: "Accounts" },
                  { icon: TrendingUp, label: "KPIs" },
                  { icon: Database, label: "Spine" },
                  { icon: Settings, label: "Settings" },
                ].map((item) => (
                  <div key={item.label} className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-xs ${item.active ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground/70"}`}>
                    <item.icon className="h-3.5 w-3.5" />
                    {item.label}
                  </div>
                ))}
              </nav>
            </div>
            <div className="flex flex-1 flex-col">
              <div className="flex h-10 items-center gap-3 border-b bg-card px-3">
                <div className="flex flex-1 items-center gap-2 rounded-md bg-muted px-2.5 py-1.5 text-xs text-muted-foreground">
                  <Search className="h-3.5 w-3.5" /> Search...
                </div>
                <div className="h-6 w-6 rounded-full bg-muted" />
              </div>
              <div className="flex-1 bg-muted/20 p-4">
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-lg border bg-card p-3 shadow-sm"><p className="text-xs text-muted-foreground">NRR</p><p className="text-lg font-semibold">112%</p></div>
                  <div className="rounded-lg border bg-card p-3 shadow-sm"><p className="text-xs text-muted-foreground">Accounts</p><p className="text-lg font-semibold">342</p></div>
                  <div className="rounded-lg border bg-card p-3 shadow-sm"><p className="text-xs text-muted-foreground">Open Work</p><p className="text-lg font-semibold">18</p></div>
                </div>
                <div className="mt-3 rounded-lg border bg-card p-3 shadow-sm">
                  <p className="text-xs font-semibold">Recent activity</p>
                  <p className="mt-1 text-xs text-muted-foreground">No new signals in the last 24 hours.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>

      <Card title="Acceptance Rules" description="Enforced in review. No exceptions.">
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            "No hex/rgb literals in app components — tokens only",
            "No new UI package may be created; extensions go into @spineworkspace/design-system",
            "Twin components follow Twin Law — any persistent Twin panel is a contract violation",
            "No layer names (L1/L2/…) in UI copy, routes, or component names",
            "Governance states always use approval grammar, never plain buttons",
            "Every consequential Twin action renders a verification receipt path",
          ].map((rule, i) => (
            <div key={i} className="flex gap-2 rounded-md border bg-muted/30 px-3 py-2.5">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />
              <span className="text-xs leading-5">{rule}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card title="Package Topology" description="Single package. Deprecated packages merged.">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b text-left text-muted-foreground">
                <th className="pb-2 font-medium">Package</th>
                <th className="pb-2 font-medium">Status</th>
                <th className="pb-2 font-medium">Import</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b">
                <td className="py-2 font-mono font-semibold">@spineworkspace/design-system</td>
                <td className="py-2"><span className="rounded bg-success/10 px-2 py-0.5 text-success">Active</span></td>
                <td className="py-2 font-mono text-muted-foreground">packages/design-system</td>
              </tr>
              <tr className="border-b">
                <td className="py-2 font-mono">@spineworkspace/ui</td>
                <td className="py-2"><span className="rounded bg-muted px-2 py-0.5 text-muted-foreground">Deprecated</span></td>
                <td className="py-2 font-mono text-muted-foreground">→ merged into design-system</td>
              </tr>
              <tr className="border-b">
                <td className="py-2 font-mono">@spineworkspace/one-access-ui</td>
                <td className="py-2"><span className="rounded bg-muted px-2 py-0.5 text-muted-foreground">Deprecated</span></td>
                <td className="py-2 font-mono text-muted-foreground">→ platform/* in design-system</td>
              </tr>
              <tr>
                <td className="py-2 font-mono">apps/web, marketing, platform-console, etc.</td>
                <td className="py-2"><span className="rounded bg-info/10 px-2 py-0.5 text-info">Consumer</span></td>
                <td className="py-2 font-mono text-muted-foreground">import from &quot;@spineworkspace/design-system&quot;</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
