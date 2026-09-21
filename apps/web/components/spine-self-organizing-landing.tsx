"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, ShieldCheck, Sparkles, Lock, RefreshCw } from "lucide-react";

export function SpineSelfOrganizingLanding() {
  const [activeRole, setActiveRole] = useState<
    "sales" | "cs" | "finance" | "engineering" | "executive"
  >("cs");
  const [twinPrompt, setTwinPrompt] = useState<string | null>(null);

  const roleProjections = {
    sales: {
      title: "Sales & Revenue Lens",
      entity: "Acme Corp — Expansion Deal ($180k ARR)",
      primarySignal: "Deal stage stalled in Legal Review for 8 days",
      kpi1: "$180,000 Expansion",
      kpi2: "Decision Maker: CPO",
      kpi3: "Close Target: End of Q3",
      twinAction: "Draft commercial concession proposal for VP Sales review",
    },
    cs: {
      title: "Customer & Account Success Lens",
      entity: "Acme Corp — Enterprise ($2.4M ARR · Renewal in 37d)",
      primarySignal: "3 converging risk signals: usage -34%, critical ticket, overdue invoice",
      kpi1: "Health Score: At Risk",
      kpi2: "Open Cases: 2 (1 Critical)",
      kpi3: "Next Exec Sync: In 5 days",
      twinAction: "Prepare Executive Recovery Brief and assemble cross-team timeline",
    },
    finance: {
      title: "Finance & Commercial Operations Lens",
      entity: "Acme Corp — Billing Ledger & Contract Schedule",
      primarySignal: "Invoice #INV-9402 ($48,200) is 14 days past due",
      kpi1: "Overdue: $48,200",
      kpi2: "Payment Terms: Net 30",
      kpi3: "Annual Contract Value: $2.4M",
      twinAction: "Draft polite accounts receivable reminder with payment link",
    },
    engineering: {
      title: "Product & Engineering Lens",
      entity: "Acme Corp — Dedicated Cluster & API Ingress",
      primarySignal: "Rate limit warnings triggered on batch ingestion API",
      kpi1: "API Error Rate: 0.04%",
      kpi2: "Open Defects: 1 P1 Bug",
      kpi3: "Latency P99: 142ms",
      twinAction: "Link Sentry trace with Zendesk ticket #40291 for engineering triage",
    },
    executive: {
      title: "Leadership & Board Lens",
      entity: "Acme Corp — Strategic Account Overview",
      primarySignal: "Account health at risk 37 days prior to $2.4M annual renewal",
      kpi1: "Total ARR Impact: $2.4M",
      kpi2: "Risk Level: High Priority",
      kpi3: "Intervention Window: 5 Days",
      twinAction: "Generate CEO-to-CEO touchpoint email and executive briefing doc",
    },
  };

  const currentLens = roleProjections[activeRole];

  return (
    <div className="spine-root">
      {/* ===== HEADER ===== */}
      <header className="sticky top-0 z-50 bg-[var(--iw-bg-primary)]/90 backdrop-blur-md border-b border-[var(--iw-bg-hover)]">
        <div className="spine-container h-[68px] flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-gradient-to-br from-[var(--iw-primary)] via-[var(--iw-primary-hover)] to-[var(--iw-primary)] flex items-center justify-center shadow-[var(--iw-shadow-md)]">
              <span className="font-bold text-black text-sm">S</span>
            </div>
            <div>
              <span className="font-bold tracking-tight text-[var(--iw-text-primary)] text-base">
                SpineWorkspace
              </span>
              <span className="text-xs text-[var(--iw-text-secondary)] ml-2 hidden sm:inline">
                by IntegrateWise
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1 text-sm">
            <a
              href="#how-it-works"
              className="px-3 py-1.5 text-[var(--iw-text-secondary)] hover:text-[var(--iw-text-primary)] transition-colors"
            >
              How It Works
            </a>
            <a
              href="#self-organizing"
              className="px-3 py-1.5 text-[var(--iw-text-secondary)] hover:text-[var(--iw-text-primary)] transition-colors"
            >
              Projections
            </a>
            <Link
              href="/workbenches"
              className="px-3 py-1.5 text-[var(--iw-text-secondary)] hover:text-[var(--iw-text-primary)] transition-colors"
            >
              Solutions
            </Link>
            <Link
              href="/platform"
              className="px-3 py-1.5 text-[var(--iw-text-secondary)] hover:text-[var(--iw-text-primary)] transition-colors"
            >
              Platform
            </Link>
            <Link
              href="/platform"
              className="px-3 py-1.5 text-[var(--iw-text-secondary)] hover:text-[var(--iw-text-primary)] transition-colors"
            >
              Trust
            </Link>
            <Link
              href="/pricing"
              className="px-3 py-1.5 text-[var(--iw-text-secondary)] hover:text-[var(--iw-text-primary)] transition-colors"
            >
              Pricing
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/login" className="spine-btn spine-btn-secondary !text-xs !py-2 !px-4">
              Sign In
            </Link>
            <Link href="/signup" className="spine-btn spine-btn-primary !text-xs !py-2 !px-4">
              Start Workspace
            </Link>
          </div>
        </div>
      </header>

      {/* ===== HERO SECTION ===== */}
      <section className="spine-section pt-16 md:pt-24 pb-16">
        <div className="spine-container text-center max-w-4xl mx-auto">
          <div className="spine-eyebrow">THE SELF-ORGANIZING WORKSPACE</div>
          <h1 className="spine-headline-xl text-balance mt-4 text-[var(--iw-text-primary)]">
            The workspace that organizes itself around your work.
          </h1>
          <p className="spine-body-lg text-pretty mt-6 max-w-2xl mx-auto text-[var(--iw-text-secondary)]">
            SpineWorkspace assembles the exact context, data, and governed actions you need based on
            your role, your domain, and what is happening right now. Not a dashboard. A compiled
            projection of work.
          </p>
          <div className="mt-5 text-[11px] font-mono uppercase tracking-[0.2em] text-[var(--iw-text-muted)]">
            One spine. Every operation. Governed.
          </div>

          <div className="flex items-center justify-center gap-4 mt-8">
            <Link href="/workspace" className="spine-btn spine-btn-primary !py-3.5 !px-7 !text-sm">
              Start Workspace <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
            <a
              href="#how-it-works"
              className="spine-btn spine-btn-secondary !py-3.5 !px-6 !text-sm"
            >
              See How It Works
            </a>
          </div>

          {/* ===== LIVE PRODUCT VIEWPORT ===== */}
          <div className="spine-product-viewport text-left mt-14">
            {/* Top window chrome */}
            <div className="spine-pv-toolbar">
              <div className="spine-pv-dot" />
              <div className="spine-pv-dot" />
              <div className="spine-pv-dot" />
              <div className="spine-pv-url">app.spineworkspace.com/workspace/acme-corp</div>
              <div className="ml-auto flex items-center gap-2 text-[10px] text-[var(--iw-success)] font-mono">
                <span className="w-2 h-2 rounded-full bg-[var(--iw-success)] animate-pulse" /> Live
                Context
              </div>
            </div>

            {/* Viewport 3-column body */}
            <div className="spine-pv-body">
              {/* Left Sidebar */}
              <div className="spine-pv-sidebar">
                <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--iw-text-muted)] mb-2 px-2">
                  Views
                </div>
                <div className="bg-[var(--iw-primary)]/10 text-[var(--iw-text-primary)] border border-[var(--iw-primary)]/20 rounded px-2.5 py-1.5 text-xs font-medium mb-1">
                  ◉ Account 360
                </div>
                <div className="text-[var(--iw-text-secondary)] hover:text-[var(--iw-text-primary)] rounded px-2.5 py-1.5 text-xs transition-colors">
                  ⚡ Signals{" "}
                  <span className="text-[10px] text-[var(--iw-danger)] float-right">3</span>
                </div>
                <div className="text-[var(--iw-text-secondary)] hover:text-[var(--iw-text-primary)] rounded px-2.5 py-1.5 text-xs transition-colors">
                  ☰ Tasks{" "}
                  <span className="text-[10px] text-[var(--iw-text-secondary)] float-right">5</span>
                </div>
                <div className="text-[var(--iw-text-secondary)] hover:text-[var(--iw-text-primary)] rounded px-2.5 py-1.5 text-xs transition-colors">
                  ◷ Timeline
                </div>
                <div className="text-[var(--iw-text-secondary)] hover:text-[var(--iw-text-primary)] rounded px-2.5 py-1.5 text-xs transition-colors">
                  ◈ Evidence
                </div>
                <div className="text-[var(--iw-text-secondary)] hover:text-[var(--iw-text-primary)] rounded px-2.5 py-1.5 text-xs transition-colors">
                  ⊘ Governance
                </div>

                <div className="h-px bg-[var(--iw-bg-hover)] my-4" />

                <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--iw-text-muted)] mb-2 px-2">
                  Connected
                </div>
                <div className="text-[11px] text-[var(--iw-success)] px-2 py-1 flex items-center gap-1.5 font-mono">
                  ✓ Salesforce CRM
                </div>
                <div className="text-[11px] text-[var(--iw-success)] px-2 py-1 flex items-center gap-1.5 font-mono">
                  ✓ Zendesk Support
                </div>
                <div className="text-[11px] text-[var(--iw-success)] px-2 py-1 flex items-center gap-1.5 font-mono">
                  ✓ Stripe Billing
                </div>
                <div className="text-[11px] text-[var(--iw-success)] px-2 py-1 flex items-center gap-1.5 font-mono">
                  ✓ Mixpanel Analytics
                </div>
              </div>

              {/* Center Main Stage */}
              <div className="spine-pv-main">
                <div className="flex items-start justify-between border-b border-[var(--iw-bg-hover)] pb-4 mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-[var(--iw-text-primary)]">Acme Corp</h3>
                    <p className="text-xs text-[var(--iw-text-secondary)] mt-0.5">
                      Enterprise · $2.4M ARR · Renewal in 37 days
                    </p>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--iw-success)]/10 text-[var(--iw-success)] border border-[var(--iw-success)]/20">
                    Reconciled 2m ago
                  </span>
                </div>

                {/* 3 Converging Signals */}
                <div className="space-y-2 mb-6">
                  <div className="spine-signal-card">
                    <span className="spine-signal-dot red" />
                    <div>
                      <div className="text-xs font-semibold text-[var(--iw-text-primary)]">
                        Usage Declining
                      </div>
                      <div className="text-[11px] text-[var(--iw-text-secondary)]">
                        Product telemetry · Down 34% this month across active seats
                      </div>
                    </div>
                  </div>
                  <div className="spine-signal-card">
                    <span className="spine-signal-dot amber" />
                    <div>
                      <div className="text-xs font-semibold text-[var(--iw-text-primary)]">
                        Open Escalation
                      </div>
                      <div className="text-[11px] text-[var(--iw-text-secondary)]">
                        Support · Ticket #40291 marked Critical · Open 3 days without SLA response
                      </div>
                    </div>
                  </div>
                  <div className="spine-signal-card">
                    <span className="spine-signal-dot amber" />
                    <div>
                      <div className="text-xs font-semibold text-[var(--iw-text-primary)]">
                        Outstanding Invoice
                      </div>
                      <div className="text-[11px] text-[var(--iw-text-secondary)]">
                        Billing · $48,200 · 14 days overdue on Net 30 schedule
                      </div>
                    </div>
                  </div>
                </div>

                {/* Live Context Metrics */}
                <div className="border-t border-[var(--iw-bg-hover)] pt-3">
                  <div className="text-[10px] font-mono uppercase text-[var(--iw-text-muted)] mb-2">
                    Live Account Context
                  </div>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                    <div className="flex justify-between py-1 border-b border-[var(--iw-border)]">
                      <span className="text-[var(--iw-text-muted)]">Health Score:</span>
                      <span className="text-[var(--iw-danger)] font-semibold">At Risk</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[var(--iw-border)]">
                      <span className="text-[var(--iw-text-muted)]">Open Cases:</span>
                      <span className="text-[var(--iw-text-primary)] font-medium">
                        2 (1 Critical)
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[var(--iw-border)]">
                      <span className="text-[var(--iw-text-muted)]">Last Meeting:</span>
                      <span className="text-[var(--iw-text-primary)] font-medium">3 days ago</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[var(--iw-border)]">
                      <span className="text-[var(--iw-text-muted)]">Next Exec Sync:</span>
                      <span className="text-[var(--iw-text-primary)] font-medium">In 5 days</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Twin proposal — contextual grammar, never a panel (Twin Law) */}
              <div className="spine-pv-panel">
                <div className="rounded-lg border border-[var(--iw-border)] bg-[var(--iw-bg-card)] shadow-[var(--iw-shadow-sm)]">
                  <div className="flex items-center gap-2 px-4 pt-3">
                    <span
                      className="h-4 w-4 shrink-0 rounded-full bg-[var(--iw-primary-soft)]"
                      aria-hidden
                    />
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--iw-primary)]">
                      Twin proposal
                    </span>
                  </div>
                  <p className="px-4 py-2.5 text-sm leading-relaxed text-[var(--iw-text-secondary)]">
                    {twinPrompt
                      ? twinPrompt
                      : "Acme shows three converging risk signals: product usage declined 34% this month, a critical support case has been open for 3 days, and their $48.2K invoice is 14 days overdue. Combined with renewal in 37 days, this requires immediate intervention."}
                  </p>
                  <div className="space-y-1.5 px-4 pb-3">
                    <button
                      onClick={() =>
                        setTwinPrompt(
                          "Recovery Plan Drafted: 1) Engineering dispatch to fix critical API bug. 2) Finance grace period extension. 3) Executive sponsor touchpoint scheduled."
                        )
                      }
                      className="flex w-full items-center justify-between gap-3 rounded-md border border-[var(--iw-border)] bg-[var(--iw-bg-sunken)] px-3 py-2 text-left text-xs"
                    >
                      <span className="text-[var(--iw-text-primary)]">Prepare Recovery Plan</span>
                      <span className="rounded bg-[var(--iw-primary)] px-2 py-0.5 text-[10px] font-medium text-[var(--iw-primary-foreground)]">
                        Accept
                      </span>
                    </button>
                    <button
                      onClick={() =>
                        setTwinPrompt(
                          "Executive Brief Compiled: Account context, ARR breakdown ($2.4M), renewal timeline (37d), and recommended talking points for VP meeting."
                        )
                      }
                      className="flex w-full items-center justify-between gap-3 rounded-md border border-[var(--iw-border)] bg-[var(--iw-bg-sunken)] px-3 py-2 text-left text-xs"
                    >
                      <span className="text-[var(--iw-text-primary)]">Draft Executive Brief</span>
                      <span className="rounded bg-[var(--iw-primary)] px-2 py-0.5 text-[10px] font-medium text-[var(--iw-primary-foreground)]">
                        Accept
                      </span>
                    </button>
                    <button
                      onClick={() =>
                        setTwinPrompt(
                          "Escalation Dispatched: Paged Support Engineering lead and tagged CS Director on Zendesk #40291."
                        )
                      }
                      className="flex w-full items-center justify-between gap-3 rounded-md border border-[var(--iw-border)] bg-[var(--iw-bg-sunken)] px-3 py-2 text-left text-xs"
                    >
                      <span className="text-[var(--iw-text-primary)]">Raise Escalation</span>
                      <span className="rounded bg-[var(--iw-primary)] px-2 py-0.5 text-[10px] font-medium text-[var(--iw-primary-foreground)]">
                        Accept
                      </span>
                    </button>
                  </div>
                  <div className="px-4 pb-3">
                    <div className="text-[10px] font-mono text-[var(--iw-text-muted)] border-t border-[var(--iw-bg-hover)] pt-2 leading-relaxed">
                      Ambient in every context: Store in Spine · Ask Your Twin · Assign Your Twin ·
                      Approve Twin&apos;s Action
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== SECTION 2: THE PROBLEM ===== */}
      <section className="spine-section bg-[var(--iw-bg-card)] border-t border-b border-[var(--iw-border)]">
        <div className="spine-container max-w-4xl text-center">
          <h2 className="spine-headline-lg text-[var(--iw-text-primary)]">
            Your work should not start from zero.
            <br />
            <span className="text-[var(--iw-text-secondary)]">
              The information already exists. It is fragmented.
            </span>
          </h2>
          <p className="spine-body-lg text-[var(--iw-text-secondary)] mt-4 max-w-2xl mx-auto">
            Every day, people spend time finding information, switching between tools,
            reconstructing context, and preparing updates. A customer issue lives in support. The
            commercial impact lives in CRM. The decision is buried in chat. The next action exists
            only in someone&apos;s head. SpineWorkspace connects these pieces into one operational
            context.
          </p>

          <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-9 gap-2 mt-10">
            {[
              "CRM",
              "Support",
              "Email",
              "Calendar",
              "Product",
              "Billing",
              "Engineering",
              "Docs",
              "Chat",
            ].map((tool) => (
              <div
                key={tool}
                className="py-2.5 px-2 rounded bg-[var(--iw-border)] border border-[var(--iw-bg-hover)] text-xs text-[var(--iw-text-secondary)] font-mono text-center"
              >
                {tool}
              </div>
            ))}
          </div>

          <div className="mt-8 flex items-center justify-center gap-3 flex-wrap text-xs font-mono">
            <span className="px-4 py-2 rounded-full bg-[var(--iw-border)] border border-[var(--iw-bg-hover)] text-[var(--iw-text-secondary)]">
              &ldquo;Where is everything?&rdquo;
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-[var(--iw-text-muted)]" />
            <span className="inline-flex items-center gap-2 text-[var(--iw-primary)] px-4 py-2 rounded-full bg-[var(--iw-primary)]/10 border border-[var(--iw-primary)]/20">
              <Sparkles className="w-3.5 h-3.5" /> &ldquo;What matters now?&rdquo;
            </span>
          </div>
        </div>
      </section>

      {/* ===== SECTION 3: HOW IT WORKS ===== */}
      <section id="how-it-works" className="spine-section">
        <div className="spine-container">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <div className="spine-eyebrow">HOW IT WORKS</div>
            <h2 className="spine-headline-lg text-[var(--iw-text-primary)]">
              From connected systems to governed action.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="spine-card">
              <div className="text-2xl font-mono font-bold text-[var(--iw-primary)] mb-3">01</div>
              <h3 className="text-base font-bold text-[var(--iw-text-primary)] mb-2">Connect</h3>
              <p className="text-xs text-[var(--iw-text-secondary)] leading-relaxed">
                Connect approved systems your teams already use. Credentials stay in the governed
                runtime—never in the browser.
              </p>
            </div>
            <div className="spine-card">
              <div className="text-2xl font-mono font-bold text-[var(--iw-primary)] mb-3">02</div>
              <h3 className="text-base font-bold text-[var(--iw-text-primary)] mb-2">Assemble</h3>
              <p className="text-xs text-[var(--iw-text-secondary)] leading-relaxed">
                The Spine Network resolves entities, relationships, history, knowledge, signals, and
                evidence into continuous operational context.
              </p>
            </div>
            <div className="spine-card">
              <div className="text-2xl font-mono font-bold text-[var(--iw-primary)] mb-3">03</div>
              <h3 className="text-base font-bold text-[var(--iw-text-primary)] mb-2">Project</h3>
              <p className="text-xs text-[var(--iw-text-secondary)] leading-relaxed">
                SpineWorkspace organizes the work surface around the user, active entity, and
                intent. The same account looks different for Sales, CS, Finance, and Engineering.
              </p>
            </div>
            <div className="spine-card">
              <div className="text-2xl font-mono font-bold text-[var(--iw-primary)] mb-3">04</div>
              <h3 className="text-base font-bold text-[var(--iw-text-primary)] mb-2">Act</h3>
              <p className="text-xs text-[var(--iw-text-secondary)] leading-relaxed">
                Twin prepares the work. Governance determines what can execute. Every action is
                verified against the provider and reconciled back into the Spine.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== SECTION 4: SELF-ORGANIZING PROJECTIONS ===== */}
      <section
        id="self-organizing"
        className="spine-section bg-[var(--iw-bg-card)] border-t border-[var(--iw-border)]"
      >
        <div className="spine-container">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <div className="spine-eyebrow">SELF-ORGANIZING</div>
            <h2 className="spine-headline-lg text-[var(--iw-text-primary)]">
              One workspace. Different work for every role.
            </h2>
            <p className="spine-body-lg text-[var(--iw-text-secondary)] mt-3">
              The same underlying entity projects differently based on who is looking, what they
              need, and what is happening right now.
            </p>
          </div>

          {/* Role selector buttons */}
          <div className="flex justify-center flex-wrap gap-2 mb-8">
            {[
              { id: "sales", label: "Sales" },
              { id: "cs", label: "Customer Success" },
              { id: "finance", label: "Finance" },
              { id: "engineering", label: "Engineering" },
              { id: "executive", label: "Leadership" },
            ].map((role) => (
              <button
                key={role.id}
                onClick={() => setActiveRole(role.id as keyof typeof roleProjections)}
                className={`px-4 py-2 rounded text-xs font-semibold transition ${
                  activeRole === role.id
                    ? "bg-[var(--iw-primary)] text-black shadow-[var(--iw-shadow-md)]"
                    : "bg-[var(--iw-border)] text-[var(--iw-text-secondary)] hover:text-[var(--iw-text-primary)] border border-[var(--iw-bg-hover)]"
                }`}
              >
                {role.label}
              </button>
            ))}
          </div>

          {/* Dynamic Lens Preview Card */}
          <div className="spine-card max-w-3xl mx-auto border-[var(--iw-primary)]/20 bg-[var(--iw-bg-elevated)]">
            <div className="flex items-center justify-between border-b border-[var(--iw-bg-hover)] pb-3 mb-4">
              <span className="text-xs font-mono uppercase text-[var(--iw-primary)] font-semibold">
                {currentLens.title}
              </span>
              <span className="text-[11px] text-[var(--iw-success)] font-mono">
                Compiled from Spine
              </span>
            </div>

            <h4 className="text-base font-bold text-[var(--iw-text-primary)] mb-2">
              {currentLens.entity}
            </h4>
            <div className="text-xs text-[var(--iw-danger)] bg-[var(--iw-danger)]/10 border border-[var(--iw-danger)]/20 rounded p-2.5 mb-4">
              ⚡ <strong>Active Lens Signal:</strong> {currentLens.primarySignal}
            </div>

            <div className="grid grid-cols-3 gap-3 text-xs mb-4">
              <div className="bg-[var(--iw-border)] p-2 rounded border border-[var(--iw-border)]">
                <span className="text-[10px] text-[var(--iw-text-muted)] block">Key Metric</span>
                <span className="font-semibold text-[var(--iw-text-primary)]">
                  {currentLens.kpi1}
                </span>
              </div>
              <div className="bg-[var(--iw-border)] p-2 rounded border border-[var(--iw-border)]">
                <span className="text-[10px] text-[var(--iw-text-muted)] block">
                  Context Anchor
                </span>
                <span className="font-semibold text-[var(--iw-text-primary)]">
                  {currentLens.kpi2}
                </span>
              </div>
              <div className="bg-[var(--iw-border)] p-2 rounded border border-[var(--iw-border)]">
                <span className="text-[10px] text-[var(--iw-text-muted)] block">Timeline</span>
                <span className="font-semibold text-[var(--iw-text-primary)]">
                  {currentLens.kpi3}
                </span>
              </div>
            </div>

            <div className="border-t border-[var(--iw-bg-hover)] pt-3 flex items-center justify-between text-xs">
              <span className="text-[var(--iw-text-secondary)]">
                <strong>Suggested Governed Action:</strong> {currentLens.twinAction}
              </span>
              <Link
                href="/workspace"
                className="spine-btn spine-btn-primary !text-xs !py-1.5 !px-3"
              >
                Execute Action
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ===== SECTION 5: TRUST & GOVERNANCE ===== */}
      <section className="spine-section">
        <div className="spine-container">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <div className="spine-eyebrow">TRUST CENTER</div>
            <h2 className="spine-headline-lg text-[var(--iw-text-primary)]">
              Trust is architectural.
            </h2>
            <p className="spine-body-lg text-[var(--iw-text-secondary)] mt-3">
              We never ask for credentials in the browser, never execute destructive mutations
              without verification, and provide end-to-end action lineage.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="spine-card">
              <div className="flex items-center gap-2 mb-3 text-xs font-mono text-[var(--iw-success)]">
                <ShieldCheck className="w-4 h-4" /> Zero Client Credentials
              </div>
              <h3 className="text-base font-bold text-[var(--iw-text-primary)] mb-2">
                Server-Side Ingress
              </h3>
              <p className="text-xs text-[var(--iw-text-secondary)] leading-relaxed">
                OAuth tokens, SAML identities, and API credentials remain in the isolated backend
                execution environment. The client only sees bounded, ephemeral context projections.
              </p>
            </div>
            <div className="spine-card">
              <div className="flex items-center gap-2 mb-3 text-xs font-mono text-[var(--iw-primary)]">
                <Lock className="w-4 h-4" /> Policy-Gated Mutation
              </div>
              <h3 className="text-base font-bold text-[var(--iw-text-primary)] mb-2">
                Explicit Risk Tiers
              </h3>
              <p className="text-xs text-[var(--iw-text-secondary)] leading-relaxed">
                Every tool execution is classified into Risk Class 1 (Read), Risk Class 2 (Draft),
                or Risk Class 3 (Consequential). Consequential actions require explicit human
                sign-off.
              </p>
            </div>
            <div className="spine-card">
              <div className="flex items-center gap-2 mb-3 text-xs font-mono text-[var(--iw-info)]">
                <RefreshCw className="w-4 h-4" /> Closed Execution Loop
              </div>
              <h3 className="text-base font-bold text-[var(--iw-text-primary)] mb-2">
                Provider Reconciliation
              </h3>
              <p className="text-xs text-[var(--iw-text-secondary)] leading-relaxed">
                No proposed action is marked complete until the external provider confirms the write
                with an immutable transaction receipt.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== SECTION 6: THE CONTINUITY LOOP ===== */}
      <section className="spine-section bg-[var(--iw-bg-card)] border-t border-b border-[var(--iw-border)]">
        <div className="spine-container">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <div className="spine-eyebrow">THE CONTINUITY LOOP</div>
            <h2 className="spine-headline-lg text-[var(--iw-text-primary)]">
              The loop does not reset.
            </h2>
            <p className="spine-body-lg text-[var(--iw-text-secondary)] mt-3">
              Every completed cycle leaves context behind for the next one — decisions, evidence,
              outcomes, relationships, knowledge. The work gets smarter because the context stays.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-mono">
            {[
              "Connect",
              "Understand",
              "Work",
              "Decide",
              "Approve",
              "Act",
              "Verify",
              "Remember",
              "Continue",
            ].map((step, i, arr) => (
              <span key={step} className="flex items-center gap-2">
                <span className="px-3 py-1.5 rounded bg-[var(--iw-border)] border border-[var(--iw-bg-hover)] text-[var(--iw-text-secondary)]">
                  {step}
                </span>
                {i < arr.length - 1 && (
                  <ArrowRight className="w-3 h-3 text-[var(--iw-text-muted)]" />
                )}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ===== SECTION 7: PRICING ===== */}
      <section className="spine-section bg-[var(--iw-bg-card)] border-t border-[var(--iw-border)]">
        <div className="spine-container">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <div className="spine-eyebrow">PRICING</div>
            <h2 className="spine-headline-lg text-[var(--iw-text-primary)]">
              Start with one domain. Scale to the whole enterprise.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <div className="spine-card">
              <div className="text-xs font-mono uppercase text-[var(--iw-text-muted)] mb-1">
                Starter
              </div>
              <h3 className="text-xl font-bold text-[var(--iw-text-primary)] mb-2">
                Team Workspace
              </h3>
              <p className="text-xs text-[var(--iw-text-secondary)] mb-6">
                For high-growth teams connecting up to 5 core operational systems.
              </p>
              <ul className="text-xs text-[var(--iw-text-secondary)] space-y-2 mb-8">
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[var(--iw-success)]" /> Up to 15 team members
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[var(--iw-success)]" /> 5 Core Connectors (CRM,
                  Support, Billing)
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[var(--iw-success)]" /> Daily Brief & Signal
                  Sweeps
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[var(--iw-success)]" /> Twin — prepares,
                  proposes, waits for approval
                </li>
              </ul>
              <Link
                href="/workspace"
                className="spine-btn spine-btn-secondary w-full text-center text-xs"
              >
                Start Free Trial
              </Link>
            </div>

            <div className="spine-card border-[var(--iw-primary)]/40 bg-[var(--iw-bg-elevated)] relative shadow-[var(--iw-shadow-lg)]">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[var(--iw-primary)] text-black text-[10px] font-bold font-mono px-3 py-0.5 rounded-full">
                MOST POPULAR
              </div>
              <div className="text-xs font-mono uppercase text-[var(--iw-primary)] mb-1">
                Growth
              </div>
              <h3 className="text-xl font-bold text-[var(--iw-text-primary)] mb-2">
                Cross-Functional
              </h3>
              <p className="text-xs text-[var(--iw-text-secondary)] mb-6">
                For scaling companies unifying Sales, CS, Finance, and Eng.
              </p>
              <ul className="text-xs text-[var(--iw-text-secondary)] space-y-2 mb-8">
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[var(--iw-success)]" /> Up to 50 team members
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[var(--iw-success)]" /> Unlimited Connectors &
                  Webhooks
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[var(--iw-success)]" /> Every domain projection
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[var(--iw-success)]" /> Human approval gates on
                  consequential actions
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[var(--iw-success)]" /> Provider Reconciliation
                  Audit Logs
                </li>
              </ul>
              <Link
                href="/workspace"
                className="spine-btn spine-btn-primary w-full text-center text-xs"
              >
                Start Growth Plan
              </Link>
            </div>

            <div className="spine-card">
              <div className="text-xs font-mono uppercase text-[var(--iw-text-muted)] mb-1">
                Enterprise
              </div>
              <h3 className="text-xl font-bold text-[var(--iw-text-primary)] mb-2">
                Continuity Substrate
              </h3>
              <p className="text-xs text-[var(--iw-text-secondary)] mb-6">
                Dedicated tenant infrastructure, custom MCP pools, and SLA guarantees.
              </p>
              <ul className="text-xs text-[var(--iw-text-secondary)] space-y-2 mb-8">
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[var(--iw-success)]" /> Unlimited seats &
                  tenants
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[var(--iw-success)]" /> Custom ESB connector
                  adapters
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[var(--iw-success)]" /> Self-hosted MCP & LLM
                  gateways
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[var(--iw-success)]" /> Dedicated Slack & TAM
                  support
                </li>
              </ul>
              <Link
                href="/pricing"
                className="spine-btn spine-btn-secondary w-full text-center text-xs"
              >
                Contact Enterprise
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ===== FINAL CTA ===== */}
      <section className="spine-section text-center py-20">
        <div className="spine-container max-w-3xl mx-auto">
          <h2 className="spine-headline-lg text-[var(--iw-text-primary)]">
            Your tools already contain the work.
          </h2>
          <p className="spine-body-lg text-[var(--iw-text-secondary)] mt-3">
            SpineWorkspace turns it into a self-organizing operational environment.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Link href="/workspace" className="spine-btn spine-btn-primary !py-3.5 !px-8 text-sm">
              Activate SpineWorkspace Free
            </Link>
          </div>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="border-t border-[var(--iw-bg-hover)] bg-[var(--iw-bg-primary)] py-12 text-xs text-[var(--iw-text-muted)]">
        <div className="spine-container flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-[var(--iw-text-primary)]">SpineWorkspace</span>
              <span>by IntegrateWise</span>
            </div>
            <div className="mt-1 text-[10px] uppercase tracking-[0.18em] font-mono">
              One spine. Every operation. Governed.
            </div>
          </div>
          <div className="flex items-center gap-6 text-[var(--iw-text-secondary)]">
            <Link
              href="/platform"
              className="hover:text-[var(--iw-text-primary)] transition-colors"
            >
              Platform
            </Link>
            <Link
              href="/workbenches"
              className="hover:text-[var(--iw-text-primary)] transition-colors"
            >
              Solutions
            </Link>
            <Link
              href="/platform"
              className="hover:text-[var(--iw-text-primary)] transition-colors"
            >
              Security
            </Link>
            <Link href="/pricing" className="hover:text-[var(--iw-text-primary)] transition-colors">
              Pricing
            </Link>
          </div>
          <div>© 2026 IntegrateWise Inc. All rights reserved.</div>
        </div>
      </footer>
    </div>
  );
}
