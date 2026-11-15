"use client";

import {
  Plug,
  SlidersHorizontal,
  LayoutDashboard,
  Cpu,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";

const steps = [
  {
    number: "01",
    icon: Plug,
    title: "Connect your applications",
    description:
      "SpineWorkspace works with the systems your team already uses. It discovers the approved information and actions available across them — CRM, email, calendars, communication, support, finance, and development tools — and brings the right pieces together in one workspace. Your tools stay the source of truth.",
  },
  {
    number: "02",
    icon: SlidersHorizontal,
    title: "Organize incoming activity",
    description:
      "The Triage Agent processes messages, records, meetings, files, events, and agent outputs. It classifies, connects, prioritizes, routes, and prepares the information before it reaches your Workbench and Twin.",
  },
  {
    number: "03",
    icon: LayoutDashboard,
    title: "Work from one adaptive surface",
    description:
      "SpineWorkspace projects the right work for each user. Founders see the operating picture. Customer teams see accounts and commitments. Individual contributors see their priorities, approvals, and current work.",
  },
  {
    number: "04",
    icon: Cpu,
    title: "Assign the heavy lifting",
    description:
      "Ask the Twin to investigate, prepare, draft, compare, or execute a permitted objective. The Twin uses the available context and capabilities rather than requiring you to operate every connected application manually.",
  },
  {
    number: "05",
    icon: CheckCircle2,
    title: "Approve consequential actions",
    description:
      "AI prepares and proposes. You decide what proceeds. Workspace policies determine which actions run automatically and which require explicit human approval.",
  },
  {
    number: "06",
    icon: RefreshCw,
    title: "Return verified outcomes",
    description:
      "Execution status, failures, evidence, and outcomes return to SpineWorkspace. Triage processes the result, verification updates the work state, and the latest context becomes available to the Workbench and Twin.",
  },
];

export function HowItWorks() {
  return (
    <section className="py-24 bg-card border-y border-border">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center space-y-3 mb-16">
          <p className="text-xs font-semibold text-primary uppercase tracking-widest">
            How It Works
          </p>
          <h2 className="text-4xl font-bold text-balance">
            From incoming activity to completed work.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {steps.map((step, i) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="reveal relative p-6 rounded-xl border border-border bg-background hover:border-primary/40 transition-colors group"
                style={{ transitionDelay: `${i * 70}ms` }}
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/15 transition-colors">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <span className="text-xs font-mono text-muted-foreground mt-3">
                    {step.number}
                  </span>
                </div>
                <div className="mt-4 space-y-2">
                  <h3 className="font-semibold text-base text-foreground">{step.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Continuity loop */}
        <div className="mt-16 text-center space-y-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
            The continuity loop
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {["Organize", "Understand", "Assign", "Approve", "Execute", "Verify", "Remember"].map(
              (step, i, arr) => (
                <span key={step} className="flex items-center gap-2">
                  <span className="text-sm font-medium text-foreground">{step}</span>
                  {i < arr.length - 1 && <span className="text-muted-foreground">→</span>}
                </span>
              )
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
