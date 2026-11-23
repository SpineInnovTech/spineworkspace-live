import type { LucideIcon } from "lucide-react";
import { Bot, BriefcaseBusiness, Headphones, Mail, Network, ShieldCheck } from "lucide-react";

import { GlassPanel } from "@/components/glass/liquid-glass";
import { SectionHeader } from "@/components/marketing/section";

// Founder-approved copy, implemented from the approved Figma Make design (ADR-2026-11-16-06).
const headline = "Keep the account history when work moves between tools.";
const description =
  "A customer makes a request by email, Support investigates it in a ticket, and Sales owns the renewal in the CRM. Spine Intelligence Platform connects those records so the account owner can see what was promised, what changed, and what still needs a decision. Twin uses that history to prepare the next step and show the evidence behind it.";
const controlNote =
  "Your team can work in its existing applications or in SpineWorkspace. You decide what AI can access, which actions need approval, and who can authorize them.";

/** One account moving between tools. Illustrative only. */
const handoffTrail: readonly { icon: LucideIcon; tool: string; step: string }[] = [
  { icon: Mail, tool: "Email", step: "The customer makes a request" },
  { icon: Headphones, tool: "Ticket", step: "Support investigates" },
  { icon: BriefcaseBusiness, tool: "CRM", step: "Sales owns the renewal" },
];

/** What each party owns across the workflow. */
const workflowOwnership: readonly { icon: LucideIcon; owner: string; role: string }[] = [
  {
    icon: Network,
    owner: "Spine Intelligence Platform",
    role: "Carries the business context across tools.",
  },
  { icon: Bot, owner: "Twin", role: "Uses that context to prepare the next step." },
  { icon: ShieldCheck, owner: "Your team", role: "Controls what gets executed." },
];

export function AccountHistorySection() {
  return (
    <section
      id="account-history"
      className="scroll-mt-24 border-b border-border bg-white/80 py-20 sm:py-24"
    >
      <div className="mx-auto grid max-w-[1280px] gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-12">
        {/* SectionHeader carries a bottom margin for stacked layouts; this column sets its own rhythm. */}
        <div className="[&>div]:mb-0">
          <SectionHeader
            align="left"
            label="Across the whole workflow"
            headline={headline}
            body={description}
          />
          <p className="mt-6 max-w-3xl text-[16px] font-semibold leading-[1.65] text-foreground">
            {controlNote}
          </p>
        </div>

        <GlassPanel className="p-6 sm:p-8">
          <ol aria-label="One account across three tools" className="space-y-3">
            {handoffTrail.map(({ icon: Icon, tool, step }) => (
              <li key={tool} className="glass-readable-well flex items-center gap-4 rounded-xl p-3">
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-link">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <span>
                  <span className="block font-mono text-xs font-semibold text-muted-foreground">
                    {tool}
                  </span>
                  <span className="block text-sm font-semibold text-foreground">{step}</span>
                </span>
              </li>
            ))}
          </ol>
          <ul
            aria-label="Who owns each part of the workflow"
            className="mt-6 space-y-4 border-t border-border pt-6"
          >
            {workflowOwnership.map(({ icon: Icon, owner, role }) => (
              <li key={owner} className="flex gap-4">
                <Icon className="mt-0.5 size-5 shrink-0 text-link" aria-hidden="true" />
                <span>
                  <span className="block text-sm font-semibold text-foreground">{owner}</span>
                  <span className="mt-1 block text-sm font-medium leading-relaxed text-muted-foreground">
                    {role}
                  </span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-6 font-mono text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Illustrative example · not customer data
          </p>
        </GlassPanel>
      </div>
    </section>
  );
}
