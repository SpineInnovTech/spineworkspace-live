"use client";

import { useState } from "react";
import {
  ArrowRight,
  Check,
  Command,
  LayoutDashboard,
  Plug,
  ShieldCheck,
  Sparkles,
  Workflow,
} from "lucide-react";

const nav = ["Workbench", "Twin AI", "Capabilities", "Integrations", "Approvals", "Evidence"];

export function SuiteApp({ mode = "workspace" }: { mode?: "workspace" | "login" }) {
  const [active, setActive] = useState("Workbench");
  if (mode === "login") return <LoginSurface />;
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 lg:px-8">
          <a href="/" className="flex items-center gap-3 font-semibold">
            <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
              <span className="size-2 rounded-full bg-accent" />
            </span>
            Spine Workspace
          </a>
          <div className="hidden items-center gap-2 md:flex">
            <span className="rounded-full border border-border px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              Customer Zero
            </span>
            <button className="rounded-full border border-border px-4 py-2 text-sm">Account</button>
          </div>
        </div>
      </header>
      <div className="mx-auto flex max-w-[1440px] flex-col lg:flex-row">
        <aside className="border-b border-border px-5 py-5 lg:min-h-[calc(100vh-73px)] lg:w-64 lg:border-b-0 lg:border-r lg:px-4 lg:py-8">
          <p className="mb-4 px-3 font-mono text-[10px] uppercase tracking-[.18em] text-muted-foreground">
            Workspace
          </p>
          <nav className="flex gap-2 overflow-x-auto lg:flex-col">
            {nav.map((item) => (
              <button
                key={item}
                onClick={() => setActive(item)}
                className={`whitespace-nowrap rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${active === item ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-card hover:text-foreground"}`}
              >
                {item}
              </button>
            ))}
          </nav>
          <div className="mt-10 hidden rounded-xl border border-border bg-card p-4 lg:block">
            <ShieldCheck className="mb-3 size-5 text-primary" />
            <p className="text-sm font-medium">Governed workspace</p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              Actions require authority, policy, and reconciliation.
            </p>
          </div>
        </aside>
        <main className="min-w-0 flex-1 px-5 py-8 lg:px-10 lg:py-12">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-wrap items-start justify-between gap-5">
              <div>
                <p className="font-mono text-xs uppercase tracking-[.18em] text-primary">
                  {active}
                </p>
                <h1 className="mt-3 text-4xl font-medium tracking-[-.05em] sm:text-5xl">
                  Good morning, your work is assembled.
                </h1>
                <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
                  One operating picture across customer health, revenue movement, delivery risk, and
                  the actions waiting for review.
                </p>
              </div>
              <button className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">
                Ask Twin <Command className="size-4" />
              </button>
            </div>
            <section className="mt-10 grid gap-4 md:grid-cols-3">
              <Metric label="Revenue movement" value="$184.2k" note="+12.4% this month" />
              <Metric label="Open approvals" value="7" note="2 need your decision" />
              <Metric label="Customer risk" value="3" note="1 material change" />
            </section>
            <section className="mt-8 grid gap-6 xl:grid-cols-[1.2fr_.8fr]">
              <div className="rounded-2xl border border-border bg-card p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                      Active context
                    </p>
                    <h2 className="mt-2 text-2xl font-medium tracking-[-.04em]">
                      What changed since yesterday
                    </h2>
                  </div>
                  <Sparkles className="size-5 text-primary" />
                </div>
                <div className="mt-6 divide-y divide-border">
                  {[
                    ["Northstar renewal risk increased", "Account Success · 18 min ago"],
                    ["Release 2.4 moved to ready for review", "Engineering · 43 min ago"],
                    ["Three invoices require matching", "Finance · 1 hr ago"],
                  ].map(([title, meta]) => (
                    <div key={title} className="flex items-center justify-between gap-4 py-4">
                      <div>
                        <p className="font-medium">{title}</p>
                        <p className="mt-1 text-sm text-muted-foreground">{meta}</p>
                      </div>
                      <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-2xl border border-border bg-card p-6">
                <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                  Next best actions
                </p>
                <h2 className="mt-2 text-2xl font-medium tracking-[-.04em]">Ready when you are</h2>
                <div className="mt-6 space-y-3">
                  {[
                    "Review Northstar renewal brief",
                    "Approve customer escalation response",
                    "Confirm invoice reconciliation",
                  ].map((item) => (
                    <button
                      key={item}
                      className="flex w-full items-center gap-3 rounded-xl border border-border p-4 text-left text-sm hover:bg-background"
                    >
                      <span className="grid size-6 place-items-center rounded-full bg-primary/10 text-primary">
                        <Check className="size-3" />
                      </span>
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            </section>
            <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                [LayoutDashboard, "Workbench", "Views assemble around the work."],
                [Sparkles, "Twin AI", "AI participates with evidence."],
                [Workflow, "Capabilities", "Intent stays separate from tools."],
                [Plug, "Integrations", "Your ecosystem stays connected."],
              ].map(([Icon, title, body]) => (
                <div key={title as string} className="rounded-xl border border-border p-5">
                  <Icon className="size-5 text-primary" />
                  <h3 className="mt-4 font-medium">{title as string}</h3>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">{body as string}</p>
                </div>
              ))}
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}

function Metric({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-4 text-3xl font-medium tracking-[-.04em]">{value}</p>
      <p className="mt-2 text-xs text-primary">{note}</p>
    </div>
  );
}
function LoginSurface() {
  return (
    <main className="grid min-h-screen place-items-center bg-background px-5">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 shadow-sm">
        <div className="mb-8 flex items-center gap-3 font-semibold">
          <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
            <span className="size-2 rounded-full bg-accent" />
          </span>
          Spine Workspace
        </div>
        <h1 className="text-3xl font-medium tracking-[-.05em]">Welcome back</h1>
        <p className="mt-3 leading-6 text-muted-foreground">
          Sign in to your governed workspace and continue from the context you left.
        </p>
        <div className="mt-8 space-y-4">
          <input
            className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary"
            placeholder="Work email"
            type="email"
          />
          <input
            className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary"
            placeholder="Password"
            type="password"
          />
          <button className="w-full rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground">
            Sign in <ArrowRight className="ml-2 inline size-4" />
          </button>
        </div>
        <p className="mt-6 text-center text-xs text-muted-foreground">
          Authentication is connected to your organization&apos;s identity provider.
        </p>
      </div>
    </main>
  );
}

export function PlatformApp() {
  return <SuiteApp />;
}
