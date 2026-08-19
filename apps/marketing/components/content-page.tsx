"use client";
import { ArrowRight, Check, Menu, ShieldCheck, Sparkles, X } from "lucide-react";
import { useState } from "react";
import type { Brand, Solution } from "@/lib/marketing-content";
const companyNav = [
  ["Platform", "/platform"],
  ["Security", "/security"],
  ["Pricing", "/pricing"],
  ["Customers", "/customers"],
  ["Partners", "/partners"],
  ["About", "/about"],
  ["Contact", "/contact"],
] as const;
const productNav = [
  ["How it works", "/how-it-works"],
  ["Features", "/features"],
  ["Solutions", "/solutions"],
  ["Integrations", "/integrations"],
  ["Pricing", "/pricing"],
  ["Demo", "/demo"],
] as const;
function Header({ brand }: { brand: Brand }) {
  const [open, setOpen] = useState(false);
  const company = brand === "company",
    nav = company ? companyNav : productNav;
  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
        <a href="/" className="flex items-center gap-3 font-semibold tracking-[-.03em]">
          <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
            <span className="size-2 rounded-full bg-accent" />
          </span>
          {company ? "IntegrateWise" : "Spine Workspace"}
        </a>
        <nav className="hidden items-center gap-6 text-sm text-muted-foreground lg:flex">
          {nav.map(([l, h]) => (
            <a key={l} href={h} className="hover:text-foreground">
              {l}
            </a>
          ))}
        </nav>
        <div className="hidden gap-2 lg:flex">
          <a
            href={company ? "https://spineworkspace.com" : "https://auth.spineworkspace.com"}
            className="rounded-full px-5 py-3 text-sm font-semibold"
          >
            {company ? "See Spine Workspace" : "Sign in"}
          </a>
          <a
            href={company ? "/contact" : "https://activation.spineworkspace.com"}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
          >
            {company ? "Talk to Sales" : "Start Free"}
            <ArrowRight className="size-4" />
          </a>
        </div>
        <button
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close menu" : "Open menu"}
          className="rounded-full p-2 lg:hidden"
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open ? (
        <nav className="flex flex-col gap-4 border-t border-border px-5 py-5 lg:hidden">
          {nav.map(([l, h]) => (
            <a key={l} href={h}>
              {l}
            </a>
          ))}
        </nav>
      ) : null}
    </header>
  );
}
function Label({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-4 font-mono text-xs uppercase tracking-[.18em] text-primary">{children}</p>
  );
}
function CTA({ brand }: { brand: Brand }) {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
      <div className="rounded-3xl bg-primary p-8 text-primary-foreground sm:p-14">
        <h2 className="max-w-3xl text-balance text-4xl font-medium tracking-[-.05em] sm:text-6xl">
          {brand === "company"
            ? "One spine. Every operation. Governed."
            : "Your workspace is waiting."}
        </h2>
        <div className="mt-9 flex flex-wrap gap-3">
          <a
            href={brand === "company" ? "/contact" : "https://activation.spineworkspace.com"}
            className="inline-flex items-center gap-2 rounded-full bg-primary-foreground px-5 py-3 text-sm font-semibold text-primary"
          >
            {brand === "company" ? "Talk to Sales" : "Start Free"}
            <ArrowRight className="size-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
export function GenericContentPage({
  brand,
  eyebrow,
  title,
  intro,
}: {
  brand: Brand;
  eyebrow: string;
  title: string;
  intro: string;
}) {
  const company = brand === "company";
  const cards = company
    ? [
        "Context and the Adaptive Spine",
        "Capability Fabric and governed access",
        "Risk classification and approval",
        "Provider-authoritative reconciliation",
        "Evidence and audit lineage",
        "Continuity across every operation",
      ]
    : [
        "Connect your existing tools",
        "Assemble canonical context",
        "Project the right work surface",
        "Reason with the Twin",
        "Govern consequential action",
        "Reconcile every outcome",
      ];
  return (
    <div>
      <Header brand={brand} />
      <main id="main-content">
        <section className="hero-grid mx-auto max-w-7xl px-5 py-24 lg:px-8 lg:py-36">
          <Label>{eyebrow}</Label>
          <h1 className="max-w-5xl text-balance text-5xl font-medium leading-[.98] tracking-[-.06em] sm:text-7xl">
            {title}
          </h1>
          <p className="mt-8 max-w-3xl text-pretty text-lg leading-8 text-muted-foreground">
            {intro}
          </p>
        </section>
        <section className="border-y border-border bg-card">
          <div className="mx-auto grid max-w-7xl gap-4 px-5 py-20 sm:grid-cols-2 lg:grid-cols-3 lg:px-8 lg:py-28">
            {cards.map((x, i) => (
              <article key={x} className="rounded-2xl border border-border bg-background p-6">
                <span className="font-mono text-xs text-primary">0{i + 1}</span>
                <h2 className="mt-12 text-xl font-semibold">{x}</h2>
                <p className="mt-4 leading-7 text-muted-foreground">
                  {company
                    ? "Built into one governed operational pathway with clear authority, evidence, and confirmation."
                    : "Part of one continuous experience that adapts around the user, role, and work in front of them."}
                </p>
              </article>
            ))}
          </div>
        </section>
        <section className="mx-auto grid max-w-7xl gap-12 px-5 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">
          <div>
            <Label>{company ? "Continuity by design" : "The self-organizing shift"}</Label>
            <h2 className="text-balance text-4xl font-medium tracking-[-.05em] sm:text-6xl">
              {company
                ? "From intent to verified outcome."
                : "Stop adapting to your tools. Let the workspace adapt to you."}
            </h2>
          </div>
          <ul className="grid gap-3">
            {cards.slice(0, 4).map((x) => (
              <li
                key={x}
                className="flex items-center gap-3 rounded-2xl border border-border bg-card p-5"
              >
                <ShieldCheck className="size-5 text-primary" />
                {x}
              </li>
            ))}
          </ul>
        </section>
        <CTA brand={brand} />
      </main>
    </div>
  );
}
export function SolutionPage({ solution }: { solution: Solution }) {
  return (
    <div>
      <Header brand="product" />
      <main id="main-content">
        <section className="hero-grid mx-auto max-w-7xl px-5 py-24 lg:px-8 lg:py-36">
          <Label>{solution.name} Workbench</Label>
          <h1 className="max-w-5xl text-balance text-5xl font-medium leading-[.98] tracking-[-.06em] sm:text-7xl">
            {solution.headline}
          </h1>
          <p className="mt-8 max-w-3xl text-lg leading-8 text-muted-foreground">{solution.intro}</p>
          <a
            href="https://activation.spineworkspace.com"
            className="mt-9 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
          >
            {solution.cta}
            <ArrowRight className="size-4" />
          </a>
        </section>
        <section className="border-y border-border bg-card">
          <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
            <Label>What gets in the way</Label>
            <div className="grid gap-4 lg:grid-cols-3">
              {solution.pain.map((x, i) => (
                <article key={x} className="rounded-2xl border border-border bg-background p-6">
                  <span className="font-mono text-xs text-primary">0{i + 1}</span>
                  <h2 className="mt-12 text-xl font-semibold">{x}</h2>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="mx-auto grid max-w-7xl gap-12 px-5 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">
          <div>
            <Label>The workspace</Label>
            <h2 className="text-balance text-4xl font-medium tracking-[-.05em] sm:text-6xl">
              Everything {solution.name.toLowerCase()} needs, assembled in context.
            </h2>
          </div>
          <ul className="grid gap-3">
            {solution.modules.map((x) => (
              <li
                key={x}
                className="flex items-center gap-3 rounded-2xl border border-border bg-card p-5"
              >
                <Check className="size-4 text-accent" />
                {x}
              </li>
            ))}
          </ul>
        </section>
        <section className="section-dark">
          <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">
            <div>
              <Label>The Twin in action</Label>
              <h2 className="text-balance text-4xl font-medium tracking-[-.05em] sm:text-6xl">
                AI that prepares and proposes. Governance stays in control.
              </h2>
              <p className="mt-6 text-lg leading-8 text-primary-foreground/70">
                The Twin reasons over the same assembled context, attaches evidence, and proposes
                the next action. Policy decides what can execute and what requires approval.
              </p>
            </div>
            <div className="rounded-3xl bg-primary-foreground/5 p-7">
              <Sparkles className="size-5 text-accent" />
              <p className="mt-8 text-xl text-primary-foreground">Governed capabilities</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {solution.capabilities.map((x) => (
                  <code
                    key={x}
                    className="rounded-full border border-primary-foreground/15 px-3 py-2 text-xs text-primary-foreground/70"
                  >
                    {x}
                  </code>
                ))}
              </div>
            </div>
          </div>
        </section>
        <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
          <div className="grid gap-12 lg:grid-cols-2">
            <div>
              <Label>Connected ecosystem</Label>
              <div className="flex flex-wrap gap-2">
                {solution.integrations.map((x) => (
                  <span
                    key={x}
                    className="rounded-full border border-border bg-card px-4 py-2 text-sm"
                  >
                    {x}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <Label>Illustrative outcomes</Label>
              <ul className="grid gap-3">
                {solution.outcomes.map((x) => (
                  <li key={x} className="text-lg">
                    {x}
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-xs text-muted-foreground">
                *Illustrative target outcomes; results vary by deployment and baseline.
              </p>
            </div>
          </div>
        </section>
        <CTA brand="product" />
      </main>
    </div>
  );
}
