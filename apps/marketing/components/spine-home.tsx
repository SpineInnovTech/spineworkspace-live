"use client";

import { ArrowRight, Check, CircleCheck, Menu, ShieldCheck, Sparkles, X } from "lucide-react";
import { useState } from "react";

const activation = "https://activation.spineworkspace.com/";
const plugin = "https://activation.spineworkspace.com/?source=plugin";
const nav = [
  ["Product", "/product"],
  ["Solutions", "/solutions/founder"],
  ["Integrations", "/integrations"],
  ["Marketplace", "/marketplace"],
  ["Pricing", "/pricing"],
  ["Resources", "/blog"],
] as const;
const capabilities = [
  [
    "Context Assembly",
    "Your role, active entity, lifecycle stage, changes, unresolved items, and permissions assemble the view.",
  ],
  [
    "Adaptive Workbench",
    "One operating picture for the numbers, conversations, documents, decisions, risks, and actions that matter now.",
  ],
  [
    "Twin",
    "Explain, draft, prepare, identify risks, and propose next actions from the same context you see.",
  ],
  ["Governed Execution", "Express intent. Govern action. Confirm reality. Continue."],
] as const;
const roles = [
  ["Founder", "See the whole company. Work on what matters.", "/solutions/founder"],
  ["Sales", "Work the deal. Not the tools.", "/solutions/sales"],
  ["Account Success", "Every account. Every signal. Every action.", "/solutions/account-success"],
  ["Support", "Resolve the case with the full story.", "/solutions/support"],
  ["Engineering", "Ship with customer context, not just tickets.", "/solutions/engineering"],
  [
    "Finance / RevOps",
    "Revenue operations without spreadsheet archaeology.",
    "/solutions/finance-revops",
  ],
  ["Marketing", "Campaign work with customer and revenue context.", "/solutions/marketing"],
  ["Operations", "Cross-functional execution without blind spots.", "/solutions/operations"],
] as const;

function CTA({
  href,
  children,
  outline = false,
}: {
  href: string;
  children: React.ReactNode;
  outline?: boolean;
}) {
  return (
    <a
      href={href}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition-[transform,background-color] hover:-translate-y-0.5 ${outline ? "border border-border bg-card text-foreground hover:bg-muted" : "bg-primary text-primary-foreground"}`}
    >
      {children}
    </a>
  );
}
function Label({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-4 font-mono text-xs uppercase tracking-[.18em] text-primary">{children}</p>
  );
}
function Heading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-balance text-4xl font-medium tracking-[-.05em] sm:text-5xl lg:text-6xl">
      {children}
    </h2>
  );
}
function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <header className="sticky top-0 z-50 border-b border-border/70 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <a href="/" className="flex items-center gap-3 font-semibold tracking-[-.03em]">
            <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
              <span className="size-2 rounded-full bg-accent" />
            </span>
            Spine Workspace
          </a>
          <nav className="hidden items-center gap-6 text-sm text-muted-foreground lg:flex">
            {nav.map(([label, href]) => (
              <a key={label} href={href} className="hover:text-foreground">
                {label}
              </a>
            ))}
          </nav>
          <div className="hidden items-center gap-2 lg:flex">
            <CTA href={plugin} outline>
              Install Plugin
            </CTA>
            <CTA href={activation}>
              Start Workspace
              <ArrowRight className="size-4" />
            </CTA>
          </div>
          <button
            className="rounded-full p-2 lg:hidden"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
        {open ? (
          <nav className="flex flex-col gap-4 border-t border-border px-5 py-5 lg:hidden">
            {nav.map(([label, href]) => (
              <a key={label} href={href} onClick={() => setOpen(false)}>
                {label}
              </a>
            ))}
            <CTA href={plugin} outline>
              Install Plugin
            </CTA>
            <CTA href={activation}>Start Workspace</CTA>
          </nav>
        ) : null}
      </header>
    </>
  );
}

export default function SpineHome() {
  return (
    <div className="product-site">
      <SiteHeader />
      <main id="main-content">
        <section className="hero-grid mx-auto max-w-7xl px-5 pb-20 pt-20 lg:px-8 lg:pb-28 lg:pt-32">
          <div className="max-w-5xl">
            <Label>The Self-Organizing Workspace</Label>
            <h1 className="text-balance text-5xl font-medium leading-[.98] tracking-[-.06em] sm:text-7xl lg:text-8xl">
              Your work is already spread everywhere.{" "}
              <em className="text-primary">Spine Workspace assembles what you need.</em>
            </h1>
            <p className="mt-8 max-w-3xl text-pretty text-lg leading-8 text-muted-foreground">
              Stop opening six tools to rebuild the same picture. Spine Workspace continuously
              gathers context from your ecosystem and assembles the views, signals, and AI
              assistance you need for the work in front of you.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <CTA href={activation}>
                Start Workspace
                <ArrowRight className="size-4" />
              </CTA>
              <CTA href={plugin} outline>
                Install Plugin
              </CTA>
            </div>
          </div>
          <div className="workspace-card mt-16 p-4 sm:p-6">
            <div className="rounded-2xl border border-border bg-card p-5 sm:p-7">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-mono text-xs uppercase tracking-[.16em] text-primary">
                    Adaptive Workbench
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Assembled around the work in front of you
                  </p>
                </div>
                <span className="rounded-full bg-primary/10 px-3 py-1 font-mono text-xs text-primary">
                  Live context
                </span>
              </div>
              <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {[
                  "Account renewal risk",
                  "Support escalation",
                  "QBR preparation",
                  "Open commitments",
                  "Twin briefing",
                ].map((item, i) => (
                  <div
                    key={item}
                    className={`rounded-xl border p-4 text-sm ${i === 0 ? "border-primary/30 bg-primary/5" : "border-border bg-background"}`}
                  >
                    <span>{item}</span>
                    <span className="mt-4 block text-xs text-muted-foreground">Context ready</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="mx-auto h-10 w-px bg-border" />
            <div className="rounded-2xl border border-border bg-muted/60 p-5">
              <div className="flex flex-wrap items-center justify-center gap-3">
                <span className="font-mono text-xs uppercase tracking-[.14em] text-primary">
                  Spine
                </span>
                {["CRM", "Email", "Chat", "Docs", "Support", "Analytics"].map((source) => (
                  <span
                    key={source}
                    className="rounded-full border border-border bg-card px-4 py-2 text-xs text-muted-foreground"
                  >
                    {source}
                  </span>
                ))}
              </div>
              <p className="mt-4 text-center text-xs text-muted-foreground">
                Connected source tools feed the user&apos;s shared source of truth.
              </p>
            </div>
          </div>
        </section>
        <section className="border-y border-border bg-card">
          <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 lg:grid-cols-[.8fr_1.2fr] lg:px-8 lg:py-28">
            <div>
              <Label>The Hidden Tax</Label>
              <Heading>You do not have a tool problem. You have a context problem.</Heading>
            </div>
            <p className="text-lg leading-8 text-muted-foreground">
              Your customer is in CRM. The complaint is in email. The decision is in Slack. The
              contract is in a doc. The number that started it all is in a dashboard. So you open
              everything, copy what matters, rebuild the story in your head, act, and then update
              every system by hand so the next person can do it again.
            </p>
          </div>
        </section>
        <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
          <Label>Built Around the Work</Label>
          <div className="grid gap-12 lg:grid-cols-[.8fr_1.2fr]">
            <div>
              <Heading>One surface. Assembled around the work.</Heading>
              <p className="mt-6 text-lg leading-8 text-muted-foreground">
                Spine Workspace brings the relevant context, conversations, and actions into one
                Adaptive Workbench. It shapes itself around the account, the ticket, the renewal,
                the project, or the decision in front of you.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {capabilities.map(([title, body]) => (
                <article key={title} className="rounded-2xl border border-border bg-card p-6">
                  <h3 className="font-semibold">{title}</h3>
                  <p className="mt-3 leading-7 text-muted-foreground">{body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="border-y border-border bg-card">
          <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">
            <div>
              <Label>Adaptive Workbench</Label>
              <Heading>Work organized around the work, not the tool that stores it.</Heading>
              <p className="mt-6 text-lg leading-8 text-muted-foreground">
                Click an account, ticket, renewal, or project. The Workbench pulls the numbers,
                conversations, documents, decisions, risks, and actions into one operating picture.
                It answers two questions fast: what do I need to know, and what can I do next?
              </p>
              <a
                href="/workbench"
                className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-primary"
              >
                Explore the Workbench
                <ArrowRight className="size-4" />
              </a>
            </div>
            <div className="workspace-card p-5">
              <div className="rounded-xl bg-primary p-6 text-primary-foreground">
                <p className="font-mono text-xs uppercase tracking-[.14em] text-primary-foreground/70">
                  Renewal / Northstar
                </p>
                <h3 className="mt-8 text-2xl font-medium">
                  Renewal risk increased after an unresolved support escalation.
                </h3>
                <div className="mt-8 grid gap-2 sm:grid-cols-2">
                  {[
                    "ARR and renewal date",
                    "Escalation thread",
                    "Contract and commitments",
                    "Recommended next actions",
                  ].map((item) => (
                    <div key={item} className="rounded-lg bg-primary-foreground/10 p-3 text-sm">
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
        <section className="mx-auto grid max-w-7xl gap-12 px-5 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">
          <div>
            <Label>Twin AI</Label>
            <Heading>Stop taking work to AI. Let AI come to the work.</Heading>
            <p className="mt-6 text-lg leading-8 text-muted-foreground">
              Twin works from the same assembled context you do. It reads the thread, checks the
              policy, drafts the reply, flags the risk, and proposes the next step. It prepares and
              proposes, but it never acts alone.
            </p>
          </div>
          <div className="rounded-3xl border border-border bg-card p-7">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Sparkles className="size-4 text-primary" />
              Twin briefing
            </div>
            <p className="mt-8 text-2xl leading-9 tracking-[-.03em]">
              Prepare a response, surface the evidence, and propose the safest next step.
            </p>
            <ul className="mt-8 grid gap-3">
              {["Same assembled context", "Evidence attached", "Approval stays with you"].map(
                (item) => (
                  <li key={item} className="flex items-center gap-3 text-sm text-muted-foreground">
                    <Check className="size-4 text-accent" />
                    {item}
                  </li>
                )
              )}
            </ul>
          </div>
        </section>
        <section className="section-dark">
          <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
            <div className="grid gap-12 lg:grid-cols-2">
              <div>
                <Label>Governed Execution</Label>
                <Heading>
                  AI suggests. <span className="text-accent">You decide.</span> The system confirms.
                </Heading>
                <p className="mt-6 text-lg leading-8 text-primary-foreground/70">
                  AI can propose. Authority is separate. Every consequential action goes through a
                  governed path, so the system can confirm what actually happened instead of
                  assuming it did.
                </p>
              </div>
              <div>
                <p className="mb-5 font-mono text-xs uppercase tracking-[.15em] text-primary-foreground/50">
                  Proposal, approval, reconciliation.
                </p>
                <ol className="grid gap-3">
                  {[
                    "Requested",
                    "Awaiting approval",
                    "Executing",
                    "Accepted by provider",
                    "Reconciling",
                    "Verified",
                  ].map((item, i) => (
                    <li
                      key={item}
                      className="flex items-center gap-4 border-b border-primary-foreground/10 pb-3"
                    >
                      <span
                        className={`grid size-7 place-items-center rounded-full text-xs ${i === 5 ? "bg-accent text-accent-foreground" : "bg-primary-foreground/10 text-primary-foreground/60"}`}
                      >
                        {i + 1}
                      </span>
                      <span className="text-sm text-primary-foreground/80">{item}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </section>
        <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
          <div className="grid gap-12 lg:grid-cols-[.8fr_1.2fr]">
            <div>
              <Label>Your Ecosystem Stays</Label>
              <Heading>Your tools stay. We just connect them.</Heading>
              <p className="mt-6 text-lg leading-8 text-muted-foreground">
                An integration connects the system. A connector exposes governed access.
                Reconciliation confirms what actually happened. Your existing tools keep doing their
                jobs while Spine Workspace assembles the story around them.
              </p>
            </div>
            <div className="workspace-card grid place-items-center p-8">
              <p className="font-mono text-xs uppercase tracking-[.14em] text-muted-foreground">
                Illustrative connected sources
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                {["CRM", "Slack", "GitHub", "Jira", "Google Workspace", "Stripe"].map((tool) => (
                  <span
                    key={tool}
                    className="rounded-full border border-border bg-card px-5 py-3 text-sm"
                  >
                    {tool}
                  </span>
                ))}
              </div>
              <div className="mt-7 h-10 w-px bg-border" />
              <div className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">
                Spine
              </div>
            </div>
          </div>
        </section>
        <section className="border-y border-border bg-card">
          <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
            <Label>One Workspace, Many Projections</Label>
            <div className="grid gap-8 lg:grid-cols-[.8fr_1.2fr]">
              <div>
                <Heading>One workspace. Every team&apos;s work.</Heading>
                <p className="mt-6 text-lg leading-8 text-muted-foreground">
                  A salesperson and a support lead see very different things, but they rely on the
                  same underlying truth. A founder sees the whole company. A CSM sees renewal risk.
                  An engineer sees customer context. One Workbench, many projections.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {roles.map(([name, message, href]) => (
                  <a
                    key={name}
                    href={href}
                    className="rounded-2xl border border-border bg-background p-5 transition-transform hover:-translate-y-0.5"
                  >
                    <p className="font-semibold">{name}</p>
                    <p className="mt-3 text-sm leading-6 text-muted-foreground">{message}</p>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>
        <section className="mx-auto grid max-w-7xl gap-12 px-5 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">
          <div>
            <Label>Trust and Control</Label>
            <Heading>Trust is built into how the system works.</Heading>
            <p className="mt-6 text-lg leading-8 text-muted-foreground">
              Spine Workspace fails closed. It never invents an identity, a permission, or a
              connection it does not have. It never shows a user something they are not cleared to
              see, and it keeps consequential actions human-accountable and traceable.
            </p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {[
              "Identity is verified",
              "Access stays role-aware",
              "Actions require authority",
              "Evidence travels with proposals",
              "Outcomes are reconciled",
              "Decisions remain traceable",
            ].map((item) => (
              <li
                key={item}
                className="flex items-center gap-3 rounded-2xl border border-border bg-card p-5 text-sm"
              >
                <ShieldCheck className="size-5 shrink-0 text-primary" />
                {item}
              </li>
            ))}
          </ul>
        </section>
        <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
          <div className="rounded-3xl bg-primary p-8 text-primary-foreground sm:p-14 lg:p-20">
            <Label>Spine Workspace</Label>
            <Heading>Open the work, not the tabs.</Heading>
            <p className="mt-6 text-lg text-primary-foreground/75">
              Connect your stack and start working from the full picture.
            </p>
            <div className="mt-10">
              <CTA href={activation}>
                Start Workspace
                <ArrowRight className="size-4" />
              </CTA>
            </div>
          </div>
        </section>
      </main>
      <footer className="border-t border-border">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 lg:grid-cols-[1.2fr_2fr] lg:px-8">
          <div>
            <a href="/" className="font-semibold">
              Spine Workspace
            </a>
            <p className="mt-4 max-w-sm text-sm leading-6 text-muted-foreground">
              Spine Workspace by IntegrateWise. The Self-Organizing Workspace.
            </p>
            <a
              href="https://integratewise.ai/"
              className="mt-5 inline-block text-xs text-muted-foreground underline-offset-4 hover:underline"
            >
              Built on IntegrateWise
            </a>
          </div>
          <div className="grid gap-8 sm:grid-cols-3">
            <FooterLinks
              title="Product"
              links={[
                ["Product", "/product"],
                ["Workbench", "/workbench"],
                ["Twin AI", "/ai"],
                ["Governance", "/governance"],
                ["Integrations", "/integrations"],
                ["Marketplace", "/marketplace"],
                ["Pricing", "/pricing"],
              ]}
            />
            <FooterLinks
              title="Resources"
              links={[
                ["Blog", "/blog"],
                ["Changelog", "/changelog"],
                ["Docs", "/docs"],
              ]}
            />
            <FooterLinks
              title="Company"
              links={[
                ["Privacy", "/privacy"],
                ["Terms", "/terms"],
              ]}
            />
          </div>
        </div>
      </footer>
    </div>
  );
}
function FooterLinks({
  title,
  links,
}: {
  title: string;
  links: readonly (readonly [string, string])[];
}) {
  return (
    <div>
      <p className="text-sm font-semibold">{title}</p>
      <ul className="mt-4 grid gap-3">
        {links.map(([label, href]) => (
          <li key={label}>
            <a href={href} className="text-sm text-muted-foreground hover:text-foreground">
              {label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
