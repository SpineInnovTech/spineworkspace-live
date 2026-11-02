import Link from "@/components/marketing-link";
import {
  ArrowRight,
  Check,
  ChevronDown,
  History,
  Network,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote } from "@/components/product-sections";
import { SolutionInterestForm } from "@/components/solution-interest-form";
import { SolutionWorkbenchPreview } from "@/components/solution-workbench-preview";
import { BentoCard, BentoGrid } from "@/components/ui/bento-grid";
import { MagicCard } from "@/components/ui/magic-card";
import { BorderBeam } from "@/components/ui/border-beam";
import { Button } from "@/components/ui/button";
import { domainDoorContent } from "@/lib/domain-door-content";
import { lead } from "@/lib/scan-copy";
import type { LaunchSolutionId } from "@/lib/launch-solutions";
import { launchSolutionById } from "@/lib/launch-solutions";
import { lensSignInUrl, lensSignUpUrl } from "@/lib/workspace-lenses";
import { apexMarketingUrl } from "@/lib/marketing-apex-url";
import { isSolutionActive } from "@/lib/solution-availability";

type DomainDoorProps = { id: LaunchSolutionId };

const DOOR_COPY: Record<LaunchSolutionId, { heading: string; intro: string }> = {
  "account-success": {
    heading: "Every account. A clear next step.",
    intro: "Bring customer goals, support history and open commitments into one account review.",
  },
  "technical-account-success": {
    heading: "Technical context. Customer outcomes.",
    intro: "Connect incidents, engineering work and customer commitments before the next review.",
  },
  sales: {
    heading: "Know the account. Move the conversation.",
    intro:
      "Bring relationships, deal context and open commitments into your next customer conversation.",
  },
  revops: {
    heading: "One revenue story. Clearer decisions.",
    intro: "Review pipeline, forecasts and customer evidence with the teams behind the numbers.",
  },
  marketing: {
    heading: "Campaign context. Customer perspective.",
    intro: "Review campaigns alongside customer goals, evidence and the next decision.",
  },
  content: {
    heading: "Keep the story and the work together.",
    intro: "Bring briefs, editorial decisions and business context into the same view.",
  },
  service: {
    heading: "Every commitment. A clear owner.",
    intro: "Keep client expectations, delivery milestones and follow-up in one shared view.",
  },
  support: {
    heading: "See the customer behind the issue.",
    intro: "Bring support history and account context together before deciding the next step.",
  },
  productengineering: {
    heading: "Connect delivery to customer impact.",
    intro: "Review product work, incidents and customer commitments in context.",
  },
  finance: {
    heading: "The context behind every number.",
    intro: "Review financial events alongside the commitments and evidence behind them.",
  },
  humanresources: {
    heading: "People context. Thoughtful decisions.",
    intro: "Coordinate people operations with the right context and clear privacy boundaries.",
  },
  legal: {
    heading: "Keep obligations in view.",
    intro:
      "Review contracts, business commitments and supporting evidence before the next decision.",
  },
  founderops: {
    heading: "See the business. Set the next move.",
    intro: "Bring goals, decisions and cross-team commitments into one leadership view.",
  },
  operations: {
    heading: "Clear ownership. Smoother handoffs.",
    intro: "Keep operating context, dependencies and follow-through together across teams.",
  },
  personal: {
    heading: "Your thinking. Ready for what’s next.",
    intro: "Organize notes, knowledge and ideas, then choose what to share.",
  },
  ops: {
    heading: "One incident. A shared next step.",
    intro: "Keep severity, ownership and mitigation history together during incident review.",
  },
};

const WORKFLOW_ICONS = [Network, Sparkles, ShieldCheck, History] as const;

/** Domain-specific entry links and catalog views share one concise visual shell. */
export function DomainDoor({ id }: DomainDoorProps) {
  const content = domainDoorContent(id);
  const meta = launchSolutionById(id);
  const copy = DOOR_COPY[id];
  const evaluateHref = apexMarketingUrl(`/contact?topic=evaluation&workflow=${meta.workflowParam}`);
  const signInHref = lensSignInUrl(meta.hostLabel);
  const signUpHref = lensSignUpUrl(meta.hostLabel);

  if (!isSolutionActive(id)) return (
    <ProductFrame headerVariant="lens" lensHostLabel={meta.hostLabel}>
      <PageHero badge={`${meta.navLabel} · Coming soon`} headline={copy.heading}
        subhead={`We’re preparing ${meta.navLabel} for SpineWorkspace. Join the waitlist for availability updates.`}
        primaryCta={{ label: "Join the waitlist", href: "#waitlist" }} />
      <section id="workbench" aria-labelledby={`${id}-views`} className="scroll-mt-24 bg-[var(--iw-ice)] px-5 py-12 sm:px-8">
        <div id="why-domain" className="mx-auto max-w-[1180px]">
          <h2 id={`${id}-views`} className="mb-6 text-2xl font-semibold text-[var(--iw-text-primary)]">Planned workbench views</h2>
          <SolutionWorkbenchPreview domain={meta.previewDomain} comingSoon />
          <p className="mt-5 text-sm text-[var(--iw-text-muted)]">These views describe the intended scope. Availability and supported workflows will be confirmed before launch.</p>
        </div>
      </section>
      <section id="waitlist" className="scroll-mt-24 px-5 py-16 sm:px-8" aria-labelledby={`${id}-waitlist`}>
        <div className="mx-auto max-w-[1180px]">
          <h2 id={`${id}-waitlist`} className="mb-8 text-center text-2xl font-semibold text-[var(--iw-text-primary)]">Be first to hear about {meta.navLabel}</h2>
          <SolutionInterestForm solution={meta.navLabel} />
        </div>
      </section>
    </ProductFrame>
  );

  return (
    <ProductFrame headerVariant="lens" lensHostLabel={meta.hostLabel}>
      <PageHero
        hero={{
          ...content.hero,
          eyebrow: meta.navLabel,
          heading: copy.heading,
          intro: [copy.intro],
          primary: { label: "Apply as a design partner", href: "#design-partner" },
          secondary: { label: "See the workbench", href: "#workbench" },
        }}
      />

      <nav aria-label="Solution sections" className="border-b border-[var(--iw-border-accent)] bg-white">
        <div className="mx-auto flex max-w-[1280px] flex-wrap justify-center gap-x-6 px-5 sm:px-8 lg:px-12">
          {[
            ["#workbench", "Workbench"],
            ["#features", "Features"],
            ["#design-partner", "Design partners"],
            [signInHref, "Log in"],
          ].map(([href, label]) => (
            <Link
              key={label}
              href={href}
              className="inline-flex min-h-11 items-center text-sm font-medium text-[var(--iw-primary-hover)] underline-offset-4 hover:underline"
            >
              {label}
            </Link>
          ))}
        </div>
      </nav>

      <section
        id="workbench"
        className="ws-home-section scroll-mt-24 bg-[var(--iw-ice)] py-10 sm:py-14"
        aria-labelledby={`${id}-preview`}
      >
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div
            id="why-domain"
            className="mb-7 flex scroll-mt-24 flex-col gap-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <h2
              id={`${id}-preview`}
              className="text-2xl font-semibold tracking-tight text-[var(--iw-text-primary)] sm:text-3xl"
            >
              Your work, in view.
            </h2>
            <ul
              className="flex flex-wrap gap-2 text-xs font-medium text-[var(--iw-text-secondary)]"
              aria-label="Workspace principles"
            >
              {[
                { label: "Source context", Icon: Network },
                { label: "Human review", Icon: ShieldCheck },
                { label: id === "personal" ? "Personal history" : "Shared history", Icon: History },
              ].map(({ label, Icon }) => (
                <li
                  key={label}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--iw-border-accent)] bg-white px-3 py-2"
                >
                  <Icon className="size-3.5 text-[var(--iw-primary)]" aria-hidden="true" />
                  {label}
                </li>
              ))}
            </ul>
          </div>
          <div className="ws-solution-preview-wrap relative overflow-hidden rounded-2xl border border-[var(--iw-border-accent)] bg-white p-3 shadow-[0_18px_60px_-20px_rgba(0,111,232,0.2)] sm:p-5">
            <BorderBeam size={280} duration={16} colorFrom="var(--iw-primary)" colorTo="#38BDF8" />
            <SolutionWorkbenchPreview domain={meta.previewDomain} />
          </div>
          <p className="mt-3 text-center text-xs text-[var(--iw-text-muted)]">
            Views follow your role, permissions and work context.
          </p>
        </div>
      </section>

      <section
        id="features"
        className="ws-home-section scroll-mt-24 bg-white py-12 sm:py-16"
        aria-labelledby={`${id}-workflow`}
      >
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <h2
            id={`${id}-workflow`}
            className="mb-7 text-2xl font-semibold tracking-tight text-[var(--iw-text-primary)] sm:text-3xl"
          >
            From context to next step.
          </h2>
          <BentoGrid className="auto-rows-[minmax(12rem,auto)] gap-4">
            {content.workflow.map((step, index) => {
              const Icon = WORKFLOW_ICONS[index % WORKFLOW_ICONS.length];
              return (
                <BentoCard
                  key={step.title}
                  name={step.title}
                  description={lead(step.body)}
                  Icon={Icon}
                  className={index === 0 || index === 3 ? "lg:col-span-2" : ""}
                  background={
                    <Icon
                      className="absolute -right-5 -bottom-5 size-36 text-[var(--iw-primary)]/[0.06]"
                      strokeWidth={1}
                      aria-hidden="true"
                    />
                  }
                />
              );
            })}
          </BentoGrid>

          {content.establish?.length || content.availabilityNote ? (
            <details className="group mt-6 rounded-xl border border-[var(--iw-border-accent)] bg-[var(--iw-ice)] px-5">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium text-[var(--iw-text-primary)] [&::-webkit-details-marker]:hidden">
                Workspace capabilities
                <ChevronDown
                  className="size-4 shrink-0 transition-transform group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <div className="space-y-4 pb-5 text-sm leading-relaxed text-[var(--iw-text-muted)]">
                {content.establish?.length ? (
                  <ul className="grid gap-3 sm:grid-cols-2">
                    {content.establish.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check className="mt-1 size-4 shrink-0 text-[var(--iw-primary)]" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {content.establishNote ? <p>{content.establishNote}</p> : null}
                {content.availabilityNote ? <p>{content.availabilityNote}</p> : null}
              </div>
            </details>
          ) : null}
        </div>
      </section>

      <section id="design-partner" className="scroll-mt-24 bg-[var(--iw-ice)] px-5 py-16 sm:px-8" aria-labelledby="design-partner-heading">
        <div className="mx-auto max-w-[1180px]">
          <h2 id="design-partner-heading" className="mb-3 text-center text-2xl font-semibold text-[var(--iw-text-primary)]">Shape Account Success with us.</h2>
          <p className="mx-auto mb-8 max-w-lg text-center text-sm text-[var(--iw-text-muted)]">Bring one account review and the systems behind it. We’ll agree the workflow and success criteria together.</p>
          <SolutionInterestForm solution={meta.navLabel} active />
        </div>
      </section>

      <section
        className="ws-final-cta ws-page-final-cta bg-white py-12 sm:py-16"
        aria-labelledby={`${id}-final`}
      >
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <MagicCard innerClassName="items-center gap-6 p-7 text-center sm:p-10">
            <BorderBeam size={260} duration={14} colorFrom="var(--iw-primary)" colorTo="#38BDF8" />
            <h2
              id={`${id}-final`}
              className="text-2xl font-semibold tracking-tight text-[var(--iw-text-primary)] sm:text-3xl"
            >
              Start with one decision.
            </h2>
            <div className="flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row">
              <Button
                size="lg"
                className="h-11 rounded-xl bg-[var(--iw-primary)] px-6 text-sm font-semibold text-white hover:bg-[var(--iw-primary-hover)]"
                asChild
              >
                <a href={signUpHref}>
                  Create your workspace <ArrowRight className="ml-2 size-4" aria-hidden="true" />
                </a>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-11 rounded-xl border-[var(--iw-border-accent)] px-6 text-sm text-[var(--iw-text-primary)]"
                asChild
              >
                <Link href={evaluateHref}>Talk to us</Link>
              </Button>
            </div>
            <a
              className="inline-flex min-h-11 items-center text-sm font-medium text-[var(--iw-primary-hover)] underline-offset-4 hover:underline"
              href={signInHref}
            >
              Sign in to {meta.navLabel}
            </a>
          </MagicCard>
        </div>
      </section>

      <ClaimNote />
    </ProductFrame>
  );
}
