"use client"

import Link from "next/link"
import { useState } from "react"
import { ArrowRight, Zap, Shield, GitBranch, ChevronRight, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { IntegrateWiseLogo } from "@/components/integratewise-logo"
import { cn } from "@/lib/utils"

const AI_CLIENTS = [
  { name: "Claude", color: "#D97757", initial: "C", desc: "Anthropic Claude Desktop" },
  { name: "ChatGPT", color: "#10a37f", initial: "G", desc: "OpenAI ChatGPT" },
  { name: "Cursor", color: "#1a1a1a", initial: "Cu", desc: "Cursor AI Editor" },
  { name: "Perplexity", color: "#20808d", initial: "P", desc: "Perplexity AI" },
  { name: "Replit", color: "#F26207", initial: "R", desc: "Replit Agent" },
]

const CONNECTORS = [
  { name: "HubSpot", color: "#FF7A59", status: "connected" },
  { name: "Salesforce", color: "#00A1E0", status: "connected" },
  { name: "Slack", color: "#4A154B", status: "connected" },
  { name: "GitHub", color: "#24292e", status: "connected" },
  { name: "Stripe", color: "#635BFF", status: "connected" },
  { name: "Notion", color: "#000000", status: "connected" },
  { name: "Jira", color: "#0052CC", status: "connected" },
  { name: "Zendesk", color: "#03363D", status: "connected" },
  { name: "Linear", color: "#5E6AD2", status: "available" },
  { name: "Intercom", color: "#1F8DED", status: "available" },
  { name: "NetSuite", color: "#009FDA", status: "available" },
  { name: "Gmail", color: "#EA4335", status: "available" },
]

const PROBLEMS = [
  "Teams work in silos.",
  "AI starts every conversation from scratch.",
  "Decisions disappear into Slack and email.",
  "Work gets repeated.",
  "Knowledge leaves with employees.",
  "Every tool knows something.",
  "Nothing understands everything.",
]

const SOLUTIONS = [
  {
    icon: Zap,
    title: "Customer Success",
    desc: "Know which customers need attention before they churn.",
  },
  {
    icon: GitBranch,
    title: "Sales",
    desc: "Walk into every meeting fully prepared.",
  },
  {
    icon: Shield,
    title: "Support",
    desc: "Resolve issues with complete customer context.",
  },
  {
    icon: Zap,
    title: "Engineering",
    desc: "Understand customer impact before shipping.",
  },
  {
    icon: GitBranch,
    title: "Finance",
    desc: "See operational decisions and financial impact together.",
  },
  {
    icon: Shield,
    title: "Leadership",
    desc: "Know what's happening without asking for updates.",
  },
]

const STEPS = [
  { num: "01", title: "Click any marketplace app", desc: "Find IntegrateWise in Claude, ChatGPT, Cursor or Perplexity — or sign up directly." },
  { num: "02", title: "Authorize once", desc: "One OAuth dance. IntegrateWise creates your tenant and issues a scoped JWT for all your tools." },
  { num: "03", title: "All features available", desc: "Spine query, Agent Lee, Memory, Decisions, Tasks — everything surfaces immediately across every AI client you use." },
]

const WORKBENCH_VIEWS = [
  { label: "Sales", color: "bg-blue-500" },
  { label: "CS", color: "bg-purple-500" },
  { label: "Finance", color: "bg-emerald-500" },
  { label: "Marketing", color: "bg-orange-500" },
  { label: "Operations", color: "bg-cyan-500" },
  { label: "HR", color: "bg-pink-500" },
  { label: "Executive", color: "bg-amber-500" },
  { label: "Personal", color: "bg-indigo-500" },
]

export default function LandingPage() {
  const [activeClient, setActiveClient] = useState(0)

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:px-3 focus:py-2 focus:bg-card focus:rounded-md focus:text-foreground">
        Skip to content
      </a>

      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2" aria-label="IntegrateWise Home">
            <IntegrateWiseLogo className="h-7 w-7 text-primary" />
            <span className="font-semibold tracking-tight">IntegrateWise</span>
          </Link>
          <nav className="flex items-center gap-1">
            <Link href="/demo" className="hidden sm:inline-flex items-center rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
              Live Demo
            </Link>
            <Link href="/pricing" className="hidden sm:inline-flex items-center rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
              Pricing
            </Link>
            <Link href="/login" className="hidden sm:inline-flex items-center rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
              Sign in
            </Link>
            <Button size="sm" asChild className="ml-2">
              <Link href="/demo">
                Try Demo <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Link>
            </Button>
          </nav>
        </div>
      </header>

      <main id="content">
        {/* Hero - Premium Optimus-inspired Design */}
        <section className="relative min-h-[90vh] flex items-center justify-center px-4 sm:px-6 py-24 overflow-hidden">
          {/* Subtle background gradient */}
          <div className="absolute inset-0 -z-10 bg-gradient-to-b from-background via-background to-muted/10" />
          
          <div className="w-full max-w-5xl">
            {/* Eyebrow - Minimal and refined */}
            <div className="text-center mb-12">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground uppercase tracking-[0.15em] letter-spacing">
                The platform for modern business
              </p>
            </div>

            {/* Main Headline - Bold and Dramatic with Multi-line */}
            <h1 className="text-center text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-bold leading-[1.05] mb-8 tracking-[-0.02em]">
              <span className="block">Run your</span>
              <span className="block">business with</span>
              <span className="block text-primary">AI that understands.</span>
            </h1>

            {/* Subheadline - Elegant and brief */}
            <p className="text-center text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto mb-16 leading-relaxed">
              Shared operational context. People and AI collaborate with the same knowledge, memory, and understanding—without silos or replacement.
            </p>

            {/* Hero Stats - Clean three-column grid */}
            <div className="grid grid-cols-3 gap-4 max-w-xl mx-auto mb-16">
              <div className="text-center py-4 border-r border-border/30 last:border-r-0">
                <p className="text-3xl sm:text-4xl font-bold text-foreground">16</p>
                <p className="text-xs sm:text-sm text-muted-foreground mt-2">Roles</p>
              </div>
              <div className="text-center py-4 border-r border-border/30 last:border-r-0">
                <p className="text-3xl sm:text-4xl font-bold text-foreground">15+</p>
                <p className="text-xs sm:text-sm text-muted-foreground mt-2">Connectors</p>
              </div>
              <div className="text-center py-4">
                <p className="text-3xl sm:text-4xl font-bold text-foreground">99.9%</p>
                <p className="text-xs sm:text-sm text-muted-foreground mt-2">Uptime</p>
              </div>
            </div>

            {/* CTAs - Simple and strong */}
            <div className="flex flex-col sm:flex-row justify-center gap-4 mb-16">
              <Button size="lg" className="px-8 py-6 text-base" asChild>
                <Link href="/demo">
                  See It In Action <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="px-8 py-6 text-base" asChild>
                <Link href="/contact">Book Demo</Link>
              </Button>
            </div>

            {/* Trust/Partners - Minimal */}
            <div className="text-center">
              <p className="text-xs text-muted-foreground uppercase tracking-widest mb-6">
                Trusted by modern teams using
              </p>
              <div className="flex justify-center items-center gap-8 flex-wrap">
                {["Freshsales", "Razorpay", "Zoom", "Slack"].map((name) => (
                  <p key={name} className="text-xs font-medium text-muted-foreground/70">{name}</p>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* The Problem - Optimus Dark Section */}
        <section className="border-t border-border bg-slate-950 py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white text-balance">
                Every day your business loses context.
              </h2>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {PROBLEMS.map((problem) => (
                <div key={problem} className="rounded-lg border border-slate-800 bg-slate-900/50 p-6 backdrop-blur-sm">
                  <p className="text-sm leading-relaxed text-slate-200 font-medium">{problem}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Connection flow visualizer - hidden for now */}
        <section className="mx-auto max-w-6xl px-4 sm:px-6 pb-20 hidden" aria-label="Connection flow diagram">
          <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
            {/* Browser chrome */}
            <div className="flex items-center gap-2 border-b border-border px-4 py-3 bg-muted/40">
              <div className="h-2.5 w-2.5 rounded-full bg-danger/50" />
              <div className="h-2.5 w-2.5 rounded-full bg-warning/50" />
              <div className="h-2.5 w-2.5 rounded-full bg-success/50" />
              <span className="ml-3 text-xs text-muted-foreground font-mono">integratewise.com/marketplace</span>
            </div>

            <div className="grid lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-border">
              {/* Left: AI Clients */}
              <div className="p-6">
                <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-4">AI Clients</p>
                <div className="space-y-1.5">
                  {AI_CLIENTS.map((client, i) => (
                    <button
                      key={client.name}
                      onClick={() => setActiveClient(i)}
                      className={cn(
                        "w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-all text-sm",
                        activeClient === i
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "hover:bg-muted text-foreground"
                      )}
                    >
                      <span
                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[11px] font-bold text-white"
                        style={{ backgroundColor: activeClient === i ? "rgba(255,255,255,0.2)" : client.color }}
                      >
                        {client.initial}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium leading-none mb-0.5">{client.name}</div>
                        <div className={cn("text-[11px] leading-none truncate", activeClient === i ? "text-primary-foreground/70" : "text-muted-foreground")}>
                          {client.desc}
                        </div>
                      </div>
                      {activeClient === i && <ChevronRight className="h-4 w-4 shrink-0 opacity-70" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Center: IntegrateWise Spine */}
              <div className="p-6 flex flex-col items-center justify-between gap-5 bg-muted/10">
                <div className="flex flex-col items-center text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md mb-3">
                    <IntegrateWiseLogo className="h-6 w-6" />
                  </div>
                  <p className="font-semibold text-sm text-foreground">IntegrateWise Spine</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Continuity Bridge</p>
                </div>

                <div className="w-full space-y-1.5">
                  {[
                    { label: "OAuth Gateway", active: true },
                    { label: "JWT Validator", active: true },
                    { label: "Tenant Scoping", active: true },
                    { label: "Spine Hydration", active: true },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center justify-between rounded-md bg-card border border-border px-3 py-2 text-xs">
                      <span className="font-medium text-foreground">{item.label}</span>
                      <span className="flex items-center gap-1 text-success font-medium">
                        <span className="h-1.5 w-1.5 rounded-full bg-success" />
                        Live
                      </span>
                    </div>
                  ))}
                </div>

                <div className="w-full rounded-md bg-success/10 border border-success/20 px-3 py-2.5 text-center">
                  <p className="text-xs font-semibold text-success">
                    {AI_CLIENTS[activeClient].name} authenticated
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">All 8 connected systems available</p>
                </div>
              </div>

              {/* Right: Systems */}
              <div className="p-6">
                <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-4">
                  Connected Systems
                  <span className="ml-2 inline-flex items-center justify-center rounded-full bg-success/15 text-success text-[10px] font-bold px-1.5 py-0.5">8 live</span>
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {CONNECTORS.map((c) => (
                    <div
                      key={c.name}
                      className={cn(
                        "flex items-center gap-2 px-2.5 py-2 rounded-lg border text-xs transition-colors",
                        c.status === "connected"
                          ? "border-border bg-card"
                          : "border-dashed border-border/40 bg-transparent opacity-50"
                      )}
                    >
                      <span
                        className="inline-flex h-5 w-5 items-center justify-center rounded text-[9px] font-bold text-white shrink-0"
                        style={{ backgroundColor: c.color }}
                      >
                        {c.name[0]}
                      </span>
                      <span className="font-medium text-foreground truncate">{c.name}</span>
                      {c.status === "connected" && (
                        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-success shrink-0" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <p className="text-center text-xs text-muted-foreground mt-3">
            Click any AI client to see how they all share the same backend — one Spine, every tool.
          </p>
        </section>

        {/* The Solution */}
        <section className="border-t border-border py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="text-center mb-16">
              <h2 className="text-4xl sm:text-5xl font-bold tracking-tight text-balance">
                What gets better.
              </h2>
              <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto">Every team, every function, transforms with shared operational context.</p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {SOLUTIONS.map((solution, i) => (
                <div key={i} className="rounded-lg border border-border bg-card/50 p-8 hover:bg-card/80 transition-colors">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15 text-primary mb-4">
                    <solution.icon className="h-5 w-5" strokeWidth={1.75} />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground">{solution.title}</h3>
                  <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{solution.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* AI Embedded */}
        <section className="border-t border-border py-24 bg-muted/30">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="text-center mb-16">
              <h2 className="text-4xl sm:text-5xl font-bold tracking-tight">AI is embedded into every piece of work.</h2>
              <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto">Not a chatbot. Not a feature. Part of how work actually gets done.</p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { title: "Customer Meeting?", desc: "AI prepares it." },
                { title: "Proposal?", desc: "AI drafts it." },
                { title: "Support Issue?", desc: "AI gathers context." },
                { title: "Invoice?", desc: "AI checks policy." },
                { title: "Sprint?", desc: "AI summarizes." },
                { title: "Hiring?", desc: "AI prepares interview kits." },
              ].map((item, i) => (
                <div key={i} className="rounded-lg border border-border bg-card/70 p-8">
                  <h3 className="text-lg font-semibold text-foreground">{item.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                  <p className="mt-4 text-xs text-muted-foreground/70">The human stays in control.</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* The Transformation */}
        <section className="border-t border-border py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-4xl sm:text-5xl font-bold tracking-tight text-center mb-16">The transformation.</h2>
            <div className="grid lg:grid-cols-2 gap-12">
              <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-8">
                <h3 className="text-xl font-semibold text-red-600 mb-8">Before IntegrateWise</h3>
                <ul className="space-y-4">
                  {["AI has no context.", "People repeat themselves.", "Knowledge is fragmented.", "Decisions disappear.", "Teams chase updates."].map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm text-foreground">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-red-500/60 shrink-0 flex-none" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-lg border border-green-500/20 bg-green-500/5 p-8">
                <h3 className="text-xl font-semibold text-green-600 mb-8">After IntegrateWise</h3>
                <ul className="space-y-4">
                  {["AI understands the business.", "Context follows the work.", "Knowledge compounds.", "Decisions become organizational memory.", "People focus on judgment while AI handles preparation and coordination."].map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm text-foreground">
                      <Check className="mt-0.5 h-4 w-4 text-green-600 shrink-0 flex-none" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Workbench preview - kept for reference */}
        <section className="border-t border-border bg-muted/20 py-20 hidden">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <Badge variant="outline" className="mb-4 border-primary/30 bg-primary/5 text-primary">
                  Adaptive Human Workbench
                </Badge>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-balance">
                  8 department views.<br />One source of truth.
                </h2>
                <p className="mt-4 text-muted-foreground leading-relaxed text-pretty">
                  Every view — Sales, CS, Finance, Marketing, Operations, HR, Executive, Personal — draws from the same Spine. No copy-paste. No stale data. One canonical truth, rendered for every role.
                </p>
                <ul className="mt-6 space-y-2.5">
                  {["Automatic context switching by role", "AI-generated insights per department", "Real-time sync across all connected tools", "One-click QBR, pipeline, and report generation"].map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                      <Check className="mt-0.5 h-4 w-4 text-success shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
                <Button className="mt-8" asChild>
                  <Link href="/demo">
                    Open Live Demo <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>

              {/* Workbench mock UI */}
              <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
                <div className="border-b border-border px-4 py-3 flex items-center justify-between bg-muted/30">
                  <div className="flex items-center gap-2">
                    <IntegrateWiseLogo className="h-4 w-4 text-primary" />
                    <span className="text-xs font-semibold text-foreground">Workbench</span>
                  </div>
                  <span className="text-[10px] text-muted-foreground font-mono">Demo User</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5 p-4">
                  {WORKBENCH_VIEWS.map((view) => (
                    <div
                      key={view.label}
                      className="rounded-lg border border-border bg-muted/20 p-3 flex flex-col items-center gap-1.5 cursor-pointer hover:bg-muted/40 transition-colors"
                    >
                      <span className={cn("h-2 w-2 rounded-full", view.color)} />
                      <span className="text-[11px] font-medium text-foreground">{view.label}</span>
                    </div>
                  ))}
                </div>
                <div className="px-4 pb-4 space-y-2">
                  {[
                    { label: "Open deals", val: "24", change: "+3 today" },
                    { label: "Churn risk accounts", val: "7", change: "2 critical" },
                    { label: "MRR", val: "$142k", change: "+8.3% MoM" },
                  ].map((row) => (
                    <div key={row.label} className="flex items-center justify-between rounded-md bg-muted/30 border border-border px-3 py-2 text-xs">
                      <span className="text-muted-foreground">{row.label}</span>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-foreground">{row.val}</span>
                        <span className="text-success">{row.change}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA - Premium Section */}
        <section className="border-t border-border py-24">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 text-center">
            <h2 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-balance leading-[1.1]">
              <span className="block">Every business has</span>
              <span className="block text-muted-foreground">applications and AI.</span>
              <span className="block text-primary">What most don&apos;t have</span>
              <span className="block">is continuity.</span>
            </h2>
            <p className="mt-8 text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              IntegrateWise creates shared operational context so people and AI work together across every application, team, and decision—without losing knowledge, context, or control.
            </p>
            <div className="mt-12 flex flex-col sm:flex-row justify-center gap-4">
              <Button size="lg" className="px-8 py-6 text-base" asChild>
                <Link href="/demo">
                  See It In Action <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="px-8 py-6 text-base" asChild>
                <Link href="/contact">Book Demo</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <IntegrateWiseLogo className="h-5 w-5 text-muted-foreground" />
            <span>IntegrateWise OS</span>
          </div>
          <nav className="flex gap-4">
            <Link href="/demo" className="hover:text-foreground transition-colors">Demo</Link>
            <Link href="/pricing" className="hover:text-foreground transition-colors">Pricing</Link>
            <Link href="/login" className="hover:text-foreground transition-colors">Sign in</Link>
          </nav>
          <span>Platform Architecture v1.0</span>
        </div>
      </footer>
    </div>
  )
}
